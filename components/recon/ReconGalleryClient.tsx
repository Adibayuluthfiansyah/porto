"use client";

import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import SpatialSculptureHero from "./SpatialSculptureHero";
import DepthDecompositionExp from "./DepthDecompositionExp";
import PhosphorDitherPortrait from "./PhosphorDitherPortrait";
import KineticText from "./KineticText";
import { useReconTransition } from "./TransitionProvider";

export default function ReconGalleryClient() {
  const [separation, setSeparation] = useState(0.22);
  const [replayA, setReplayA] = useState(0);
  const [pausedA, setPausedA] = useState(false);
  const [protoDemo, setProtoDemo] = useState<"none" | "b" | "c">("none");
  const { navigate } = useReconTransition();

  const triggerProto = (which: "b" | "c") => {
    setProtoDemo(which);
    window.setTimeout(() => setProtoDemo("none"), 680);
  };

  return (
    <div className="site-container py-10 sm:py-14">
      <header className="border-b border-recon-border pb-8">
        <p className="font-mono text-xs text-recon-amber">$ ls ~/recon/review-gallery</p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-[-0.035em] text-recon-fg sm:text-5xl">
          RECON Creative Review Gallery
        </h1>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-recon-body">
          Local comparison of the three 3D/2D portrait experiments, original vs. derivative depth/contour assets, and selected Flagship Spatial Monograph tokens. Not indexed for search engines.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 font-mono text-xs">
          <Link href="/" className="recon-btn-primary">Open live Flagship Home</Link>
          <Link href="/projects" className="recon-btn-ghost">Open Projects Exhibition</Link>
          <Link href="/about" className="recon-btn-ghost">Open About Dossier</Link>
        </div>
      </header>

      {/* Section 1: Live 3D & 2D Experiments */}
      <section aria-labelledby="gallery-experiments" className="border-b border-recon-border py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-recon-muted">01 / LIVE BROWSER EXPERIMENTS</p>
            <h2 id="gallery-experiments" className="mt-1 font-display text-2xl font-medium tracking-tight text-recon-fg">
              Portrait Engine Comparison (A vs. B vs. C)
            </h2>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Experiment A */}
          <article className="flex flex-col border border-recon-amber/60 bg-recon-surface">
            <div className="flex items-center justify-between border-b border-recon-border px-4 py-2.5 font-mono text-xs">
              <span className="text-recon-amber">EXP A [SELECTED FLAGSHIP]</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPausedA((p) => !p)}
                  className="cursor-pointer text-recon-body hover:text-recon-amber"
                >
                  {pausedA ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={() => { setReplayA((k) => k + 1); setPausedA(false); }}
                  className="cursor-pointer text-recon-body hover:text-recon-amber"
                >
                  Replay
                </button>
              </div>
            </div>
            <div className="relative h-80 bg-recon-bg">
              <SpatialSculptureHero paused={pausedA} replayKey={replayA} />
            </div>
            <div className="space-y-1.5 border-t border-recon-border p-4 text-sm text-recon-body">
              <h3 className="font-display text-base font-medium text-recon-fg">2.5D Sculptural Point Cloud</h3>
              <p>Direct Three.js GLSL shader driven by multi-cue depth relief + Sobel contours + amber focal-plane scanner and clamped 3D camera parallax.</p>
            </div>
          </article>

          {/* Experiment B */}
          <article className="flex flex-col border border-recon-border bg-recon-surface">
            <div className="flex items-center justify-between border-b border-recon-border px-4 py-2.5 font-mono text-xs">
              <span className="text-recon-muted">EXP B [ALTERNATIVE]</span>
              <label className="flex items-center gap-2 text-[11px] text-recon-body">
                <span>Split</span>
                <input
                  type="range"
                  min={0.04}
                  max={0.42}
                  step={0.02}
                  value={separation}
                  onChange={(e) => setSeparation(Number(e.target.value))}
                  className="w-20 accent-[#F5A623]"
                />
              </label>
            </div>
            <div className="relative h-80 bg-recon-bg">
              <DepthDecompositionExp separation={separation} />
            </div>
            <div className="space-y-1.5 border-t border-recon-border p-4 text-sm text-recon-body">
              <h3 className="font-display text-base font-medium text-recon-fg">6-Layer Depth Decomposition</h3>
              <p>Separates estimated depth into 6 discrete Z-strata planes. Interesting experimentally, but facial recognizability fractures at wider angles compared to Exp A.</p>
            </div>
          </article>

          {/* Experiment C */}
          <article className="flex flex-col border border-recon-border bg-recon-surface">
            <div className="flex items-center justify-between border-b border-recon-border px-4 py-2.5 font-mono text-xs">
              <span className="text-recon-ok">EXP C [MOBILE & FALLBACK]</span>
              <span className="text-recon-muted">2D Canvas</span>
            </div>
            <div className="relative h-80 bg-recon-bg">
              <PhosphorDitherPortrait />
            </div>
            <div className="space-y-1.5 border-t border-recon-border p-4 text-sm text-recon-body">
              <h3 className="font-display text-base font-medium text-recon-fg">Ordered Bayer-Dither Phosphor</h3>
              <p>Zero-WebGL 4x4 ordered Bayer dithering with Sobel amber contour sweep. Deployed for phones, WebGL context loss, reduced motion, and the About dossier.</p>
            </div>
          </article>
        </div>
      </section>

      {/* Section 2: Original vs. Derivative Assets */}
      <section aria-labelledby="gallery-assets" className="border-b border-recon-border py-10">
        <p className="font-mono text-xs text-recon-muted">02 / ASSET PROVENANCE (ORIGINALS PRESERVED)</p>
        <h2 id="gallery-assets" className="mt-1 font-display text-2xl font-medium tracking-tight text-recon-fg">
          Original Portrait vs. Reproducible Derivatives
        </h2>
        <p className="mt-2 max-w-[66ch] text-sm text-recon-body">
          Generated locally by <code className="font-mono text-recon-amber">scripts/generate-recon-assets.mjs</code> from untouched <code className="font-mono text-recon-fg">public/hero.webp</code>. Depth is an estimated 2.5D multi-cue relief (perimeter segmentation + anatomical dome prior + shading relief), not a 3D LiDAR scan.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { src: "/hero.webp", title: "Original Source", meta: "public/hero.webp (14 KB)" },
            { src: "/recon/hero-graded.webp", title: "Obsidian Grade", meta: "hero-graded.webp (6.1 KB)" },
            { src: "/recon/hero-depth.png", title: "2.5D Depth Map", meta: "hero-depth.png (17.7 KB)" },
            { src: "/recon/hero-edges.png", title: "Sobel Contours", meta: "hero-edges.png (54.6 KB)" },
            { src: "/recon/hero-mask.png", title: "Subject Mask", meta: "hero-mask.png (27.5 KB)" },
          ].map((item) => (
            <figure key={item.src} className="border border-recon-border bg-recon-surface p-2">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-recon-bg">
                <Image src={item.src} alt={item.title} fill sizes="220px" className="object-contain" />
              </div>
              <figcaption className="mt-2 space-y-0.5 font-mono text-[11px]">
                <p className="text-recon-fg">{item.title}</p>
                <p className="text-recon-muted">{item.meta}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Section 3: Cinematic Route-Transition Prototypes */}
      <section aria-labelledby="gallery-transitions" className="border-b border-recon-border py-10">
        <p className="font-mono text-xs text-recon-muted">03 / CINEMATIC NAVIGATION PROTOTYPES</p>
        <h2 id="gallery-transitions" className="mt-1 font-display text-2xl font-medium tracking-tight text-recon-fg">
          Route-Transition Experiments (Selected vs. Alternatives)
        </h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <article className="border border-recon-amber/70 bg-recon-surface p-5">
            <p className="font-mono text-xs text-recon-amber">CANDIDATE A+D [SELECTED GLOBAL SYSTEM]</p>
            <h3 className="mt-2 font-display text-lg font-medium text-recon-fg">
              Buffer Morph × Typographic Portal
            </h3>
            <p className="mt-2 text-sm text-recon-body">
              Route-aware obsidian shutter with 2px amber leading edge and centered buffer portal. Fast 120ms pulse on keyboard 1–5, sober 160ms document settle for CV, interruptible with 950ms fail-open.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate("/projects#creed", { mode: "pointer", artifact: "CREED" })}
                className="recon-btn-primary cursor-pointer"
              >
                Test live → Projects
              </button>
              <button
                type="button"
                onClick={() => navigate("/about", { mode: "pointer" })}
                className="recon-btn-ghost cursor-pointer"
              >
                Test → About
              </button>
            </div>
          </article>

          <article className="relative overflow-hidden border border-recon-border bg-recon-surface p-5">
            <p className="font-mono text-xs text-recon-muted">CANDIDATE B [REJECTED ALTERNATIVE]</p>
            <h3 className="mt-2 font-display text-lg font-medium text-recon-fg">
              Phosphor Scanline Fragmentation
            </h3>
            <p className="mt-2 text-sm text-recon-body">
              Multi-band horizontal scanline wipe. Visually loud, but borders on retro glitch clichés and competes with editorial typography.
            </p>
            <button
              type="button"
              onClick={() => triggerProto("b")}
              className="recon-btn-ghost mt-4 cursor-pointer"
            >
              Preview Fragmentation
            </button>
            {protoDemo === "b" && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-rows-6">
                {[0, 1, 2, 3, 4, 5].map((r) => (
                  <div
                    key={r}
                    className="border-b border-recon-amber/60 bg-recon-bg/95 transition-transform duration-300"
                    style={{ transform: r % 2 ? "translateX(6%)" : "translateX(-6%)" }}
                  />
                ))}
              </div>
            )}
          </article>

          <article className="relative overflow-hidden border border-recon-border bg-recon-surface p-5">
            <p className="font-mono text-xs text-recon-muted">CANDIDATE C [REJECTED ALTERNATIVE]</p>
            <h3 className="mt-2 font-display text-lg font-medium text-recon-fg">
              Spatial 3D Plane Fold
            </h3>
            <p className="mt-2 text-sm text-recon-body">
              Perspective fold across the entire page. Feels impressive once, but creates motion fatigue on repeated portfolio browsing.
            </p>
            <button
              type="button"
              onClick={() => triggerProto("c")}
              className="recon-btn-ghost mt-4 cursor-pointer"
            >
              Preview 3D Fold
            </button>
            {protoDemo === "c" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-recon-bg/95 font-mono text-xs text-recon-amber"
                style={{ transform: "perspective(800px) rotateX(18deg)" }}
              >
                [SPATIAL FOLD PREVIEW]
              </div>
            )}
          </article>
        </div>
      </section>

      {/* Section 4: Typography Specimen Comparison (3 Systems) */}
      <section aria-labelledby="gallery-type" className="border-b border-recon-border py-10">
        <p className="font-mono text-xs text-recon-muted">04 / TYPOGRAPHY ART DIRECTION OVERHAUL (3 SYSTEMS)</p>
        <h2 id="gallery-type" className="mt-1 font-display text-2xl font-medium tracking-tight text-recon-fg">
          Unified Modernist vs. Syne Avant-Garde vs. Rejected Condensed
        </h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <article className="border border-recon-amber/70 bg-recon-surface p-6">
            <p className="font-mono text-[11px] text-recon-amber">SYSTEM A [SELECTED] · UNIFIED HOST GROTESK + JETBRAINS MONO</p>
            <div className="mt-4 space-y-1">
              <p className="font-display text-3xl font-normal leading-none tracking-[-0.035em] text-recon-body">
                Adibayu
              </p>
              <p className="font-display text-3xl font-semibold leading-none tracking-[-0.048em] text-recon-fg">
                Luthfiansyah
              </p>
              <div className="pt-1 font-display text-3xl font-normal leading-none tracking-[-0.04em] text-recon-fg">
                <KineticText text="Setyawan" />
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-recon-body">
              One cohesive personal identity via optical weight contrast (400 / 600 / 400) + character-level pointer repulsion on Setyawan. Hover Setyawan above to test live physics.
            </p>
          </article>

          <article className="border border-recon-border bg-recon-surface p-6">
            <p className="font-mono text-[11px] text-recon-muted">SYSTEM B [EXPERIMENTAL] · SYNE DISPLAY + HOST GROTESK</p>
            <div className="mt-4 space-y-1">
              <p className="font-syne text-2xl font-bold leading-tight tracking-tight text-recon-fg">
                Adibayu Luthfiansyah
              </p>
              <p className="font-syne text-2xl font-bold leading-tight tracking-tight text-recon-muted">
                Setyawan
              </p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-recon-body">
              Distinctive wide avant-garde geometry, but wraps awkwardly on narrow Indonesian strings and feels more art-gallery than security-systems monograph.
            </p>
          </article>

          <article className="border border-recon-border bg-recon-surface p-6">
            <p className="font-mono text-[11px] text-recon-muted">SYSTEM C [REJECTED] · SPLIT HOST GROTESK + BARLOW CONDENSED</p>
            <div className="mt-4 space-y-1">
              <p className="font-display text-3xl font-medium leading-none tracking-[-0.04em] text-recon-fg">
                Adibayu Luthfiansyah
              </p>
              <p className="font-condensed text-4xl font-extrabold leading-none tracking-[-0.02em] uppercase text-recon-body">
                SETYAWAN
              </p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-recon-body">
              Critiqued and rejected for the hero name: mixing rounded neo-grotesk with heavy condensed all-caps split one name into two competing brands. Barlow Condensed retained strictly for oversized structural numerals (01/02/03).
            </p>
          </article>
        </div>
      </section>

      {/* Section 5: Verified Award Benchmarks */}
      <section aria-labelledby="gallery-benchmarks" className="border-b border-recon-border py-10">
        <p className="font-mono text-xs text-recon-muted">05 / VERIFIED AWARD BENCHMARKS</p>
        <h2 id="gallery-benchmarks" className="mt-1 font-display text-2xl font-medium tracking-tight text-recon-fg">
          CSSDA &amp; Codrops Principles Applied
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
          {[
            { name: "Exat Typeface", award: "CSSDA Best UI 2025 (8.83)", take: "Unified sculptural typography + interactive character physics." },
            { name: "Bruno Simon", award: "CSSDA Best Portfolio 2025 (8.84)", take: "One signature spatial concept unifying the entire portfolio." },
            { name: "Merouane Bali", award: "CSSDA Best Innovation 2025 (8.82)", take: "Personal technical originality over SaaS conventions." },
            { name: "Lusion v3", award: "CSSDA WOTY 2023", take: "Continuous spatial environment between WebGL & transitions." },
          ].map((b) => (
            <div key={b.name} className="border border-recon-border bg-recon-surface p-4 space-y-1.5">
              <p className="text-recon-fg font-semibold">{b.name}</p>
              <p className="text-recon-amber text-[11px]">{b.award}</p>
              <p className="font-sans text-xs text-recon-body">{b.take}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Palette Swatches */}
      <section aria-labelledby="gallery-tokens" className="py-10">
        <p className="font-mono text-xs text-recon-muted">06 / COOL OBSIDIAN + PHOSPHOR AMBER</p>
        <h2 id="gallery-tokens" className="mt-1 font-display text-2xl font-medium tracking-tight text-recon-fg">
          Verified Design System Tokens
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[
            { name: "Obsidian Ground", hex: "#090B0E", bg: "bg-[#090B0E]" },
            { name: "Slate Surface", hex: "#111419", bg: "bg-[#111419]" },
            { name: "Hairline Border", hex: "#232832", bg: "bg-[#232832]" },
            { name: "Action Amber", hex: "#F5A623", bg: "bg-[#F5A623]" },
            { name: "Semantic Green", hex: "#5CE08A", bg: "bg-[#5CE08A]" },
            { name: "Semantic Red", hex: "#F25C54", bg: "bg-[#F25C54]" },
          ].map((sw) => (
            <div key={sw.hex} className="border border-recon-border bg-recon-surface p-2.5 font-mono text-xs">
              <div className={`h-12 w-full border border-recon-border ${sw.bg}`} />
              <p className="mt-2 text-recon-fg">{sw.name}</p>
              <p className="text-recon-muted">{sw.hex}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
