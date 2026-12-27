"use client";

import { useEffect, useRef, useState } from "react";
import { trackSections } from "./sections";

export default function Reading({id}:{id:boolean}){
  const rail=useRef<HTMLElement>(null);
  const [items,setItems]=useState<{id:string;label:string}[]>([]);
  const [current,setCurrent]=useState("");
  useEffect(()=>{
    const root=rail.current!.closest("article")!;
    const progress=rail.current!.querySelector("progress")!;
    const sections=Array.from(root.querySelectorAll<HTMLElement>(".note-body :is(h2,h3)"));
    const headings=sections.map((el,i)=>{
      el.id ||= "heading-"+(i+1);
      return {id:el.id,label:el.textContent??""};
    });
    const first=requestAnimationFrame(()=>{
      setItems(headings);
      if(headings.some(h=>"#"+h.id===location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
    const stop=trackSections(root, sections, setCurrent, progress);
    return ()=>{cancelAnimationFrame(first);stop()};
  },[]);
  return <aside ref={rail}>
    <progress max="1" value="0" aria-label={id?"Progres membaca":"Reading progress"}/>
    {items.length>0 && <nav aria-label={id?"Daftar isi":"Contents"}>
      <h2 className="slug">{id?"Daftar isi":"Contents"}</h2>
      {items.map(item=><a key={item.id} href={"#"+item.id} aria-current={current===item.id?"location":undefined}>{item.label}</a>)}
    </nav>}
  </aside>
}
