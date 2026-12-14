"use client";

import { useEffect, useRef, useState } from "react";
import { useVimKeys } from "@/components/ide/useVimKeys";
import CreedExhibit from "./CreedExhibit";
import ShaderMediaStage from "./ShaderMediaStage";

export interface ExhibitionProject {
  id: string;
  slug: string;
  title: string;
  type: string;
  description: string;
  techStack: string[];
  images: readonly string[];
  imageAlts: string[];
  url: string;
  actionLabel: string;
}

interface CertificateData {
  id: string;
  title: string;
  description: string;
  url?: string;
  image?: string;
  imageAlt?: string;
}

function RiffKernelWaveformDemo({ isId }: { isId: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<{
    ctx: AudioContext;
    osc: OscillatorNode;
    gain: GainNode;
    filter: BiquadFilterNode;
    shaper: WaveShaperNode;
    analyser: AnalyserNode;
  } | null>(null);
  const rafRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [processed, setProcessed] = useState(true);

  const makeDistortionCurve = (amount: number) => {
    const samples = 256;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  };

  const stopAudio = () => {
    cancelAnimationFrame(rafRef.current);
    if (audioRef.current) {
      try {
        audioRef.current.osc.stop();
        audioRef.current.ctx.close();
      } catch {
        // already stopped
      }
      audioRef.current = null;
    }
    setPlaying(false);
  };

  const toggleAudio = () => {
    if (playing) {
      stopAudio();
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 110;

    const shaper = ctx.createWaveShaper();
    shaper.curve = processed ? makeDistortionCurve(36) : null;
    shaper.oversample = "2x";

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = processed ? 1850 : 650;

    const gain = ctx.createGain();
    gain.gain.value = 0.08;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;

    osc.connect(shaper);
    shaper.connect(filter);
    filter.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);
    osc.start();

    audioRef.current = { ctx, osc, gain, filter, shaper, analyser };
    setPlaying(true);

    const data = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      const canvas = canvasRef.current;
      const c = canvas?.getContext("2d");
      if (!canvas || !c || !audioRef.current) return;
      rafRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(data);
      const w = canvas.width;
      const h = canvas.height;
      c.fillStyle = "#090B0E";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = processed ? "#F5A623" : "#B8BFC9";
      c.lineWidth = 1.75;
      c.beginPath();
      const slice = w / data.length;
      for (let i = 0; i < data.length; i++) {
        const y = (data[i] / 128) * (h / 2);
        if (i === 0) c.moveTo(0, y);
        else c.lineTo(i * slice, y);
      }
      c.stroke();
    };
    draw();
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.shaper.curve = processed ? makeDistortionCurve(36) : null;
      audioRef.current.filter.frequency.value = processed ? 1850 : 650;
    }
  }, [processed]);

  useEffect(() => () => stopAudio(), []);

  return (
    <div className="border-t border-recon-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="text-recon-amber">
          {isId ? "WEB AUDIO DSP · SINTESIS LOKAL" : "WEB AUDIO DSP · LOCAL SYNTH"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            className="min-h-9 cursor-pointer bg-recon-amber px-3 font-semibold text-[#090B0E]"
          >
            {playing ? (isId ? "Hentikan" : "Stop tone") : (isId ? "Putar uji DSP" : "Play DSP test")}
          </button>
          <button
            type="button"
            onClick={() => setProcessed((p) => !p)}
            aria-pressed={processed}
            className="min-h-9 cursor-pointer border border-recon-border px-3 text-recon-fg hover:border-recon-amber"
          >
            {processed ? "Overdrive + Cab" : "Dry Signal"}
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={560}
        height={64}
        aria-label={isId ? "Gelombang audio RiffKernel" : "RiffKernel audio waveform"}
        className="mt-3 h-16 w-full border-y border-recon-border bg-recon-bg"
      />
    </div>
  );
}

function PoseStripDemo({ images, alts, isId }: { images: readonly string[]; alts: string[]; isId: boolean }) {
  const [printKey, setPrintKey] = useState(0);
  return (
    <div className="space-y-3 border-t border-recon-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="text-recon-amber">
          {isId ? "SIMULASI CETAK STRIP FOTO" : "PHOTOSTRIP PRINT EMERGENCE"}
        </span>
        <button
          type="button"
          onClick={() => setPrintKey((k) => k + 1)}
          className="min-h-9 cursor-pointer border border-recon-border px-3 text-recon-fg hover:border-recon-amber hover:text-recon-amber"
        >
          {isId ? "Cetak ulang strip" : "Reprint strip"}
        </button>
      </div>
      <div key={printKey} className="recon-strip-print grid grid-cols-3 gap-2">
        {images.slice(0, 3).map((src, i) => (
          <div key={src} className="relative aspect-[4/3] overflow-hidden bg-recon-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alts[i] ?? `PoseStrip ${i + 1}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function InvoicingWorkflowDemo({ isId }: { isId: boolean }) {
  const steps = isId
    ? [
        { label: "01. Draf", detail: "INV-DEMO-0042 · Klien Fiktif · Rp 2.400.000" },
        { label: "02. Ekspor PDF", detail: "Faktur PDF dibuat dengan jadwal pengingat email" },
        { label: "03. Verifikasi Midtrans", detail: "Next.js Server Action memvalidasi status transaksi" },
        { label: "04. Lunas (Demo)", detail: "Status diperbarui di PostgreSQL melalui Prisma" },
      ]
    : [
        { label: "01. Draft", detail: "INV-DEMO-0042 · Fictional Client · IDR 2,400,000" },
        { label: "02. PDF Export", detail: "PDF invoice generated with scheduled email reminder" },
        { label: "03. Midtrans Verify", detail: "Next.js Server Action validates payment settlement" },
        { label: "04. Settled (Demo)", detail: "Status persisted in PostgreSQL via Prisma" },
      ];
  const [stepIdx, setStepIdx] = useState(0);

  return (
    <div className="space-y-3 border-t border-recon-border pt-4 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-recon-amber">
          {isId ? "ALUR INVOICING · DATA FIKTIF" : "INVOICING FLOW · FICTIONAL DEMO DATA"}
        </span>
        <span className="text-recon-muted tabular-nums">
          {stepIdx + 1}/{steps.length}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setStepIdx(idx)}
            aria-pressed={idx === stepIdx}
            className={`min-h-10 cursor-pointer border-b-2 px-2 py-2 text-left transition-colors ${
              idx === stepIdx
                ? "border-recon-amber bg-recon-surface text-recon-fg"
                : "border-recon-border text-recon-muted hover:text-recon-fg"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-recon-body">{steps[stepIdx].detail}</p>
    </div>
  );
}

export default function ProjectsExhibition({
  projects,
  certificates,
  isId,
}: {
  projects: ExhibitionProject[];
  certificates: CertificateData[];
  isId: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imgIndex, setImgIndex] = useState(0);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectProject = (idx: number, focusOption = false) => {
    const safeIdx = ((idx % projects.length) + projects.length) % projects.length;
    setActiveIndex(safeIdx);
    setImgIndex(0);
    const target = projects[safeIdx];
    if (target && typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${target.slug}`);
    }
    if (focusOption) {
      optionRefs.current[safeIdx]?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const found = projects.findIndex((p) => p.slug === hash || p.id === hash);
      if (found >= 0) {
        setActiveIndex(found);
        setImgIndex(0);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [projects]);

  useVimKeys((key) => {
    if (key === "j") {
      selectProject(activeIndex + 1, true);
      return true;
    }
    if (key === "k") {
      selectProject(activeIndex - 1, true);
      return true;
    }
    return false;
  });

  const active = projects[activeIndex] ?? projects[0];
  if (!active) return null;

  const activeImageSrc = active.images[imgIndex] ?? active.images[0];
  const activeImageAlt = active.imageAlts[imgIndex] ?? active.title;

  return (
    <div className="site-container py-10 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-recon-border pb-8">
        <div>
          <h1 className="workspace-heading text-recon-fg">
            {isId ? "Proyek & Riset" : "Selected Artifacts"}
          </h1>
          <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-recon-body">
            {isId
              ? "Sistem web yang pernah saya bangun, developer tools lokal, dan satu catatan keamanan publik. Sisanya tetap di terminal."
              : "Here are the web systems I shipped, the Rust tools I maintain, and one public security record. Everything else stays in the terminal."}
          </p>
        </div>
        <span className="hidden font-mono text-xs text-recon-muted md:inline">
          {isId ? "j / k untuk berpindah proyek" : "j / k to step through exhibition"}
        </span>
      </header>

      {/* Open Editorial Exhibition: Borderless Hairline Index Left + Persistent Media Stage Right */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label={isId ? "Indeks proyek" : "Project directory"}
          className="min-w-0 lg:sticky lg:top-20 lg:col-span-4"
        >
          <ul
            role="listbox"
            aria-label={isId ? "Daftar proyek" : "Projects list"}
            className="divide-y divide-recon-border border-y border-recon-border"
          >
            {projects.map((project, idx) => {
              const selected = idx === activeIndex;
              return (
                <li key={project.id} id={project.slug} role="none" className="scroll-mt-24">
                  <button
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => selectProject(idx)}
                    className={`relative flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 py-3.5 pr-2 pl-4 text-left transition-colors ${
                      selected
                        ? "bg-recon-surface/70 text-recon-fg"
                        : "text-recon-body hover:bg-recon-surface/35 hover:text-recon-fg"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-[2px] transition-colors ${
                        selected ? "bg-recon-amber" : "bg-transparent"
                      }`}
                    />
                    <span className="flex min-w-0 items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className={`font-mono text-xs tabular-nums ${
                          selected ? "font-bold text-recon-amber" : "text-recon-muted"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-base font-medium">
                          {project.title}
                        </span>
                        <span className="block truncate font-mono text-[11px] text-recon-muted">
                          {project.type}
                        </span>
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`font-mono text-xs ${
                        selected ? "text-recon-amber" : "text-transparent"
                      }`}
                    >
                      &gt;
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <a
            href="#security"
            className="mt-6 flex min-h-11 items-center justify-between border-b border-recon-border pb-2 font-mono text-xs text-recon-body transition-colors hover:border-recon-amber hover:text-recon-amber"
          >
            <span>CSIRT-BMKG.pdf</span>
            <span className="text-recon-ok">[OK]</span>
          </a>
        </aside>

        {/* Open 8-col Exhibition Stage (NO outer card box, persistent ShaderMediaStage for true GLSL morph) */}
        <article className="min-w-0 space-y-6 lg:col-span-8 lg:border-l lg:border-recon-border lg:pl-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-recon-border pb-4">
            <div>
              <p className="font-mono text-xs text-recon-amber">
                {String(activeIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")} · {active.slug}
              </p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-recon-fg sm:text-4xl">
                {active.title}
              </h2>
            </div>
            <span className="font-mono text-xs text-recon-muted">{active.type}</span>
          </div>

          {/* Persistent GLSL Stage stays mounted across non-CREED projects so morphing works */}
          {active.id === "creed" ? (
            <CreedExhibit isId={isId} compact />
          ) : (
            <div className="space-y-4">
              <div className="border-b border-recon-border pb-3">
                <ShaderMediaStage src={activeImageSrc} alt={activeImageAlt} />
              </div>

              {active.images.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  {active.images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setImgIndex(i)}
                      aria-pressed={i === imgIndex}
                      className={`min-h-9 cursor-pointer border-b-2 px-3 transition-colors ${
                        i === imgIndex
                          ? "border-recon-amber text-recon-amber"
                          : "border-transparent text-recon-muted hover:text-recon-fg"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              )}

              {active.id === "riffkernel" && <RiffKernelWaveformDemo isId={isId} />}
              {active.id === "posestrip" && (
                <PoseStripDemo images={active.images} alts={active.imageAlts} isId={isId} />
              )}
              {active.id === "project-3" && <InvoicingWorkflowDemo isId={isId} />}
            </div>
          )}

          {/* Editorial Description & Clean Inline Stack (No Pill Soup) */}
          <div className="space-y-5 pt-2">
            <p className="max-w-[62ch] text-base leading-relaxed text-recon-body">
              {active.description}
            </p>
            <p className="font-mono text-xs leading-relaxed text-recon-muted">
              {active.techStack.join("  ·  ")}
            </p>
            <div className="pt-1">
              <a
                href={active.url}
                target="_blank"
                rel="noopener noreferrer"
                className="recon-btn-primary"
              >
                {active.actionLabel}
              </a>
            </div>
          </div>
        </article>
      </div>

      {/* Separated Security Evidence Section — Borderless Editorial Plate */}
      {certificates.length > 0 && (
        <section
          id="security"
          aria-labelledby="security-evidence-heading"
          className="mt-20 scroll-mt-24 border-t border-recon-border pt-14"
        >
          <h2 id="security-evidence-heading" className="section-heading text-recon-fg">
            {isId ? "Bukti Riset & Apresiasi Keamanan" : "Security Disclosure Evidence"}
          </h2>

          <div className="mt-8 space-y-10">
            {certificates.map((cert) => (
              <article
                key={cert.id}
                className="grid items-center gap-8 border-t border-recon-border pt-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-recon-surface/50">
                    {cert.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={cert.image}
                        alt={cert.imageAlt ?? cert.title}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>
                </div>
                <div className="space-y-3 lg:col-span-7">
                  <p className="font-mono text-xs text-recon-ok">
                    {isId
                      ? "[OK] Pengungkapan bertanggung jawab · Diapresiasi"
                      : "[OK] Responsible disclosure · Acknowledged"}
                  </p>
                  <h3 className="font-display text-2xl font-medium text-recon-fg sm:text-3xl">
                    {cert.title}
                  </h3>
                  <p className="max-w-[58ch] text-base leading-relaxed text-recon-body">
                    {cert.description}
                  </p>
                  {cert.url && (
                    <div className="pt-2">
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="recon-btn-primary"
                      >
                        {isId ? "Buka sertifikat PDF" : "Open original PDF"}
                      </a>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
