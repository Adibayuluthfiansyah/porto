"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import type { HomeProjectItem } from "@/components/ide/HomeProjectsPane";

interface CylinderCarouselProps {
  projects: HomeProjectItem[];
  heading: string;
  viewAllLabel: string;
  openDetailsLabel: string;
  isId: boolean;
}

const cylinderMedia = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const dragThreshold = 8;
const degreesPerSecond = 12;

function subscribeToCylinderMedia(onChange: () => void) {
  const media = window.matchMedia(cylinderMedia);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function CylinderCarousel({
  projects,
  heading,
  viewAllLabel,
  openDetailsLabel,
  isId,
}: CylinderCarouselProps) {
  const projectCount = projects.length;
  const stepDeg = 360 / Math.max(1, projectCount);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcedIndex, setAnnouncedIndex] = useState<number | null>(null);
  const [listSelected, setListSelected] = useState(false);
  const [paused, setPaused] = useState(false);
  const cylinderAvailable = useSyncExternalStore(
    subscribeToCylinderMedia,
    () => window.matchMedia(cylinderMedia).matches,
    () => false,
  );
  const listMode = !cylinderAvailable || listSelected || projectCount < 2;

  const ringRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const angleRef = useRef(0);
  const activeIndexRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const wakeRef = useRef(() => {});
  const pointerRef = useRef<{ id: number; start: number; last: number; dragged: boolean } | null>(null);
  const dragChangedRef = useRef(false);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (listMode) return;
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring) return;

    let frame = 0;
    let previousTime: number | null = null;
    let inView = false;
    const canRotate = () => !pausedRef.current && !hoveredRef.current && !focusedRef.current && !pointerRef.current;

    const renderAngle = () => {
      ring.style.setProperty("--cylinder-angle", `${angleRef.current}deg`);
      const index = ((-Math.round(angleRef.current / stepDeg) % projectCount) + projectCount) % projectCount;
      if (index !== activeIndexRef.current) {
        activeIndexRef.current = index;
        setActiveIndex(index);
      }
    };

    const wake = () => {
      const needsFrame = canRotate() || (!pointerRef.current && targetRef.current !== null) || dragChangedRef.current;
      if (inView && !document.hidden && needsFrame) {
        if (!frame) frame = requestAnimationFrame(tick);
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = null;
    };

    function tick(time: number) {
      frame = 0;
      const elapsed = previousTime === null ? 16 : Math.min(32, time - previousTime);
      previousTime = time;
      const target = targetRef.current;
      let settled = false;
      if (!pointerRef.current && target !== null) {
        const difference = target - angleRef.current;
        if (Math.abs(difference) < 0.2) {
          angleRef.current = target;
          targetRef.current = null;
          settled = true;
        } else {
          angleRef.current += difference * (1 - Math.exp(-elapsed / 70));
        }
      } else if (canRotate()) {
        angleRef.current -= (degreesPerSecond * elapsed) / 1000;
      }
      renderAngle();
      dragChangedRef.current = false;
      if (settled) setAnnouncedIndex(activeIndexRef.current);
      wake();
    }

    wakeRef.current = wake;
    renderAngle();
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      wake();
    });
    observer.observe(stage);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", wake);
      wakeRef.current = () => {};
      hoveredRef.current = false;
      focusedRef.current = false;
      pointerRef.current = null;
      dragChangedRef.current = false;
    };
  }, [listMode, projectCount, stepDeg]);

  const active = projects[activeIndex] ?? projects[0];
  if (!active) return null;

  const rotateBy = (deltaSteps: number) => {
    const base = targetRef.current ?? Math.round(angleRef.current / stepDeg) * stepDeg;
    targetRef.current = base + deltaSteps * stepDeg;
    wakeRef.current();
  };

  const focusSlide = (index: number) => {
    const slideAngle = -index * stepDeg;
    const revolutions = Math.round((angleRef.current - slideAngle) / 360);
    targetRef.current = slideAngle + revolutions * 360;
    wakeRef.current();
  };

  const finishPointer = (pointerId: number) => {
    const pointer = pointerRef.current;
    if (pointer?.id !== pointerId) return;
    pointerRef.current = null;
    if (pointer.dragged) {
      suppressClickRef.current = true;
      targetRef.current = Math.round(angleRef.current / stepDeg) * stepDeg;
    }
    wakeRef.current();
  };

  return (
    <section
      id="projects"
      aria-labelledby="selected-work-heading"
      className="relative w-full scroll-mt-24 overflow-hidden bg-ink py-10 text-white-wash sm:py-14"
    >
      <div className="site-container">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-5">
          <div>
            <p aria-hidden="true" className="mb-2 font-mono text-xs font-semibold text-pink-dark">$ ls ~/projects</p>
            <h2
              id="selected-work-heading"
              className="section-heading"
            >
              {heading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            {cylinderAvailable && projectCount > 1 && (
              <div className="flex border border-dark-border" role="group" aria-label={isId ? "Tampilan proyek" : "Project view"}>
                <button
                  type="button"
                  onClick={() => setListSelected(false)}
                  aria-pressed={!listMode}
                  className={`min-h-11 cursor-pointer border-b px-4 transition-colors ${
                    !listMode
                      ? "border-pink bg-ink-panel font-bold text-white-wash"
                      : "border-transparent text-muted-olive hover:text-white-wash"
                  }`}
                >
                  {isId ? "Silinder 3D" : "3D Cylinder"}
                </button>
                <button
                  type="button"
                  onClick={() => setListSelected(true)}
                  aria-pressed={listMode}
                  className={`min-h-11 cursor-pointer border-b px-4 transition-colors ${
                    listMode
                      ? "border-pink bg-ink-panel font-bold text-white-wash"
                      : "border-transparent text-muted-olive hover:text-white-wash"
                  }`}
                >
                  {isId ? "Daftar" : "List View"}
                </button>
              </div>
            )}
            {!listMode && (
              <button
                type="button"
                onClick={() => {
                  pausedRef.current = !pausedRef.current;
                  setPaused(pausedRef.current);
                  wakeRef.current();
                }}
                className="min-h-11 cursor-pointer border border-dark-border px-3 text-white-wash transition-colors hover:border-pink"
              >
                {paused ? (isId ? "Lanjutkan putaran" : "Resume rotation") : (isId ? "Jeda putaran" : "Pause rotation")}
              </button>
            )}

            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center border-b-2 border-pink px-1 font-semibold text-white-wash transition-colors hover:text-pink-dark"
            >
              {viewAllLabel}
            </Link>
          </div>
        </div>

        {!listMode && (
          <div
            className="border border-dark-border"
            onPointerEnter={() => {
              hoveredRef.current = true;
              wakeRef.current();
            }}
            onPointerLeave={() => {
              hoveredRef.current = false;
              wakeRef.current();
            }}
            onFocus={() => {
              focusedRef.current = true;
              wakeRef.current();
            }}
            onBlur={(event) => {
              if (event.currentTarget.contains(event.relatedTarget)) return;
              focusedRef.current = false;
              wakeRef.current();
            }}
            onKeyDown={(event) => {
              if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
              if (event.key === "ArrowRight" || event.key === "j") {
                event.preventDefault();
                rotateBy(-1);
              } else if (event.key === "ArrowLeft" || event.key === "k") {
                event.preventDefault();
                rotateBy(1);
              }
            }}
          >
            <div
              ref={stageRef}
              onPointerDown={(event) => {
                if (event.button !== 0 || !event.isPrimary) return;
                pointerRef.current = { id: event.pointerId, start: event.clientX, last: event.clientX, dragged: false };
                suppressClickRef.current = false;
                targetRef.current = null;
                wakeRef.current();
              }}
              onPointerMove={(event) => {
                const pointer = pointerRef.current;
                if (pointer?.id !== event.pointerId) return;
                if (!pointer.dragged) {
                  if (Math.abs(event.clientX - pointer.start) < dragThreshold) return;
                  pointer.dragged = true;
                  event.currentTarget.setPointerCapture(event.pointerId);
                }
                angleRef.current += (event.clientX - pointer.last) * 0.62;
                pointer.last = event.clientX;
                dragChangedRef.current = true;
                wakeRef.current();
              }}
              onPointerUp={(event) => finishPointer(event.pointerId)}
              onPointerCancel={(event) => finishPointer(event.pointerId)}
              onLostPointerCapture={(event) => finishPointer(event.pointerId)}
              onPointerLeave={(event) => {
                if (!pointerRef.current?.dragged) finishPointer(event.pointerId);
              }}
              className="relative flex h-[clamp(20rem,28vw,24rem)] cursor-grab touch-pan-y items-center justify-center overflow-hidden bg-ink select-none active:cursor-grabbing"
              style={{ perspective: "1700px" }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-dark-border/60"
              />

              <div
                ref={ringRef}
                className="relative h-[clamp(14rem,20vw,18rem)] w-[clamp(25rem,35.56vw,32rem)] [--orbit:clamp(15rem,34vw,30rem)]"
                style={{
                  transformStyle: "preserve-3d",
                  transform: "translateY(calc(var(--orbit) * -0.16)) translateZ(calc(-1 * var(--orbit) - 65px)) rotateX(-11deg) rotateZ(-4deg) rotateY(var(--cylinder-angle, 0deg))",
                }}
              >
                {projects.map((project, idx) => {
                  const isActive = idx === activeIndex;
                  const numStr = String(idx + 1).padStart(2, "0");
                  return (
                    <button
                      key={project.id}
                      type="button"
                      tabIndex={-1}
                      onClick={(event) => {
                        if (!event.detail || !suppressClickRef.current) focusSlide(idx);
                      }}
                      aria-label={`${numStr} ${project.title}`}
                      aria-pressed={isActive}
                      className="absolute inset-0 cursor-pointer"
                      style={{
                        transformStyle: "preserve-3d",
                        transform: `rotateY(${idx * stepDeg}deg) translateZ(var(--orbit))`,
                      }}
                    >
                      <span
                        className={`absolute inset-0 block overflow-hidden bg-ink-panel shadow-[0_18px_42px_rgba(0,0,0,0.55)] transition-[outline-color] duration-150 ${
                          isActive ? "outline-2 outline-pink" : "outline-1 outline-dark-border"
                        }`}
                        style={{ backfaceVisibility: "hidden" }}
                      >
                        <Image
                          src={project.image}
                          alt={project.title}
                          fill
                          sizes="(min-width: 1440px) 512px, (min-width: 1125px) 35.56vw, 400px"
                          draggable={false}
                          className="pointer-events-none object-contain object-center"
                        />
                        <span className="absolute bottom-2 left-2 bg-ink/95 px-2 py-0.5 font-mono text-[11px] font-bold text-white-wash border border-dark-border">
                          {numStr}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex flex-col justify-between border border-dark-border bg-ink-panel p-5 text-left font-mono"
                        style={{
                          transform: "rotateY(180deg)",
                          backfaceVisibility: "hidden",
                        }}
                      >
                        <span className="flex items-center justify-between text-[11px] text-muted-olive">
                          <span>~/projects/{project.slug}</span>
                          <span className="text-pink-dark">{numStr}</span>
                        </span>
                        <span className="h-px w-full bg-dark-border" />
                        <span className="text-[11px] text-muted-olive">{project.type}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid items-start gap-x-6 gap-y-3 border-t border-dark-border bg-ink-panel px-4 py-3 md:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
              <div className="min-w-0">
                <p aria-hidden="true" className="mb-1 font-mono text-xs tabular-nums text-pink-dark">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(projectCount).padStart(2, "0")}
                </p>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white-wash sm:text-3xl">
                  {active.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-muted-olive">{active.type}</p>
              </div>

              <div>
                <p className="text-base leading-relaxed text-reading">
                  {active.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {active.techStack.slice(0, 4).map((tech) => (
                    <span key={tech} className="bg-olive px-2.5 py-0.5 text-white-wash">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 font-mono text-xs md:col-start-2 md:row-span-2 md:row-start-1 xl:col-start-auto xl:row-auto">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => rotateBy(1)}
                    aria-label={isId ? "Proyek sebelumnya" : "Previous project"}
                    aria-keyshortcuts="ArrowLeft k"
                    className="min-h-11 min-w-11 cursor-pointer border border-dark-border px-3 text-white-wash transition-colors hover:border-pink"
                  >
                    ← k
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateBy(-1)}
                    aria-label={isId ? "Proyek berikutnya" : "Next project"}
                    aria-keyshortcuts="ArrowRight j"
                    className="min-h-11 min-w-11 cursor-pointer border border-dark-border px-3 text-white-wash transition-colors hover:border-pink"
                  >
                    j →
                  </button>
                </div>
                <div className="flex gap-2.5">
                  <Link href={`/projects#${active.id}`} className="terminal-action">
                    {openDetailsLabel}
                  </Link>
                  <a
                    href={active.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="terminal-link"
                  >
                    {active.externalLabel}
                  </a>
                </div>
              </div>
            </div>
            <p role="status" className="sr-only">
              {announcedIndex !== null && projects[announcedIndex]?.title}
            </p>
          </div>
        )}

        {listMode && (
          <ul className="divide-y divide-dark-border" aria-label={heading}>
            {projects.map((project) => (
              <li
                key={project.id}
                className="grid items-center gap-5 py-6 md:grid-cols-[minmax(10rem,15rem)_minmax(0,1fr)] lg:grid-cols-[minmax(12rem,17rem)_minmax(0,1fr)_auto]"
              >
                <div className="terminal-preview relative aspect-video w-full overflow-hidden border border-dark-border bg-ink-panel">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(min-width: 1024px) 272px, (min-width: 768px) 240px, 94vw"
                    className="object-contain object-center"
                  />
                </div>
                <div className="max-md:-order-1">
                  <h3 className="font-display text-xl font-semibold text-white-wash sm:text-2xl">
                    {project.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-muted-olive">{project.type}</p>
                  <p className="mt-2 max-w-[58ch] text-base leading-relaxed text-reading">
                    {project.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 font-mono text-xs md:col-start-2 lg:col-start-auto">
                  <Link href={`/projects#${project.id}`} className="terminal-action">
                    {openDetailsLabel}
                  </Link>
                  <a
                    href={project.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="terminal-link"
                  >
                    {project.externalLabel}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
