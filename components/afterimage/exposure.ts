import { keyframes } from "./keyframes";
import { openingLimit } from "./arrival";
import type { Cue } from "./keyboard";
import { type Framing, workspace } from "./workspace";

export function exposure(
  plate: HTMLElement,
  signal: AbortSignal,
  toggleRevision: () => void,
  onSettled: () => void,
  onFraming: () => void,
) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => plate.querySelector<T>(selector)!;
  const layer = get(".keystroke"),
    studio = get<HTMLImageElement>(".studio");
  const key = get(".second b"), undo = get<HTMLButtonElement>(".undo");
  const enter = get<HTMLButtonElement>(".blackout");
  const initialLabel = enter.querySelector("b")!.textContent!;
  let lens: Awaited<ReturnType<typeof keyframes>>;
  let session: AbortController | undefined, view: ReturnType<typeof workspace> | undefined;
  let still = false, sleeping = false, progress = 0, restored = false, ready = false, armed = false;
  let timer = 0, timeout = 0, canStart = true;
  const classes = plate.classList;

  function measure(): Framing {
    const w = plate.clientWidth, h = plate.clientHeight;
    const dpr = Math.min(1.65, devicePixelRatio, 1980 / w, 1780 / h);
    const framing: Framing = {
      width: Math.round(w * dpr),
      height: Math.round(h * dpr),
      cssWidth: w,
      cssHeight: h,
      ratio: w / h,
    };
    view = workspace(framing);
    plate.style.setProperty("--undo-x", view.button[0] * 100 + "%");
    plate.style.setProperty("--undo-y", view.button[1] * 100 + "%");
    plate.style.setProperty("--undo-matrix", view.undoMatrix);
    plate.style.setProperty("--enter-matrix", view.enterMatrix);
    const [hx, hy, hw, hh] = view.headRect;
    plate.style.setProperty("--seat-x", (hx + hw * 0.5) * 100 + "%");
    plate.style.setProperty("--seat-y", hy * 100 + "%");
    plate.style.setProperty("--seat-h", hh * 100 + "%");
    return framing;
  }

  function release() {
    clearTimeout(timer);
    if (classes.contains("reading") || classes.contains("window-hit")) lens?.update({ touch: null });
    classes.remove("reading", "glass-hit", "key-hit", "window-hit");
  }
  function stop() {
    release();
    clearTimeout(timeout);
    session?.abort();
    session = undefined;
    lens?.close();
    lens = undefined;
    layer.replaceChildren();
    classes.remove("outage", "spatial", "playing", "revealing", "tracing");
    classes.add("erased");
    undo.hidden = false;
    ready = false;
    enter.hidden = true;
    enter.style.removeProperty("transform");
    enterLabel(initialLabel);
  }
  function enterLabel(label: string, cancel = false) {
    canStart = !cancel;
    enter.querySelector("b")!.textContent = label;
    enter.setAttribute("aria-keyshortcuts", cancel ? "Escape" : "Enter");
    enter.querySelector("span")!.textContent = cancel ? "Esc" : "↵";
    enter.setAttribute("aria-label", label + " · " + enter.dataset.description);
  }
  enterLabel(initialLabel);
  function cue(stage: Cue) {
    if (typeof stage === "object") {
      enter.style.transform = stage.cancelPose;
      return;
    }
    if (stage === "typing") enterLabel(enter.dataset.skip!, true);
    if (stage === "outage" || stage === "online") {
      const active = stage === "outage";
      const played = classes.contains("outage");
      if (active) release();
      else enter.style.removeProperty("transform");
      classes.toggle("outage", active);
      enterLabel(active ? enter.dataset.cancel! : played ? enter.dataset.replay! : initialLabel, active);
    }
    if (stage === "first") {
      clearTimeout(timeout);
      classes.add("spatial", "printed");
      if (!classes.contains("erased")) classes.add("playing");
      ready = true;
      onFraming();
    }
    if (stage === "screen" && classes.contains("playing")) classes.add("revealing");
    if (stage === "trace" && classes.contains("erased") && !classes.contains("restored")) {
      classes.add("tracing");
    }
    if (stage === "landed") {
      classes.remove("playing", "revealing");
      classes.add("erased");
      undo.hidden = false;
      enter.hidden = still;
      if (!still) onSettled();
    }
  }
  function watchStartup() {
    clearTimeout(timeout);
    if (sleeping || document.hidden || ready || !session) return;
    timeout = window.setTimeout(() => {
      if (!sleeping && !document.hidden && !ready) recover();
    }, 7400);
  }
  let local = false;
  function recover() {
    if (!session || signal.aborted) return;
    if (ready || local) return stop();
    clearTimeout(timeout);
    session.abort();
    lens?.close();
    lens = undefined;
    layer.replaceChildren();
    local = true;
    session = new AbortController();
    void init(session);
  }
  async function init(owner: AbortController) {
    watchStartup();
    const legends = new Image(), wood = new Image();
    legends.src = "/afterimage/legends.webp";
    wood.src = "/afterimage/desk-v8.webp";
    const images = { legends, studio, wood };
    try {
      const font = getComputedStyle(get(".buffer")).fontFamily;
      const canvas = document.createElement("canvas");
      const rig = await keyframes(canvas, images, font, owner.signal, stage => {
        if (owner.signal.aborted) return;
        if (stage === "lost") recover();
        else cue(stage);
      }, local);
      if (owner.signal.aborted) {
        rig?.close();
        return;
      }
      if (!rig) {
        stop();
        return;
      }
      layer.append(canvas);
      lens = rig;
      rig.update({
        framing: measure(),
        paused: sleeping,
        restored,
        progress,
        still,
        skip: classes.contains("erased") || progress > openingLimit,
      });
    } catch {
      if (!owner.signal.aborted) recover();
    }
  }
  function prepare(staticView: boolean) {
    if (still !== staticView) {
      still = staticView;
      release();
      lens?.update({ still });
      enter.hidden = still || !ready || undo.hidden;
      if (!still && ready && !undo.hidden) onSettled();
    }
    if (armed) return;
    armed = true;
    if (classes.contains("erased")) undo.hidden = false;
    if (classes.contains("erased") && scrollY > plate.clientHeight) {
      plate.dataset.deferred = "1";
      return;
    }
    session = new AbortController();
    local = false;
    void init(session);
  }
  function follow(x: number, y: number) {
    if (!lens || !ready || sleeping || undo.hidden || classes.contains("outage") || progress > openingLimit) return;
    const contact = view?.hit(x / plate.clientWidth, y / plate.clientHeight);
    if (!contact) {
      release();
      return;
    }
    if (contact.surface === "window") {
      classes.remove("reading", "key-hit", "glass-hit");
      classes.add("window-hit");
    } else {
      classes.remove("window-hit");
      classes.add("reading");
      classes.toggle("key-hit", contact.surface === "key");
      classes.toggle("glass-hit", contact.surface === "glass");
    }
    lens.update({ touch: contact });
    clearTimeout(timer);
    timer = window.setTimeout(release, 1550);
  }
  function tap(x: number, y: number) {
    if (!lens || !ready || sleeping || undo.hidden || classes.contains("outage") || progress > openingLimit) return;
    follow(x, y);
    lens.update({ tap: [x / plate.clientWidth, y / plate.clientHeight] });
  }
  function scroll(value: number) {
    if (value > openingLimit && progress <= openingLimit) {
      release();
      if (undo.hidden) {
        classes.add("erased");
        if (ready) lens?.update({ skip: true });
        else {
          stop();
          plate.dataset.deferred = "1";
        }
      }
    }
    if (value !== progress && Math.min(value, progress) < .26) lens?.update({ progress: value });
    progress = value;
    if (
      value < .25 && armed && !session && !ready && classes.contains("erased") &&
      scrollY < plate.clientHeight && plate.dataset.deferred
    ) {
      delete plate.dataset.deferred;
      armed = false;
      prepare(still);
    }
  }
  function pause(value: boolean) {
    if (sleeping === value) return;
    sleeping = value;
    plate.classList.toggle("sleeping", value);
    if (value) release();
    lens?.update({ paused: value });
    watchStartup();
  }
  function rest() {
    armed = false;
    sleeping = false;
    progress = 0;
    stop();
  }
  function sync(previous: boolean) {
    restored = previous;
    classes.toggle("restored", restored);
    if (restored) classes.remove("tracing");
    key.setAttribute("aria-hidden", String(!restored));
    lens?.update({ restored });
  }
  function play(start: boolean) {
    if (!ready || still || sleeping || enter.hidden || progress > openingLimit) return;
    release();
    lens?.update({ blackout: start });
  }
  enter.addEventListener("click", () => play(canStart), { signal });
  undo.addEventListener("focus", () => lens?.update({ blackout: false }), { signal });
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
    if (document.querySelector("dialog[open]") || plate.closest("[inert]")) return;
    if (e.key === "Escape" && !canStart) play(false);
    if (e.key === "Enter" && (e.target === document.body || e.target === document.getElementById("main"))) play(true);
  }, { signal });
  undo.addEventListener("click", toggleRevision, { signal });
  const observer = new ResizeObserver(() => {
    if (lens) {
      lens.update({ framing: measure() });
      if (ready) onFraming();
    }
  });
  observer.observe(plate);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    rest();
  }, { once: true });
  return { prepare, follow, tap, scroll, pause, rest, sync, release };
}
