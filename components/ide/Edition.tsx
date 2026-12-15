"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { PROJECTS } from "@/lib/projects";
import { mountFold } from "./fold";

const names = ["CREED", "RiffKernel", "PoseStrip", "Dinsos Kubu Raya", "o7ong"];
export default function Edition({ idLocale: id }: { idLocale: boolean }) {
  const [turn, setTurn] = useState(0);
  const index = ((turn % names.length) + names.length) % names.length;
  const work = PROJECTS[index];
  const canvas = useRef<HTMLCanvasElement>(null);
  const start = useRef<number | null>(null);
  const scene = useRef<ReturnType<typeof mountFold>>(undefined);
  useEffect(() => {
    scene.current = mountFold(canvas.current!);
    return () => scene.current?.dispose();
  }, []);
  useEffect(() => scene.current?.select(turn), [turn]);
  return (
    <>
      <div className="binding" aria-hidden="true">
        <canvas
          ref={canvas}
          onPointerDown={(e) => {
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => (start.current = null)}
          onPointerUp={(e) => {
            const dx = e.clientX - (start.current ?? e.clientX);
            if (Math.abs(dx) > 38) setTurn((v) => v - Math.sign(dx));
            start.current = null;
          }}
        />
      </div>
      <div className="caption">
        <div className="spool">
          <button
            aria-label={id ? "Proyek sebelumnya" : "Previous project"}
            onClick={() => setTurn((v) => v - 1)}
          >
            <ArrowLeft />
          </button>
          <span>0{index + 1} / 05</span>
          <button
            aria-label={id ? "Proyek berikutnya" : "Next project"}
            onClick={() => setTurn((v) => v + 1)}
          >
            <ArrowRight />
          </button>
        </div>
        <div aria-live="polite">
          <Link className="work-title" href={"/projects#" + work.slug}>
            {names[index]} <ArrowUpRight />
          </Link>
          <p>{id ? work.statusId : work.statusEn}</p>
        </div>
        <Link href="/projects" className="all-work">
          {id ? "Semua proyek" : "All projects"} <ArrowRight size={18} />
        </Link>
      </div>
    </>
  );
}
