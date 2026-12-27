"use client";

import { useEffect, useRef } from "react";
import { orbitFragment } from "./scene/planet";

export default function Relay() {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!, host=canvas.parentElement!;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    if (matchMedia("(forced-colors: active)").matches) return;
    const gl=canvas.getContext("webgl2",{alpha:false,depth:false,antialias:false});
    if (!gl) return;
    const program=gl.createProgram();
    if (!program) return;
    function compile(kind:number, source:string) {
      const shader=gl!.createShader(kind);
      if (!shader) return;
      gl!.shaderSource(shader,source);
      gl!.compileShader(shader);
      gl!.attachShader(program!,shader);
      gl!.deleteShader(shader);
    }
    compile(gl.VERTEX_SHADER, "#version 300 es\nout vec2 screen; void main(){ screen=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(screen*2.-1.,0.,1.); }");
    compile(gl.FRAGMENT_SHADER, "#version 300 es\n#define TRANSMISSION\nprecision highp float;\n"+orbitFragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {gl.deleteProgram(program);return}
    gl.useProgram(program);
    const viewport=gl.getUniformLocation(program,"viewport"), narrow=gl.getUniformLocation(program,"narrow"),state=gl.getUniformLocation(program,"signalState");
    gl.uniform1f(gl.getUniformLocation(program,"arrival"),1);
    const events=new AbortController(), {signal}=events;
    let frame=0, visible=false,x=0,y=0,dx=0,dy=0,sent=performance.now(), last=sent;
    function request(){
      if (visible && !document.hidden && !frame && !gl!.isContextLost()) frame=requestAnimationFrame(draw);
    }
    function draw(t:number){
      frame=0;
      if(!visible) return;
      const factor=1-Math.exp(-Math.min(65,t-last)/115);
      last=t;
      x+=(dx-x)*factor;
      y+=(dy-y)*factor;
      const phase=reduced.matches ? 1 : Math.min(1,Math.max(0,(t-sent)/1350));
      gl!.uniform3f(state,reduced.matches?0:x,reduced.matches?0:y,phase);
      gl!.drawArrays(gl!.TRIANGLES,0,3);
      if(!canvas.style.opacity)canvas.style.opacity="1";
      if(!reduced.matches && (phase<1 || Math.abs(dx-x)+Math.abs(dy-y)>.002)) request();
    }
    const size=new ResizeObserver(()=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w || !h)return;
      const ratio=Math.min(devicePixelRatio,1.75,Math.sqrt(2500000/(w*h)));
      canvas.width=w*ratio;
      canvas.height=h*ratio;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(viewport,canvas.width,canvas.height);
      gl.uniform1f(narrow,matchMedia("(max-width:800px) and (orientation:portrait)").matches?1:0);
      request();
    });
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()});
    size.observe(canvas);
    view.observe(canvas);
    function transmit(){if(!reduced.matches){sent=performance.now();request()}}
    host.addEventListener("pointermove",e=>{
      if(reduced.matches || e.pointerType==="touch")return;
      dx=e.clientX/innerWidth*2-1;
      dy=e.clientY/innerHeight*2-1;
      request();
    },{signal});
    host.addEventListener("focusin",transmit,{signal});
    host.addEventListener("click",transmit,{signal});
    canvas.addEventListener("webglcontextlost",()=>{canvas.style.opacity="0"},{signal});
    reduced.addEventListener("change",request,{signal});
    document.addEventListener("visibilitychange",request,{signal});
    return ()=>{
      cancelAnimationFrame(frame);
      events.abort();
      size.disconnect();
      view.disconnect();
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  },[]);
  return <canvas ref={ref} aria-hidden="true"/>;
}
