"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Link } from "@/i18n/routing";
import PhosphorDitherPortrait from "./PhosphorDitherPortrait";
import HeroKineticName from "./HeroKineticName";
import type { SculptureMode } from "./SpatialSculptureHero";

const SpatialSculptureHero = dynamic(() => import("./SpatialSculptureHero"), {
  ssr: false,
});

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function subscribeDesktop(cb: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

interface ReconHeroProps {
  firstName: string;
  middleName: string;
  lastName: string;
  isId: boolean;
}

export default function ReconHero({
  firstName,
  middleName,
  lastName,
  isId,
}: ReconHeroProps) {
  const [paused, setPaused] = useState(false);
  const [sculptureMode, setSculptureMode] = useState<SculptureMode>("sculpt");
  const [replayKey, setReplayKey] = useState(0);

  const depthSpanRef = useRef<HTMLSpanElement | null>(null);
  const leftTypeRef = useRef<HTMLHeadingElement | null>(null);
  const rightTypeRef = useRef<HTMLDivElement | null>(null);

  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia("(min-width: 768px)").matches,
    () => false,
  );

  // Subtle GPU-only foreground parallax on display typography (sleeps when settled)
  useEffect(() => {
    if (reduced || !isDesktop) return;
    let raf = 0;
    let running = false;
    let tx = 0;
    let ty = 0;
    let sx = 0;
    let sy = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;
      const damp = 1 - Math.exp(-7 * dt);
      sx += (tx - sx) * damp;
      sy += (ty - sy) * damp;
      if (leftTypeRef.current) {
        leftTypeRef.current.style.transform = `translate3d(${(-sx * 10).toFixed(2)}px, ${(-sy * 6).toFixed(2)}px, 0)`;
      }
      if (rightTypeRef.current) {
        rightTypeRef.current.style.transform = `translate3d(${(sx * 12).toFixed(2)}px, ${(sy * 7).toFixed(2)}px, 0)`;
      }
      if (Math.abs(tx - sx) > 0.002 || Math.abs(ty - sy) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!running) {
        running = true;
        lastNow = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced, isDesktop]);

  // Direct DOM text update: zero React re-renders during 3D animation!
  const handleDepthChange = useCallback((d: string) => {
    if (depthSpanRef.current) {
      depthSpanRef.current.textContent = d;
    }
  }, []);

  const openShellDrawer = () => {
    window.dispatchEvent(new CustomEvent("recon:open-shell"));
  };

  return (
    <section
      id="whoami"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[calc(100svh-var(--tmux-topbar)-var(--tmux-statusline))] w-full flex-col justify-between overflow-hidden border-b border-recon-border bg-recon-bg"
    >
      {/* Full-bleed Centered 2.5D Spatial Portrait Stage (Desktop >= 768px) */}
      <div
        aria-hidden="false"
        className="pointer-events-none hidden md:block md:absolute md:inset-0 md:z-0"
      >
        <div className="pointer-events-auto relative mx-auto h-full w-full max-w-[54rem]">
          {isDesktop && !reduced ? (
            <SpatialSculptureHero
              paused={paused}
              mode={sculptureMode}
              replayKey={replayKey}
              reducedMotion={reduced}
              onScanDepthChange={handleDepthChange}
              label={
                isId
                  ? "Potret spasial 2.5D interaktif Adibayu Luthfiansyah Setyawan"
                  : "Interactive 2.5D spatial portrait of Adibayu Luthfiansyah Setyawan"
              }
            />
          ) : (
            <PhosphorDitherPortrait
              paused={paused}
              reducedMotion={reduced}
              label={
                isId
                  ? "Potret phosphor dither Adibayu Luthfiansyah Setyawan"
                  : "Phosphor dither portrait of Adibayu Luthfiansyah Setyawan"
              }
            />
          )}
        </div>
        {/* Calibrated radial vignette preserves corner text contrast while letting 3D center shine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 68% at 50% 48%, transparent 45%, rgba(9, 11, 14, 0.78) 88%, #090B0E 100%)",
          }}
        />
      </div>

      {/* Foreground Architectural Frame — Corner-Anchored Spatial Monograph */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[82rem] flex-1 flex-col justify-between px-4 py-6 sm:px-8 md:py-9">
        {/* Top Row: Command kicker + Interactive 3D Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <p className="text-recon-muted">
            <span className="text-recon-amber">$</span> inspect adibayu{" "}
            <span className="hidden text-recon-muted/70 sm:inline">/ pontianak, id</span>
          </p>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-recon-muted sm:gap-3">
            <span className="hidden tabular-nums md:inline">
              3D RELIEF · <span ref={depthSpanRef} className="text-recon-amber">0.42z</span>
            </span>
            {!reduced && isDesktop && (
              <div
                role="group"
                aria-label={isId ? "Mode transformasi 3D" : "3D transformation mode"}
                className="inline-flex border border-recon-border bg-recon-surface/80"
              >
                {(
                  [
                    { id: "sculpt", en: "Sculpt", idLabel: "Patung" },
                    { id: "deconstruct", en: "Strata", idLabel: "Strata" },
                    { id: "vortex", en: "Vortex", idLabel: "Vortex" },
                  ] as const
                ).map((item) => {
                  const active = sculptureMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSculptureMode(item.id)}
                      aria-pressed={active}
                      className={`min-h-8 cursor-pointer px-2.5 transition-colors ${
                        active
                          ? "bg-recon-amber font-semibold text-[#090B0E]"
                          : "text-recon-body hover:text-recon-amber"
                      }`}
                    >
                      {isId ? item.idLabel : item.en}
                    </button>
                  );
                })}
              </div>
            )}
            {!reduced && (
              <>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex min-h-8 cursor-pointer items-center px-2 text-recon-body transition-colors hover:text-recon-amber"
                >
                  {paused ? (isId ? "Lanjut" : "Resume") : (isId ? "Jeda" : "Pause")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSculptureMode("sculpt");
                    setReplayKey((k) => k + 1);
                    setPaused(false);
                  }}
                  className="hidden min-h-8 cursor-pointer items-center px-2 text-recon-body transition-colors hover:text-recon-amber md:inline-flex"
                >
                  {isId ? "Ulangi" : "Replay"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Center Band: Split Corner-Anchored Monumental Typography */}
        <div className="my-auto py-4 md:grid md:grid-cols-12 md:items-center md:gap-4 md:py-0">
          <h1
            ref={leftTypeRef}
            id="hero-heading"
            className="recon-hero-name will-change-transform md:col-span-6 lg:col-span-5"
          >
            <span className="block font-normal tracking-[-0.035em] text-recon-body">
              <HeroKineticName text={firstName} mode={sculptureMode} />
            </span>
            <span className="block font-semibold tracking-[-0.048em] text-recon-fg">
              <HeroKineticName text={middleName} mode={sculptureMode} />
            </span>
            <span className="block font-normal tracking-[-0.035em] text-recon-muted md:hidden">
              {lastName}
            </span>
          </h1>

          <div
            ref={rightTypeRef}
            aria-hidden="true"
            className="hidden text-right will-change-transform md:col-span-5 md:col-start-8 md:block"
          >
            <div className="recon-hero-name font-normal tracking-[-0.04em] text-recon-fg">
              <HeroKineticName text={lastName} mode={sculptureMode} align="right" />
            </div>
            <div className="ml-auto mt-3 h-px w-20 bg-recon-amber/80" />
            <p className="mt-3 font-mono text-xs text-recon-muted">
              {isId ? "Full-Stack · Riset Keamanan · Sistem" : "Full-Stack · Security Research · Systems"}
            </p>
          </div>
        </div>

        {/* Mobile Dedicated 4:5 Bayer-Dither Portrait (Zero WebGL on phones) */}
        <div className="pointer-events-auto relative mx-auto my-3 h-64 w-full max-w-[16rem] overflow-hidden md:hidden">
          <PhosphorDitherPortrait
            paused={paused}
            reducedMotion={reduced}
            label={
              isId
                ? "Potret phosphor dither Adibayu Luthfiansyah Setyawan"
                : "Phosphor dither portrait of Adibayu Luthfiansyah Setyawan"
            }
          />
        </div>

        {/* Bottom Row: Positioning Left + Primary/Secondary Actions Right */}
        <div className="pointer-events-auto grid gap-5 border-t border-recon-border/80 pt-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6 lg:col-span-5">
            <p className="font-mono text-xs font-medium text-recon-muted">
              Full-Stack Developer
            </p>
            <p className="mt-2 max-w-[46ch] text-base leading-relaxed text-recon-body">
              {isId
                ? "Dari Pontianak, saya membangun aplikasi web untuk instansi dan bisnis lokal, membuat developer tools, dan terbiasa mencari celah di sistem sebelum jadi masalah."
                : "I build web software for public offices and local teams from Pontianak, write small developer tools, and spend my spare hours looking for what breaks."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end lg:col-span-7">
            <Link href="/projects" className="recon-btn-primary">
              {isId ? "Lihat proyek" : "Inspect the work"}
            </Link>
            <a href="#evidence" className="recon-btn-ghost">
              {isId ? "Sertifikat BMKG" : "BMKG record"}
            </a>
            <button
              type="button"
              onClick={openShellDrawer}
              className="recon-btn-ghost hidden cursor-pointer sm:inline-flex"
            >
              <span aria-hidden="true" className="text-recon-amber">:</span>
              {isId ? "Buka shell" : "Open shell"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
