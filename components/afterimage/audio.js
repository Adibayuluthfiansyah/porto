import { pluckBuffer } from "./pluck";

const hz = [329.63, 246.94, 196, 146.83, 110, 82.41];
const score = [[0, 5],
    [.31, 3],
    [.48, 2],
    [.89, 1],
    [1.13, 3],
    [1.5, 5],
    [1.62, 4],
    [1.78, 2],
    [1.9, 0]];
export function audio(root, update, signal, labels) {
  const play = root.querySelector("#play"),
    drive = root.querySelector("#drive"),
    instrument = root.querySelector("#instrument");
  let ctx,
    distortion,
    master,
    start = -10,
    enabled = false,
    generation = 0,
    playing = false,
    queued = false;
  const voices = new Set(),
    notes = hz.map(() => -20);
  const wave = instrument.querySelector("[data-wave]");
  const strings = instrument.querySelectorAll("[data-string]");
  let analyser, samples;
  function setDrive() {
    const curve = new Float32Array(2048);
    for (let i = 0; i < curve.length; i++) {
      const input = 2 * i / (curve.length - 1) - 1;
      curve[i] = enabled ? Math.tanh(input * 7) : input;
    }
    distortion.curve = curve;
  }
  function ready() {
    if (!ctx) {
      ctx = new AudioContext();
      distortion = ctx.createWaveShaper();
      master = ctx.createGain();
      master.gain.value = .122;
      setDrive();
      distortion.connect(master).connect(ctx.destination);
      if (wave) {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        samples = new Float32Array(analyser.fftSize);
        distortion.connect(analyser);
      }
    }
    return ctx.resume();
  }
  function strike(n, at) {
    const src = ctx.createBufferSource();
    src.buffer = pluckBuffer(ctx, hz[n]);
    src.connect(distortion);
    voices.add(src);
    src.onended = () => {
      src.disconnect();
      voices.delete(src);
      if (!voices.size) stop();
    };
    src.start(at);
  }
  function stop() {
    generation++;
    queued = false;
    for (const src of voices) {
      src.onended = null;
      src.stop();
      src.disconnect();
    }
    voices.clear();
    if (!signal.aborted && ctx?.state === 'running') ctx.suspend();
    playing = false;
    start = -10;
    notes.fill(-20);
    strings.forEach(button => button.removeAttribute("data-sounding"));
    wave?.setAttribute("d", "M0 18H128");
    play.textContent = labels.play;
    update();
  }
  async function begin(n) {
    if (!window.AudioContext || signal.aborted) return;
    if (n == null && (queued || playing)) {
      stop();
      return;
    }
    if (n == null) queued = true;
    const token = generation;
    try {
      await ready();
      if (signal.aborted) return;
      if (generation !== token || document.hidden) {
        if (!voices.size && ctx.state === 'running') ctx.suspend();
        return;
      }
      if (n == null) {
        start = ctx.currentTime + .03;
        playing = true;
        queued = false;
        for (const [delay, num] of score) strike(num, start + delay);
      } else {
        strings.forEach((button, i) => button.toggleAttribute("data-sounding", i === n));
        notes[n] = ctx.currentTime;
        strike(n, ctx.currentTime);
      }
      play.textContent = labels.stop;
      update();
    } catch {
      if (!signal.aborted) {
        root.querySelector('#audioState').textContent = labels.error;
        stop();
      }
    }
  }
  play.onclick = () => {
    if (voices.size) stop();else begin();
  };
  drive.onclick = () => {
    enabled = !enabled;
    drive.textContent = enabled ? labels.driveOn : labels.driveOff;
    drive.setAttribute('aria-pressed', enabled);
    if (ctx) setDrive();
    if (!voices.size && !queued) begin();
  };
  if (!window.AudioContext) {
    instrument.dataset.unavailable = "";
    root.querySelector("#audioState").textContent = labels.error;
  }
  instrument.hidden = false;
  signal.addEventListener('abort', () => {
    play.onclick = drive.onclick = null;
    stop();
    master?.disconnect();
    analyser?.disconnect();
    distortion?.disconnect();
    if (ctx && ctx.state !== 'closed') void ctx.close();
  }, {
    once: true
  });
  return {
    begin,
    stop,
    get active() {
      return voices.size > 0 || queued;
    },
    get drive() {
      return enabled;
    },
    notes,
    clock() {
      if (analyser && voices.size) {
        analyser.getFloatTimeDomainData(samples);
        let path = "";
        for (let x = 0; x < 128; x++) {
          path += (x ? "L" : "M") + x + " " + (18 - samples[x * 4] * 16).toFixed(1);
        }
        wave.setAttribute("d", path);
      }
      const time = ctx ? Math.max(0, ctx.currentTime - (ctx.outputLatency || 0)) : 0;
      if (playing) for (const [delay, n] of score) if (time >= start + delay) notes[n] = Math.max(notes[n], start + delay);
      return time;
    }
  };
}
