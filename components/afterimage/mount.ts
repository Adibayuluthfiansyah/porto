import { keepFrame, openingLimit } from "./arrival";
import { exposure } from "./exposure";
import { audio } from "./audio";
import { demo } from "./demo";
import { monitorPoster, revisionDemo } from "./revision";
import type { Labels } from "./Controller";
import type { stage } from "./scene/stage";

type Stage = Awaited<ReturnType<typeof stage>>;
const clamp = (x: number) => Math.max(0, Math.min(1,x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function mount(root: HTMLElement, labels: Labels) {
  const controller = new AbortController();
  const { signal } = controller;
  const passive = { signal, passive: true };
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const world = get("#world"), plate = get(".negative");
  const imprint = exposure(plate, signal, toggleRevision, settle, measure);
  let prewarm = 0;
  function settle() {
    if (warm || !enabled || failed || signal.aborted) return;
    clearTimeout(prewarm);
    prewarm = window.setTimeout(() => {
      if (!signal.aborted && enabled && !document.hidden && !forced.matches) warmUp();
    }, 320);
  }
  signal.addEventListener("abort", () => clearTimeout(prewarm), { once:true });
  const question = get("#creed .lead span");
  const currentQuestion = question.textContent;
  const credit = get(".credit"), edge = get(".open .edge");
  const photo = get<HTMLImageElement>(".photo");
  const guitar = get<HTMLImageElement>("#riffkernel .still");
  guitar.addEventListener("load", request, { signal });
  const caption = get("#creed .copy");
  const motion = get<HTMLButtonElement>("#motion"), trace = get<HTMLButtonElement>("#trace");
  const sections = Array.from(root.querySelectorAll<HTMLElement>("section,footer"));
  const chapterIndex = (hash: string) => hash === "#home" ? 0 : sections.findIndex(el => el.id && "#"+el.id === hash);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = matchMedia("(forced-colors: active)");
  const style = getComputedStyle(root);
  const fonts = {
    bar: style.getPropertyValue("--barlow").trim(),
    jet: style.getPropertyValue("--font-jetbrains-mono").trim(),
    host: style.getPropertyValue("--font-host-grotesk").trim(),
  };
  async function yieldTask() {
    await new Promise<void>(resolve=>setTimeout(resolve,0));
    signal.throwIfAborted();
  }
  const sound = audio(root, request, signal, labels);
  const look = { x:0, y:0 };
  let render: Stage | undefined;
  const entryState = history.state;
  let motionOff = !!entryState?.motionOff;
  let enabled = !reduce.matches && !motionOff, failed = false, pending = false;
  let raf = 0, started = 0, position = 0, jumping = false;
  if (typeof entryState?.line02 === "boolean") revisionDemo.previous = entryState.line02;
  let revision = Number(revisionDemo.previous), from = revision, flipAt = -1000;
  let prepared = 1;
  let points: number[] = [];
  const path = location.pathname;
  let landing = location.hash;
  const arrival = root.dataset.arrival;
  let resume: number | undefined = root.dataset.resume !== undefined
    ? Number(root.dataset.resume) : arrival ? undefined : entryState?.afterimage;
  if (resume !== undefined) landing = "";
  function presented() {
    delete root.dataset.arrival;
    delete root.dataset.resume;
    delete root.dataset.frame;
    root.style.removeProperty("--prior-frame");
    root.style.removeProperty("--prior-creed-height");
  }
  let restoration = 0;
  const restoring = (resume ?? chapterIndex(landing)) > openingLimit;
  let warm = restoring;
  const replay = enabled && !restoring;
  plate.classList.toggle("erased", !replay);
  if (replay) get<HTMLButtonElement>(".undo").hidden = true;
  let intersects = true, transparent = false, covered = false;
  function syncVisibility() {
    imprint.pause(document.hidden || covered || !intersects || transparent);
  }
  const main = root.closest("main");
  const panels = Array.from(document.querySelectorAll<HTMLDialogElement>("dialog[data-navigation]"));
  function syncPanels() {
    covered = !!main?.inert || panels.some(panel => panel.open);
    syncVisibility();
    if (covered) pause();
    else {
      if (warm && !render) void init();
      request();
    }
  }
  const overlays = new MutationObserver(syncPanels);
  if (main) overlays.observe(main, {attributeFilter:["inert"]});
  panels.forEach(panel => overlays.observe(panel, {attributeFilter:["open"]}));
  signal.addEventListener("abort",()=>overlays.disconnect(),{once:true});
  const visibility = new IntersectionObserver(([entry])=>{
    intersects = entry.isIntersecting;
    syncVisibility();
  });
  visibility.observe(get(".open"));
  signal.addEventListener("abort",()=>visibility.disconnect(),{once:true});

  function approach(x: number) {
    if (x > .6 && x < 1) {
      const shift = smooth((x - .6) / .19) * (1 - smooth((x - .79) / .21));
      caption.style.setProperty("--approach", (-shift * 15).toFixed(2) + "svh");
    } else if (caption.style.length) caption.style.removeProperty("--approach");
  }

  function light(x: number) {
    const cold = !render && x>.001 && !root.hasAttribute("data-frame");
    plate.classList.toggle("cold",cold);
    imprint.scroll(x);
    const alpha = cold ? 1-smooth((x-.34)/.38) : 1-smooth((x-.083)/.051);
    transparent = alpha === 0;
    syncVisibility();
    plate.style.opacity = String(alpha);
    plate.style.visibility = alpha===0 ? "hidden" : x < .134 && root.dataset.arrival === "scene" ? "visible" : "";
    plate.classList.toggle("interrupt",x>openingLimit);
    credit.style.opacity = String(1-smooth((x-.24)/.075));
    const end = innerWidth <= innerHeight ? .713 : .565;
    edge.style.opacity = String(1-smooth((x-end+.08)/.08));
    edge.style.visibility = x>=end ? "hidden" : "";
  }

  const effects = [
    ["shutter",1250,labels.print,labels.undoPrint,labels.photo,labels.printed,labels.printing],
    ["file",860,labels.file,labels.undoFile,labels.inbox,labels.saved,labels.scanning],
    ["bill",810,labels.bill,labels.undoBill,labels.draft,labels.sent,labels.attaching],
  ] as const;
  const actions = effects.map(([id,duration,original,pressed,initial,result,pending]) => {
    const button = get("#"+id);
    const output = button.nextElementSibling!;
    let at = 0, active = false, start = -5000, moving = false;
    button.parentElement!.hidden = false;
    button.addEventListener("click",()=>{
      active = !active;
      start = performance.now()-duration*(active ? at : 1-at);
      button.textContent = active ? pressed : original;
      moving = true;
      output.textContent = active ? pending : initial;
      button.setAttribute("aria-pressed", String(active));
      request();
    }, {signal});
    return (now: number) => {
      const value = clamp((now-start)/duration);
      if(value<1) request();
      else if(moving) {
        moving = false;
        output.textContent = active ? result : initial;
      }
      at = active ? value : 1-value;
      return at;
    };
  });

  function progress() {
    const y = Math.max(0,scrollY);
    if (y <= points[0] + openingLimit * (points[1] - points[0])) return 0;
    const aligned = points.findIndex(top => Math.abs(y - top) <= .5 / devicePixelRatio);
    if (aligned >= 0) return aligned;
    const n = points.findIndex(v=>v>y);
    if(n<0) return points.length-1;
    return n===0 ? 0 : n-1+(y-points[n-1])/(points[n]-points[n-1]);
  }

  function seek(value: number) {
    const i = Math.floor(value);
    const top = points[i]+(value-i)*((points[i+1]??points[i])-points[i]);
    window.scrollTo({top,behavior:"instant"});
  }

  function measure() {
    if(signal.aborted) return;
    const y = scrollY;
    points = sections.map(el=>el.getBoundingClientRect().top+y);
    if (!world.hidden) render?.resize();
    request();
  }

  function request() {
    if(!raf && !covered && !document.hidden && !signal.aborted) raf=requestAnimationFrame(frame);
  }

  function frame(now: number) {
    raf=0;
    position=progress();
    if(sound.active && Math.abs(position-2)>.37) sound.stop();
    if(!enabled || forced.matches || failed) return;
    if (position > .84 && guitar.loading === "lazy") guitar.loading = "eager";
    approach(position);
    if (!render) {
      light(position);
      if (position>0) warmUp();
      return;
    }
    if(position<.48 || edge.style.visibility!=="hidden" || plate.classList.contains("cold")) light(position);
    const needed = position>1.24 ? 3 : position>.84 ? 2 : 1;
    if (needed>prepared) {
      prepared=needed;
      void render.prepare(needed).catch(fail);
    }
    const t=clamp((now-flipAt)/670);
    revision=from+(Number(revisionDemo.previous)-from)*smooth(t);
    const clock=sound.clock();
    try {
      render.draw(position,Math.min(4.8,(now-started)/1000),revision,sound.notes,clock,sound.drive,look,actions.map(a=>a(now)));
    } catch { fail(); return; }
    if (root.hasAttribute("data-arrival")) presented();
    if(t<1 || sound.active) request();
  }

  function fail() {
    if(signal.aborted) return;
    failed=true;
    render?.dispose();
    render=undefined;
    mode();
  }

  function remember() {
    if(location.pathname!==path || !points.length || signal.aborted || restoration) return;
    history.replaceState({...history.state,afterimage:progress(),motionOff,line02:revisionDemo.previous},"");
  }

  function warmUp() {
    warm=true;
    if (!render && !pending) void init();
  }

  async function init() {
    if(document.hidden || covered || signal.aborted || pending || render || failed || !enabled || forced.matches) return;
    pending=true;
    try {
      const [{stage}] = await Promise.all([import("./scene/stage"),photo.decode(),document.fonts.ready]);
      if(signal.aborted || !enabled || forced.matches) return;
      const scene = await stage(world,photo,guitar,fonts,labels,fail,yieldTask);
      if(signal.aborted || !enabled || forced.matches || failed) {
        scene.dispose();
        return;
      }
      render = scene;
      started=performance.now();
      mode();
    } catch { fail(); }
    finally { pending=false; }
  }

  function mode() {
    const active=enabled && !failed && !forced.matches;
    const previous=root.classList.contains("staged");
    const enteringLive=active && !!render && !root.classList.contains("live");
    const previousPoints=points;
    const current=points.length ? progress() : 0;
    root.classList.toggle("staged",active);
    root.classList.toggle("live",active && !!render);
    if (!active) plate.classList.add("erased");
    if(!active || !warm) presented();
    if(!active) { light(0); approach(0); sound.stop(); if(failed || forced.matches) imprint.rest(); }
    world.hidden=!active || !render;
    motion.hidden=failed || forced.matches;
    motion.textContent=enabled ? labels.on : labels.off;
    motion.setAttribute("aria-pressed",String(enabled));
    measure();
    const index=chapterIndex(landing);
    const saved = resume ?? (index >= 0 ? index : undefined);
    const fallbackCreed = failed && previous && jumping && location.hash === "#creed";
    const destination = fallbackCreed ? 1 : saved;
    if (destination !== undefined && Number.isFinite(destination) && destination >= 0 && destination <= 7) {
      seek(destination);
      restoration = requestAnimationFrame(() => {
        restoration = requestAnimationFrame(() => {
          restoration = 0;
          if (root.classList.contains("staged") !== active) return;
          measure();
          seek(destination);
          remember();
        });
      });
    } else if (enteringLive && jumping) {
      const target=chapterIndex(location.hash);
      if (target>0 && previousPoints[target]!==points[target]) window.scrollTo({top:points[target]});
    } else if (enteringLive) {
      const start=Math.floor(current), end=Math.ceil(current);
      if (points[start]!==previousPoints[start] || points[end]!==previousPoints[end]) seek(current);
    } else if (previousPoints.length && active!==previous && scrollY>20) {
      seek(current);
    }
    landing=""; resume=undefined;
    if (!failed && !forced.matches) {
      imprint.prepare(!enabled);
      if (enabled && warm) warmUp();
    }
  }

  function interrupt() {
    cancelAnimationFrame(restoration);
    restoration=0;
    resume=undefined;
    landing="";
    if (root.dataset.arrival === "scene") presented();
    if(!jumping) return;
    jumping=false;
    window.scrollTo({top:scrollY,behavior:"instant"});
  }

  motion.addEventListener("click",()=>{
    enabled=!enabled;
    motionOff=!enabled;
    history.replaceState({...history.state,motionOff},"");
    mode();
  },{signal});
  reduce.addEventListener("change",()=>{enabled=!reduce.matches && !motionOff;mode()},{signal});
  forced.addEventListener("change",mode,{signal});
  trace.parentElement!.hidden=false;
  const preview = new Image();
  const preload = new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting || signal.aborted) return;
    preload.disconnect();
    preview.fetchPriority="low";
    preview.src=monitorPoster(document.documentElement.lang==="id");
  });
  preload.observe(trace);
  signal.addEventListener("abort",()=>preload.disconnect(),{once:true});
  function showRevision() {
    const previous = revisionDemo.previous;
    imprint.sync(previous);
    trace.textContent = previous ? labels.close : labels.open;
    trace.setAttribute("aria-pressed", String(previous));
    get("#finding").textContent = previous ? "02  " + demo[1] : labels.empty;
    question.textContent = previous ? question.parentElement!.dataset.previous! : currentQuestion;
    delete root.dataset.priorLine;
  }
  function toggleRevision() {
    revisionDemo.previous = !revisionDemo.previous;
    from = revision;
    flipAt = performance.now();
    history.replaceState({...history.state, line02: revisionDemo.previous}, "");
    showRevision();
    request();
  }
  showRevision();
  trace.addEventListener("click", toggleRevision, {signal});

  document.addEventListener("click",e=>{
    if(!(e.target instanceof Element)) return;
    const a=e.target.closest("a");
    if(a?.getAttribute("href")?.startsWith("#") && !e.defaultPrevented && !e.button &&
      !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
      const index = chapterIndex(a.hash);
      if(index<0) return;
      e.preventDefault();
      interrupt();
      remember();
      if(location.hash!==a.hash) history.pushState({afterimage:index,motionOff,line02:revisionDemo.previous},"",a.hash);
      landing="";
      if(index>0) warmUp();
      jumping=enabled;
      const target = index===0 ? document.getElementById("main") : sections[index];
      target?.focus({preventScroll:true});
      window.scrollTo({top:points[index]});
      return;
    }
    if(!render || !enabled || Math.abs(position-2)>.23 || !root.contains(e.target) || e.target.closest("a,button,.copy")) return;
    const note=render.pluck(e.clientX,e.clientY);
    if(note!==undefined) void sound.begin(note);
  },{signal});
  document.addEventListener("keydown",e=>{
    if(["Escape","ArrowUp","ArrowDown","PageUp","PageDown"," ","Home","End"].includes(e.key)) interrupt();
    if(e.key==="Escape") sound.stop();
  },{signal});
  root.querySelectorAll<HTMLButtonElement>("[data-string]").forEach((button,i)=>{
    button.addEventListener("click",()=>void sound.begin(i),{signal});
  });
  const controls=(target:EventTarget|null)=>target instanceof Element && !!target.closest("header,nav,.credit,.edge,a,button,dialog");
  document.documentElement.addEventListener("pointerleave",e=>{
    if(e.pointerType==="mouse")imprint.release();
  },passive);
  root.addEventListener("pointercancel",imprint.release,passive);
  window.addEventListener("pointermove",e=>{
    if(!enabled || forced.matches || e.pointerType!=="mouse") return;
    if(position>=5.99 || covered) return;
    if(position<.26) {
      if(controls(e.target))imprint.release();
      else if(position<.003) imprint.follow(e.clientX,e.clientY);
      return;
    }
    look.x=e.clientX/innerWidth*2-1;
    look.y=e.clientY/innerHeight*2-1;
    request();
  },passive);

  function pause() { sound.stop();cancelAnimationFrame(raf);raf=0; }
  function dispose() {
    controller.abort();
    presented();

    cancelAnimationFrame(restoration);
    cancelAnimationFrame(raf);
    render?.dispose();
    root.classList.remove("live","staged");
  }

  window.addEventListener("afterimage:opening",()=>{
    interrupt();
    remember();
    queueMicrotask(() => {
      if (!signal.aborted && location.pathname === path && history.state?.afterimage === 0) {
        history.replaceState({...history.state, motionOff, line02: revisionDemo.previous}, "");
      }
    });
    jumping=true;
  },{signal});
  window.addEventListener("popstate",event=>{
    if(location.pathname!==path) return;
    interrupt();
    const saved = event.state?.afterimage ?? chapterIndex(location.hash);
    if(!Number.isFinite(saved) || saved<0 || saved>=sections.length) return;
    // A native fragment entry can have no state. Keep this document's router metadata on Back.
    history.replaceState({...(history.state ?? entryState), afterimage:saved, motionOff, line02:revisionDemo.previous}, "");
    if (!render && enabled && saved>0) warmUp();
    restoration=requestAnimationFrame(()=>{
      restoration=0;
      seek(saved);
      const target = saved<.5 ? document.getElementById("main") : sections[Math.round(saved)];
      target?.focus({preventScroll:true});
    });
  },{signal});
  window.addEventListener("scroll",request,passive);
  window.addEventListener("resize",measure,{signal});
  get(".start").addEventListener("pointerenter",warmUp,passive);
  get(".start").addEventListener("focus",warmUp,passive);
  window.addEventListener("wheel",warmUp,passive);
  window.addEventListener("touchmove",warmUp,passive);
  root.addEventListener("pointerdown",e=>{
    if (!controls(e.target) && enabled && !forced.matches && position<.003) {
      if (e.pointerType==="touch") imprint.tap(e.clientX,e.clientY);
      else if (e.pointerType==="mouse" && e.button===0) imprint.tap(e.clientX,e.clientY);
    }
  },passive);
  window.addEventListener("wheel",interrupt,passive);
  window.addEventListener("pointerdown",interrupt,passive);
  window.addEventListener("touchstart",interrupt,passive);
  window.addEventListener("scrollend",()=>{jumping=false;remember()},{signal});
  window.addEventListener("pagehide",e=>{
    remember();
    if(e.persisted) { pause(); return; }
    const canvas = world.querySelector("canvas");
    if (canvas && render && enabled && !forced.matches && progress() > .083 && location.pathname === path) {
      // WebGL discards the drawing buffer after compositing.
      frame(performance.now());
      if (render && position > .083) keepFrame(canvas, progress(), revisionDemo.previous, caption.getBoundingClientRect().height);
    }
    dispose();
  },{signal});
  window.addEventListener("pageshow",measure,{signal});
  document.addEventListener("visibilitychange",()=>{
    syncVisibility();
    if(document.hidden) pause();
    else if(!render && warm) void init();
    else request();
  },{signal});
  mode();
  syncPanels();
  void document.fonts.ready.then(measure);
  return dispose;
}
