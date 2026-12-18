"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { BellFrame } from "../recon/PelagicPreview";
import { useLocale } from "next-intl";
import { Pause, Play } from "lucide-react";
import { useVimKeys } from "./useVimKeys";

type Point = [number, number];
type Stream = { points: Point[]; fibers: Float64Array[]; offsets: Float32Array; sway: Float32Array };
// Retain only the five centre lines for a direct Home ↔ Projects navigation.
let outgoing: { projects: boolean; at: number; width: number; paths: Point[][] } | undefined;

const pauseKey = "currents:paused";
let sessionPaused: boolean | undefined;
function readPause() {
  if (sessionPaused === undefined) {
    try {
      sessionPaused = sessionStorage.getItem(pauseKey) === "true";
    } catch {
      sessionPaused = false;
    }
  }
  return sessionPaused;
}
function subscribePause(update: () => void) {
  window.addEventListener(pauseKey, update);
  return () => window.removeEventListener(pauseKey, update);
}
function togglePause() {
  sessionPaused = !readPause();
  window.dispatchEvent(new Event(pauseKey));
  try {
    sessionStorage.setItem(pauseKey, String(sessionPaused));
  } catch {
    return;
  }
}

type FrameRef = React.RefObject<BellFrame | null>;

export default function Currents({ index, bellFrame }: { index?: number; bellFrame?: FrameRef }) {
  const id = useLocale() === "id";
  const paused = useSyncExternalStore(subscribePause, readPause, () => false);
  const ref = useRef<HTMLCanvasElement>(null);
  const control = useRef<ReturnType<typeof mount>>(undefined);
  const projects = index !== undefined;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const river = mount(canvas, projects, bellFrame);
    control.current = river;
    return () => {
      river?.destroy();
      control.current = undefined;
    };
  }, [projects, bellFrame]);
  useEffect(() => {
    if (index !== undefined && index >= 0) control.current?.select(index);
  }, [index]);
  useVimKeys((key) => {
    if (
      !control.current ||
      document.querySelector("dialog[open],.shell-overlay:not([inert])")
    )
      return false;
    if (projects && !document.activeElement?.matches(".outlet")) return false;
    if (
      key === "arrowdown" ||
      key === "arrowup" ||
      (!projects && (key === "j" || key === "k"))
    ) {
      control.current.step(key === "arrowdown" || key === "j" ? 1 : -1);
      return true;
    }
    return false;
  });
  useEffect(() => control.current?.pause(paused), [paused]);
  const label = paused
    ? id
      ? "Lanjutkan animasi"
      : "Resume motion"
    : id
      ? "Jeda animasi"
      : "Pause motion";
  return (
    <>
      <canvas ref={ref} aria-hidden="true" className="riverfield" />
      <button
        type="button"
        className="flow-toggle"
        data-paused={paused}
        aria-label={label}
        title={label}
        onClick={togglePause}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}

function mount(canvas: HTMLCanvasElement, projects: boolean, bellFrame?: FrameRef) {
  const map = canvas.parentElement!;

  const ctx = canvas.getContext("2d")!;
  if (!ctx) return;
  const buttons = Array.from(map.querySelectorAll<HTMLElement>(".outlet"));
  const titles = buttons.map(button => button.querySelector("strong")!);
  let introComplete = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let crossing = outgoing && outgoing.projects !== projects && outgoing.width === innerWidth
    && performance.now() - outgoing.at < 800 && !reduced.matches && !readPause()
    && !location.hash.startsWith("#project-info-") && location.hash !== "#security"
    ? outgoing.paths : undefined;
  outgoing = undefined;
  let lines: Stream[] = [],
    nodes: Point[] = [],
    w = 0,
    h = 0,
    active = -1,
    raf = 0,
    visible = true,
    covered = false,
    last = 0,
    cost = 0,
    stride = 1;
  let originX = 0, originY = 0;
  let bellLeft = 0, bellTop = 0, bellWidth = 0;
  let haze: CanvasGradient | undefined;
  let paused = false,
    clock = 0;
  const still = () => paused || reduced.matches;
  const frame = map.querySelector<HTMLElement>(".exposure");
  let skew = 0,
    projected = 0,
    traceAt = 0,
    moving = false;
  let selectedAt = -10, tiltX = 0, tiltY = 0, aimX = 0, aimY = 0;
  const power = buttons.map(() => 0);
  const { sin, cos, PI } = Math;
  function select(i: number) {
    if (i === active) return;
    if (projects && active === -1) power[i] = 1;
    if (i >= 0 && !still() && (!projects || active >= 0)) selectedAt = clock;
    active = i;
    if (!projects)
      buttons.forEach((b, k) => b.toggleAttribute("data-active", k === i));
    wake();
  }
  function build() {
    const phone = innerWidth <= 910;
    w = map.clientWidth;
    h = map.clientHeight;
    const landscape = !projects && h <= 510;
    const mapBox = map.getBoundingClientRect();
    nodes = buttons.map((b) => {
      const r = b.getBoundingClientRect();
      return [r.left - mapBox.left - 16, r.top - mapBox.top + r.height / 2];
    });
    const rect = frame?.getBoundingClientRect();
    if (rect) {
      bellLeft = rect.left - mapBox.left;
      bellTop = rect.top - mapBox.top;
      bellWidth = rect.width;
    }
    const sx = rect
      ? rect.left - mapBox.left + rect.width * (phone ? 0.48 : 0.49)
      : -18;
    // Only rasterize the portion of the page crossed by the currents.
    originX = phone ? 0 : Math.max(0, Math.floor(sx - bellWidth * .08) - 8);
    const extent =
      Math.min(w, Math.ceil(Math.max(bellLeft + bellWidth * .62, ...nodes.map(([x]) => x)) + 14)) - originX;
    const d = Math.min(phone ? 1.2 : 1.5, devicePixelRatio, 1630 / extent);
    const margin = Math.ceil(48 + .055 * h);
    const ends = nodes.map(([, y]) => y);
    const top = rect ? rect.top - mapBox.top : 0;
    originY = rect ? Math.max(0, Math.floor(Math.min(top + rect.height * (phone ? .58 : .27), ...ends)) - margin) : 0;
    const bottom = rect ? Math.min(h, Math.ceil(Math.max(top + rect.height * .65, ...ends)) + margin) : h;
    const width = Math.round(extent * d),
      height = Math.round((bottom - originY) * d);
    canvas.style.transform = `translate(${originX}px, ${originY}px)`;
    canvas.style.width = extent + "px";
    if (rect) canvas.style.height = bottom - originY + "px";
    canvas.style.maskImage = rect && !phone
      ? `linear-gradient(to right, transparent 8px, black ${8 + rect.width * .13}px)`
      : "";
    // Even assigning the same width clears a canvas.
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.setTransform(d, 0, 0, d, -originX * d, -originY * d);
    if (!projects) {
      const radius = Math.min(w * .42, h * .36);
      haze = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      haze.addColorStop(0, "#398ba4");
      haze.addColorStop(1, "#398ba400");
    }
    lines = nodes.map(([ex, ey], i) => {
      let mouth = h * (phone ? 0.43 : 0.47);
      let bend = phone ? w * 0.095 : Math.min(w * 0.082, h * 0.114);
      if (landscape) {
        mouth = h * 0.51;
        bend = h * 0.045;
      } else if (rect) {
        mouth = rect.top - mapBox.top + rect.height * (phone ? 0.58 : 0.27 + i * 0.095);
        bend = Math.min((ex - sx) * 0.117, 30);
      }
      const count = projects || phone ? 19 : 25;
      const layers = Array.from({ length: count }, (_, j) =>
        ((j + .36 * sin(j * 13 + i)) * 2) / count - 1,
      );
      const fibers = layers.map(() => new Float64Array(97 * 2));
      const points: Point[] = [];
      for (let n = 0; n < 97; n++) {
        const u = n / 96;
        const t = landscape ? u ** 3 : u;
        const s = t * t * (3 - 2 * t);
        const wave = windowing[n];
        if (projects && phone) {
          const turn = Math.max(0, (u - 0.52) / 0.48);
          const spine = w * 0.055 + (sx - w * 0.055) * (1 - u) ** 12;
          const x = spine + (ex - spine) * turn ** 2;
          const y = mouth + (ey - mouth) * s;
          const center = x + wave * w * .012 * (2 - i);
          const spreadX = wave * w * .018;
          const spreadY = wave * (8 + turn * 26);
          points.push([center, y]);
          for (let j = 0; j < count; j++) {
            fibers[j][2 * n] = center + spreadX * layers[j];
            fibers[j][2 * n + 1] = y + spreadY * layers[j];
          }
          continue;
        }
        const a = wave * bend;
        const drift = (i - 2) * 0.061;
        const x = ex * u + sx * (1 - u);
        const width = a * (projects || phone ? 0.13 : 0.46);
        const turn = sin(u * 7 + i * 0.43);
        const y =
          mouth +
          (ey - mouth) * s +
          a *
            (sin(u * (projects ? 6.3 : 8.9) + drift * 3.6) +
              (projects ? 0.06 : 0.16) * sin(u * 21 + i * 0.39) +
              (projects ? 0.02 : 0.08) * sin(u * 29 + drift));
        const spread = (1 - s) * (projects ? .023 : .046) * h;
        const twist = .4 + .19 * cos(u * 13 + i * 1.4);
        const ripple = wave * (phone || projects ? .28 : 1);
        const centerX = x + width * turn;
        const centerY = y + spread * (i - 2) * .44;
        for (let j = 0; j <= count; j++) {
          const l = layers[j] ?? 0;
          const px = centerX + width * l * .51;
          const py = centerY + spread * l + a * l * (twist + .16 * cos(u * 22 + l * 3)) +
            ripple * (sin(u * 39 + i + l) * 1.5 + sin(u * 51 - l) * 1.6);
          if (j === count) points.push([px, py]);
          else {
            fibers[j][2 * n] = px;
            fibers[j][2 * n + 1] = py;
          }
        }
      }
      return { points, fibers, offsets: new Float32Array(97), sway: new Float32Array(97) };
    });
    cancelAnimationFrame(raf);
    last = performance.now();
    draw(last);
  }
  const windowing = Float32Array.from({ length: 97 }, (_, n) =>
    sin((PI * n) / 96),
  );
  const wakeOffsets = new Float32Array(97);
  const rootWeight = Float32Array.from({ length: 97 }, (_, n) => (1 - n / 96) ** 3);
  // The phase changes per strand, but the distance along the bell stays fixed.
  const rootSin = Float32Array.from(rootWeight, (weight, n) => weight * sin(n * .22));
  const rootCos = Float32Array.from(rootWeight, (weight, n) => weight * cos(n * .22));
  const ripple = new Float32Array(97);
  const disturbance = new Float32Array(97);
  const strandX = new Float32Array(97);
  const strandY = new Float32Array(97);
  const shades = ["#398ba4", "#5ab1bb", "#8ddfd1", "#caffe6"];
  function wake() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function draw(t: number) {
    raf = 0;
    if (covered || !visible || document.hidden || !lines.length) return;
    const steady = still();
    const dt = Math.max(0, Math.min(55, t - last));
    last = t;
    if (!canvas.dataset.ready) {
      if (frame && !frame.querySelector("canvas[data-ready],canvas[data-failed]")) return;
      if (crossing && !steady) canvas.dataset.crossing = "true";
      canvas.dataset.ready = "true";
    }
    if (steady && projects && clock === 0) clock = 1.6;
    if (!steady) clock += dt * .001;
    const alpha = steady ? 1 : 1 - Math.exp(-dt / 145);
    // Coarsen only the sample spacing during persistent slow frames. Preserve all strands.
    if (!steady && dt > 0) {
      cost += (dt - cost) * 0.035;
      if (cost > 26) stride = 2;
      if (cost < 20) stride = 1;
      if (projects || w <= 910) stride = 2;
    }
    const progress = (clock - selectedAt) / .31;
    const pulse = steady ? 0 : Math.exp(-(((progress - 1) / .49) ** 2));
    const swim = clock + .115 * sin(clock * .69) + .065 * sin(clock * 1.18);
    const drift = projects && !steady ? 3 * sin(swim * .86) : 0;
    if (projects) {
      for (let n = 0; n < wakeOffsets.length; n++) {
        const u = n / 96;
        const beat = .5 + .5 * cos(2.12 * (swim - .56 - u * 1.38));
        wakeOffsets[n] = (beat ** 3 * bellWidth * .014 + pulse * 2.4) * (1 - u);
      }
    }
    let roots: ReturnType<BellFrame>;
    if (bellFrame?.current) {
      tiltX += (aimX - tiltX) * alpha;
      tiltY += (aimY - tiltY) * alpha;
      roots = bellFrame.current(swim, pulse, steady ? 0 : tiltX, steady ? 0 : tiltY, w <= 910, steady, drift);
    }
    traceAt += (projected - traceAt) * alpha;
    skew += ((moving ? 1 : 0) - skew) * alpha;
    ctx.clearRect(0, 0, w, h);
    const amplitude = Math.min(w * 0.018, h * 0.021) * (projects ? 0.58 : 1);
    const swell = Math.min(w * .043, h * .048) * (.91 + .16 * sin(clock * .31) + .09 * cos(clock * .73)
      + .28 * Math.max(0, cos(clock * .225 - 2.4)) ** 6);
    const tideTime = clock + .64 * sin(clock * .41) + .42 * sin(clock * .27);
    if (haze) {
      ctx.save();
      ctx.translate(w * (.21 + .055 * sin(clock * .49)), h * (.44 + .057 * cos(clock * .68)));
      ctx.scale(1.45, .74);
      ctx.globalAlpha = .09 + .04 * sin(tideTime * .67);
      ctx.fillStyle = haze;
      ctx.fillRect(-w * .42, -h * .36, w * .84, h * .72);
      ctx.restore();
    }
    if (crossing && (steady || clock >= .64)) {
      crossing = undefined;
      delete canvas.dataset.crossing;
    }
    lines.forEach(({ points, fibers, offsets, sway }, i) => {
      const from = crossing?.[i];
      const travelLeft = from ? 1 - Math.max(0, (clock - i * .025) / .54) : 0;
      const carry = travelLeft * travelLeft * (3 - 2 * travelLeft);
      const root = roots?.[i];
      const dx = root ? bellLeft + root.x * bellWidth - points[0][0] : 0;
      const dy = root ? bellTop + root.y * bellWidth * .55 + drift - points[0][1] : 0;
      power[i] += (Number(i === active) - power[i]) * alpha;
      const phase = clock * 0.69 - i * 0.61;
      const travel = 3.8 + i * .12 + .22 * sin(clock * .32);
      const waveTime = (tideTime + 1 - i * .14) % 9.4 - 2.2;
      const arrival = steady ? 2 : (clock - i * .062) / .74;
      const sweep = Math.max(0, Math.min(1, arrival));
      const ease = sweep * sweep * (3 - 2 * sweep);
      if (!introComplete) {
        const lift = Math.exp(-(((arrival - .94) / .32) ** 2));
        titles[i].style.transform = arrival < 1.6
          ? `translate(${3 * lift}px, ${-1.5 * lift}px)` : "";
      }
      // Share the displacement with hit testing and keep the label end pinned.
      for (let n = 0; n < 97; n++) {
        let rise;
        if (projects) {
          const weight = rootWeight[n];
          sway[n] = dx * (w <= 910 ? weight ** 4 : weight);
          rise = amplitude * (0.64 * sin(n * 0.094 - phase) +
            0.3 * cos(n * 0.19 - clock * 0.94 + i) +
            0.11 * sin(n * 0.38 - clock * 1.45));
          rise += wakeOffsets[n] * (2 - i);
        } else {
          // Each point meets the crest, sinks into the trough, then follows a smaller wake.
          const age = waveTime - travel * n / 96;
          const crest = Math.exp(-2.7 * age * age);
          const trough = Math.exp(-2.2 * (age - .94) ** 2);
          const wake = Math.exp(-3.6 * (age - 1.86) ** 2);
          const tide = n * .067 - clock * .91 + i * .37;
          const drift = .33 * sin(tide) + .13 * sin(n * .143 - clock * 1.43 + i);
          sway[n] = windowing[n] * swell * (.77 * crest - .31 * trough - .23 * cos(tide));
          rise = swell * (drift - .95 * crest + .74 * trough - .39 * wake);
          ripple[n] = windowing[n] * swell * (.055 + .12 * trough + .07 * wake)
            * sin(n * .32 - clock * 2.35 + i + .72 * sin(n * .17 - clock * .82));
        }
        const pull = steady || skew < .002 || power[i] < .002
          ? 0
          : skew * power[i] * Math.exp(-(((n - traceAt) / 11) ** 2));
        disturbance[n] = windowing[n] * pull * amplitude;
        const surge = arrival < 1.35
          ? Math.exp(-(((n / 96 - arrival) / .22) ** 2)) : 0;
        offsets[n] = windowing[n] * (rise - amplitude * ((projects ? .68 : 1.08) * pull + .85 * surge))
          + dy * rootWeight[n];
        if (from) {
          const weight = carry * Math.min(1, (96 - n) / 23) * (projects ? Math.min(1,n/16) : 1);
          sway[n] += weight * (from[n][0] - points[n][0] - sway[n]);
          offsets[n] += weight * (from[n][1] - points[n][1] - offsets[n]);
        }
      }
      if (root) {
        const length = w <= 910 ? 18 : 44;
        const radius = Math.min(15, bellWidth * .022);
        const light = .19 + .18 * pulse + .07 * power[i] + 5 * wakeOffsets[0] / Math.max(1, bellWidth);
        ctx.fillStyle = "#8ddfd1";
        for (let layer = 0; layer < 2; layer++) {
          ctx.beginPath();
          for (let step = 0; step <= length * 2; step++) {
            const n = step <= length ? step : 2 * length - step;
            const taper = Math.min(1, n / 4) * (1 - n / length);
            const half = layer ? radius * .24 * taper : radius * taper * taper;
            ctx.lineTo(points[n][0] + sway[n], points[n][1] + offsets[n] + (step <= length ? -half : half));
          }
          ctx.globalAlpha = layer ? light : light * .72;
          ctx.fill();
        }
      }
      const front = waveTime * 96 / travel;
      const pressure = projects || front <= 0 || front >= 96 ? 0 : sin(PI * front / 96);
      fibers.forEach((fiber, j) => {
        const l = j / fibers.length;
        const lift = projects ? 0.88 + 0.21 * sin(clock * 0.57 + j * 0.63 + i) : 1;
        const depth = projects ? 0 : sin(l * 8.7 + i * .83);
        const distant = !projects && depth < -.68;
        const twist = projects ? 0 : sin(l * 13 + clock * (distant ? .36 : .65) + i);
        const gleam = 0.5 + 0.5 * sin(l * 19 - phase * 1.32 + i * 0.3);
        ctx.globalAlpha = Math.min(1,
          (.32 + .68 * ease) * (0.28 + 0.44 * gleam + 0.22 * power[i]) * (0.5 + 0.5 * sin(l * PI)) * (1 + .23 * depth) * (distant ? .52 : 1));
        ctx.strokeStyle =
          shades[j % 11 === 0 ? 3 : j % 4 === 0 ? 2 : j % 3 === 0 ? 1 : 0];
        ctx.lineWidth = distant ? 1.32 : (j % 9 === 0 ? 1.08 : 0.72) * (1 + .15 * depth);
        const spread = projects ? (l - .5) * Math.min(13, bellWidth * .019) : 0;
        const axial = spread && spread * sin(phase + l * 3);
        const radial = spread && spread * cos(phase + l * 3);
        const undertow = projects ? 0 : swell * (.36 * sin(clock * .52 + i * .74 + l * 3) + .46 * depth);
        ctx.beginPath();
        for (let n = 0; n < 97; n += stride) {
          if (projects) {
            const displacement = offsets[n] * lift + dy * rootWeight[n] * (1 - lift)
              + rootCos[n] * axial + rootSin[n] * radial;
            strandX[n] = fiber[2 * n] + sway[n];
            strandY[n] = fiber[2 * n + 1] + displacement;
            ctx.lineTo(strandX[n], strandY[n]);
            continue;
          }
          // A sample farther along the stream is still responding to an earlier phase.
          const next = Math.min(96, n + (distant ? 10 : 6));
          const lag = (.5 - .5 * depth) * windowing[n];
          strandX[n] = fiber[2 * n] + sway[n] + (sway[next] - sway[n]) * lag;
          strandY[n] = fiber[2 * n + 1] + offsets[n] + (offsets[next] - offsets[n]) * lag
            + (l - .5) * sway[n] * .64 + twist * ripple[n] + undertow * rootWeight[n]
            + disturbance[n] * (.48 * twist - .38 * depth);
          ctx.lineTo(strandX[n], strandY[n]);
        }
        ctx.stroke();
        if (!projects && pressure > 0 && j % 4 === 0) {
          const peak = front - 3.5 * (1 - depth) + twist * 3;
          const start = Math.max(0, Math.floor((peak - 16) / stride) * stride);
          ctx.beginPath();
          for (let n = start; n <= Math.min(96, peak + 4); n += stride) {
            ctx.lineTo(strandX[n], strandY[n]);
          }
          ctx.strokeStyle = "#b2ffea";
          ctx.globalAlpha = pressure * (.32 + .13 * depth);
          ctx.stroke();
        } else if (projects && j % 7 === 0) {
          const head =
            ((clock * (0.048 + j * 0.00044) + j * 0.327 + i * 0.17) % 1) * 116;
          ctx.beginPath();
          for (
            let n = Math.max(0, Math.floor(head / stride) * stride - 20);
            n <= Math.min(96, head);
            n += stride
          ) {
            ctx.lineTo(strandX[n], strandY[n]);
          }
          ctx.strokeStyle = "#b2ffea";
          ctx.globalAlpha = 0.36;
          ctx.stroke();
        }
      });
      if (power[i] < 0.002) return;
      ctx.globalAlpha = power[i];
      ctx.beginPath();
      points.forEach(([x, y], n) => ctx.lineTo(x + sway[n], y + offsets[n]));
      ctx.strokeStyle = "#e1ee98";
      ctx.lineWidth = 1.35;
      ctx.stroke();
      if (!steady && i === active && progress < 1) {
        const position = 96 * (1 - progress * progress * (3 - 2 * progress));
        const n = Math.min(95, Math.floor(position));
        const fraction = position - n;
        const startX = points[n][0] + sway[n];
        const x = startX + fraction * (points[n + 1][0] + sway[n + 1] - startX);
        const y = points[n][1] + offsets[n];
        const glow = sin(PI * progress);
        ctx.beginPath();
        ctx.arc(x, y + fraction * (points[n + 1][1] + offsets[n + 1] - y), 3 * glow, 0, 2 * PI);
        ctx.fillStyle = "#e1ee98";
        ctx.fill();
      }
      if (!steady && skew > 0.01 && i === active) {
        const n = Math.round(traceAt);
        ctx.beginPath();
        const x = points[n][0] + sway[n], y = points[n][1] + offsets[n];
        const halo = ctx.createRadialGradient(x, y, 0, x, y, 32);
        halo.addColorStop(0, "#8ddfd18c");
        halo.addColorStop(1, "#8ddfd100");
        ctx.globalAlpha = skew;
        ctx.arc(x, y, 32, 0, 2 * PI);
        ctx.fillStyle = halo;
        ctx.fill();
      }
    });
    if (steady || clock > 1.5) introComplete = true;
    ctx.globalAlpha = 1;
    if (!steady) wake();
  }
  let hover: { x: number; y: number; index: number } | null = null;
  function focusedIndex() {
    return buttons.findIndex((button) => button === document.activeElement);
  }
  function clearPointer() {
    hover = null;
    canvas.style.cursor = "default";
    moving = false;
    if (!projects) select(focusedIndex());
    if (!still()) wake();
  }
  function point(e: MouseEvent) {
    if (!nodes.length) return;
    const x = e.offsetX + originX,
      y = e.offsetY + originY;
    if (e.type === "click" && hover?.x === x && hover.y === y) {
      buttons[hover.index].click();
      return;
    }
    let best = (projects ? 30 : 22) ** 2,
      next = -1,
      sample = 0;
    lines.forEach(({ points, offsets, sway }, i) => {
      for (let n = 21; n < points.length; n++) {
        const p = points[n],
          d = (x - p[0] - sway[n]) ** 2 + (y - p[1] - offsets[n]) ** 2;
        if (d < best) {
          best = d;
          next = i;
          sample = n;
        }
      }
    });
    if (next < 0) return clearPointer();
    if (e.type === "pointermove") hover = { x, y, index: next };
    canvas.style.cursor = "pointer";
    projected = sample;
    if (!projects) select(next);
    moving = next === active;
    if (e.type === "click") buttons[next].click();
    if (!still()) wake();
  }
  canvas.onpointermove = (e) => {
    if (e.pointerType !== "touch") point(e);
  };
  canvas.onclick = point;
  canvas.onpointerleave = clearPointer;
  canvas.style.cursor = "default";

  const listeners = new AbortController();
  if (!projects) {
    const options = { signal: listeners.signal, passive: true };
    canvas.addEventListener("pointerdown", e => {
      if (e.pointerType === "touch" && !still()) point(e);
    }, options);
    canvas.addEventListener("pointercancel", clearPointer, options);
  }
  frame?.addEventListener("preview-ready", wake, { signal: listeners.signal });
  frame?.addEventListener("pointermove", (e) => {
    if (still() || e.pointerType === "touch") return;
    const box = frame.getBoundingClientRect();
    aimX = ((e.clientX - box.left) / box.width - .5) * .14;
    aimY = (.5 - (e.clientY - box.top) / box.height) * .14;
  }, { signal: listeners.signal });
  frame?.addEventListener("pointerleave", () => {
    aimX = aimY = 0;
  }, { signal: listeners.signal });
  const shell = canvas.closest(".estuary");
  const overlays = new MutationObserver(() => {
    covered = !!shell?.querySelector(".shell-overlay,dialog[open]");
    if (!covered) wake();
  });
  if (shell) overlays.observe(shell, { childList: true });
  const proof = map.querySelector("dialog");
  if (proof)
    overlays.observe(proof, { attributes: true, attributeFilter: ["open"] });
  buttons.forEach((button, i) => {
    if (projects) return;
    const options = { signal: listeners.signal };
    for (const event of ["focus", "pointerenter"])
      button.addEventListener(event, () => select(i), options);
    button.addEventListener("pointerleave", clearPointer, options);
    button.addEventListener("blur", () => select(-1), options);
  });
  const resize = new ResizeObserver(build);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  reduced.addEventListener("change", wake, { signal: listeners.signal });
  if (frame) resize.observe(frame);
  resize.observe(map);
  buttons.forEach(button => resize.observe(button));
  observer.observe(canvas);

  document.addEventListener("visibilitychange", wake);
  return {
    select,
    pause(value: boolean) {
      paused = value;
      if (value) clock = Math.max(clock, 1.6);
      wake();
    },
    step(delta: number) {
      const focused = focusedIndex();
      const start = focused >= 0 ? focused : active;
      const next = start < 0 && delta < 0 ? buttons.length - 1 : start + delta;
      const index = (next + buttons.length) % buttons.length;
      const target = buttons[index];
      target.focus();
      if (projects) target.click();
      else select(index);
    },
    destroy() {
      if (!still() && visible && lines.length && scrollY < innerHeight / 3) {
        outgoing = {
          projects, at: performance.now(), width: innerWidth,
          paths: lines.map(({points, sway, offsets}) =>
            points.map(([x, y], n): Point => [x + sway[n], y + offsets[n]])),
        };
      }
      listeners.abort();
      canvas.onpointerleave = canvas.onpointermove = canvas.onclick = null;

      visible = false;
      cancelAnimationFrame(raf);
      overlays.disconnect();
      observer.disconnect();
      resize.disconnect();

      document.removeEventListener("visibilitychange", wake);
    },
  };
}
