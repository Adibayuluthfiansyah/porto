"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { audio } from "./audio";
import { demo } from "./demo";
import { monitorPoster, revisionDemo } from "./revision";

type Controls = typeof import("@/messages/en.json").afterimage.controls;
type Scene = Awaited<ReturnType<typeof import("./scene/stage").stage>>;

function mount(root: HTMLElement, labels: Controls, initial: number, ready: (ok:boolean)=>void) {
  const owner = new AbortController();
  const { signal } = owner;
  const target = root.querySelector<HTMLElement>(".object-stage")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let scene: Scene | undefined;
  let loading = false, visible = false, failed = false, resized = false;
  let selected = initial, pending = false;
  let frame = 0, start = 0, duration = 0, phase = initial, from = phase, end = phase;
  let zoom = 0, focus = 0;
  const look = { x:0, y:0 };
  const values = [Number(revisionDemo.previous),0,0,0], goals = values.slice();
  const sound = audio(root, request, signal, labels);
  function request() {
    if (!signal.aborted && !pending && !frame && visible && scene && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function release() {
    pending = false;
    delete root.dataset.travel;
    cancelAnimationFrame(frame);
    frame = 0;
    scene?.dispose();
    scene = undefined;
  }
  function fallback() {
    delete target.dataset.live;
    failed = true;
    release();
    if (!signal.aborted) ready(false);
  }
  let previous = 0;
  let wake = 0;
  let requested = false;
  function wakeStage() {
    requested = true;
    clearTimeout(wake);
    void load();
  }
  function draw(now:number) {
    frame = 0;
    if (pending || !visible || !scene || document.hidden) return;
    if(duration && previous>=start && now-previous>64) start+=now-previous-64;
    const progress = duration ? Math.min(1, Math.max(0,(now-start)/duration)) : 1;
    const path = progress**2 * (3 - 2*progress);
    const bridge = Math.min(from,end)===1 && Math.max(from,end)===2;
    const travel = bridge ? path+Math.sin(path*2*Math.PI)*.075 : path;
    phase = from + (end-from) * travel;
    const step = Math.min(50,now-previous);
    previous = now;
    zoom += Math.sign(focus-zoom)*Math.min(step/480,Math.abs(focus-zoom));
    goals.forEach((goal,i)=>values[i]+=Math.sign(goal-values[i])*Math.min(step/[440,1150,360,810][i],Math.abs(goal-values[i])));
    try {
      if (resized) {
        scene.resize();
        resized=false;
      }
      scene.draw(phase,now/1000,values[0],sound.notes,sound.clock(),sound.drive,look,values.slice(1),zoom*zoom*(3-2*zoom));
    } catch { fallback(); return; }
    if (progress >= .45 && root.dataset.travel) delete root.dataset.travel;
    if (!target.dataset.live) {
      target.dataset.live = "true";
      ready(true);
    }
    if (zoom!==focus || progress<1 || sound.active || values.some((v,i)=>v!==goals[i])) request();
  }
  const pause = () => new Promise<void>((resolve,reject)=>setTimeout(()=>{
    if (signal.aborted || reduced.matches) reject(); else resolve();
  },0));
  async function travel(index:number, instant=false) {
    const active=scene;
    if (!active) return;
    if (!instant) root.dataset.travel="true";
    pending=true;
    try {
      await active.prepare(index);
      if (active!==scene || selected!==index) return;
      from=phase;
      end=index;
      start=performance.now();
      duration=instant ? 0 : Math.min(1260,725+Math.abs(end-from)*170);
      target.getAnimations().forEach(animation=>animation.cancel());
      if(!instant && Math.abs(end-from)>1.2) {
        target.animate([
          {clipPath:"inset(0)"}, {clipPath:"inset(46% 0 46% 0)",offset:.34},
          {clipPath:"inset(46% 0 46% 0)",offset:.61}, {clipPath:"inset(0)"},
        ],{duration,easing:"ease-in-out"});
      }
      pending=false;
      request();
    } catch {
      if (active===scene && selected===index) fallback();
    }
  }
  async function load() {
    if (failed || loading || scene || !visible || signal.aborted || document.hidden || reduced.matches) return;
    loading = true;
    try {
      const portrait = new window.Image(), guitar = new window.Image();
      portrait.src = "/hero.webp";
      const [module] = await Promise.all([import("./scene/stage"), portrait.decode(), document.fonts.ready]);
      await pause();
      const css = getComputedStyle(root);
      const fonts = {bar:css.getPropertyValue("--barlow"),jet:css.getPropertyValue("--font-jetbrains-mono"),host:css.getPropertyValue("--font-host-grotesk")};
      const built = await module.stage(target,portrait,guitar,fonts,labels,fallback,pause,true);
      if (signal.aborted || reduced.matches || failed) built.dispose();
      else {
        scene = built;
        void travel(selected,true);
      }
    } catch { if (!signal.aborted && !reduced.matches) fallback(); }
    finally { loading=false; }
  }
  function refresh() {
    if (document.hidden || !visible) {
      if (sound.active) sound.stop();
      return;
    }
    if(requested) void load();
    else if(!wake) wake=window.setTimeout(wakeStage, matchMedia("(pointer:coarse)").matches ? 900 : 180);
    request();
  }
  reduced.addEventListener("change",()=>{
    if (reduced.matches) {
      target.getAnimations().forEach(animation=>animation.cancel());
      release();
      delete target.dataset.live;
      ready(false);
    } else refresh();
  },{signal});
  root.addEventListener("pointerdown",wakeStage,{signal,once:true});
  const view = new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; refresh(); });
  view.observe(root);
  const resize = new ResizeObserver(()=>{ resized=true; request(); });
  resize.observe(target);
  document.addEventListener("visibilitychange",refresh,{signal});
  target.addEventListener("pointermove",e=>{
    if (!scene || e.pointerType==="touch") return;
    look.x=e.offsetX/target.clientWidth*2-1;
    look.y=e.offsetY/target.clientHeight*2-1;
    request();
  },{signal});
  target.addEventListener("click",e=>{
    if (!scene) return;
    if (selected!==2) {
      root.querySelector<HTMLButtonElement>(".bench > button")?.click();
      return;
    }
    const n=scene.pluck(e.offsetX,e.offsetY);
    if(n!==undefined) void sound.begin(n);
  },{signal});
  return {
    select(index:number) {
      if (selected===index) return;
      selected=index;
      wakeStage();
      sound.stop();
      void travel(index);
    },
    inspect(on:boolean){focus=Number(on); if(on) wakeStage(); request()},
    act(i:number,on:boolean){wakeStage();goals[i]=Number(on);request()},
    play(i:number){void sound.begin(i)},
    dispose(){clearTimeout(wake);owner.abort();view.disconnect();resize.disconnect();release()}
  };
}

export default function Showroom({ index, labels, src, alt, isId, inspect, children }:{
  inspect:boolean; children:React.ReactNode; index:number; labels:Controls; src:string; alt:string; isId:boolean
}) {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof mount> | null>(null);
  const first = useRef(index);
  const [live,setLive] = useState(false);
  const [states,setStates] = useState(()=>[revisionDemo.previous,false,false,false]);
  useEffect(()=>{
    const controller=mount(root.current!,labels,first.current+1,setLive);
    engine.current=controller;
    return ()=>{controller.dispose();engine.current=null};
  },[labels]);
  useEffect(()=>{engine.current?.select(index+1)},[index]);
  useEffect(()=>{engine.current?.inspect(inspect)},[inspect]);
  const actions=[
    [labels.open,labels.close,labels.empty,"02  "+demo[1]],
    [labels.print,labels.undoPrint,labels.photo,labels.printed],
    [labels.file,labels.undoFile,labels.inbox,labels.saved],
    [labels.printInvoice,labels.retractInvoice,labels.preview,labels.receipt]
  ];
  const id=index>1?index-1:0;
  const action=actions[id];
  const changed=states[id];
  function toggle() {
    if (index===0) revisionDemo.previous=!changed;
    engine.current?.act(id,!changed);
    setStates(states.map((state,i)=>i===id ? !state : state));
  }
  return <div className="showroom" ref={root} data-live={live} data-strings={index===1}>
    {children}
    <div className="object-stage" aria-hidden="true" />
    {!live && (index===0 ?
      <Image src={monitorPoster(isId)} decoding="sync"
        alt={isId?"Riwayat revisi di monitor CREED":"Revision history on the CREED monitor"}
        width={804} height={563} unoptimized fetchPriority="high" loading="eager" className="object-still crt" /> :
      <Image key={src} src={src} alt={alt} width={1080} height={640} unoptimized loading="eager" className="object-still" />)}
    {!live && changed && index===0 && <pre className="revision-still">{demo.map((line,n)=>"0"+(n+1)+"  "+line).join("\n")}</pre>}
    <div className="bench">
      {index!==1 && <>
        <button aria-pressed={changed} onClick={toggle}>{action[+changed]}</button>
        <output>{action[2+Number(changed)]}</output>
      </>}
      <div hidden={index!==1}>
        <div id="instrument" hidden>
          <button id="play">{labels.play}</button>
          <button id="drive" aria-pressed="false">{labels.driveOff}</button>
          <div className="frets">{["E4","B3","G3","D3","A2","E2"].map((note,i)=><button key={note} onClick={()=>engine.current?.play(i)}>{note}</button>)}</div>
          <small id="audioState" role="status">{isId?"Simulasi senar":"Synthesized strings"}</small>
        </div>
      </div>
    </div>
  </div>
}
