"use client";

import { useEffect, useRef, useState } from "react";
import { useVimKeys } from "@/components/ide/useVimKeys";
import PelagicPreview, { type BellFrame } from "./PelagicPreview";
import CreedExhibit from "./CreedExhibit";
import Currents from "@/components/ide/Currents";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";

export interface ExhibitionProject {
  id: string;
  slug: string;
  title: string;
  type: string;
  summary: string;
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
      curve[i] =
        ((3 + amount) * x * 20 * (Math.PI / 180)) /
        (Math.PI + amount * Math.abs(x));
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
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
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
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = () => {
      const canvas = canvasRef.current;
      const c = canvas?.getContext("2d");
      if (!canvas || !c || !audioRef.current) return;
      if (!still) rafRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(data);
      const w = canvas.width;
      const h = canvas.height;
      c.fillStyle = "#061115";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = shaper.curve ? "#e1ee98" : "#87dfcc";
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
    rafRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.shaper.curve = processed
        ? makeDistortionCurve(36)
        : null;
      audioRef.current.filter.frequency.value = processed ? 1850 : 650;
    }
  }, [processed]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && audioRef.current) stopAudio();
    });
    if (canvasRef.current) observer.observe(canvasRef.current);
    const hide = () => {
      if (document.hidden) stopAudio();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", hide);
      stopAudio();
    };
  }, []);

  return (
    <div className="border-t border-recon-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="text-recon-amber">
          {isId ? "Uji suara sintetis" : "Synthesized test tone"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudio}
            className="min-h-9 cursor-pointer bg-recon-amber px-3 font-semibold text-recon-bg"
          >
            {playing
              ? isId
                ? "Hentikan"
                : "Stop tone"
              : isId
                ? "Putar uji DSP"
                : "Play DSP test"}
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
        aria-label={
          isId ? "Gelombang audio RiffKernel" : "RiffKernel audio waveform"
        }
        className="mt-3 h-16 w-full border-y border-recon-border bg-recon-bg"
      />
    </div>
  );
}

function PoseStripDemo({
  images,
  alts,
  isId,
}: {
  images: readonly string[];
  alts: string[];
  isId: boolean;
}) {
  const [printKey, setPrintKey] = useState(0);
  return (
    <div className="space-y-3 border-t border-recon-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="text-recon-amber">
          {isId ? "Pratinjau strip foto" : "Photo strip preview"}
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
          <div
            key={src}
            className="relative aspect-[4/3] overflow-hidden bg-recon-surface"
          >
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
        {
          label: "01. Draf",
          detail: "INV-DEMO-0042 · Klien Fiktif · Rp 2.400.000",
        },
        {
          label: "02. Ekspor PDF",
          detail: "Unduh faktur PDF untuk klien.",
        },
        {
          label: "03. Verifikasi Midtrans",
          detail: "Periksa status pembayaran di Midtrans.",
        },
        {
          label: "04. Lunas (Demo)",
          detail: "Tagihan ditandai lunas.",
        },
      ]
    : [
        {
          label: "01. Draft",
          detail: "INV-DEMO-0042 · Fictional Client · IDR 2,400,000",
        },
        {
          label: "02. PDF Export",
          detail: "Export a PDF for the client.",
        },
        {
          label: "03. Payment status",
          detail: "Check the payment status in Midtrans.",
        },
        {
          label: "04. Settled (Demo)",
          detail: "The invoice is marked as paid.",
        },
      ];
  const [stepIdx, setStepIdx] = useState(0);

  return (
    <div className="space-y-3 border-t border-recon-border pt-4 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-recon-amber">
          {isId ? "Contoh tagihan" : "Sample invoice"}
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
  const [{ activeIndex, imgIndex }, setSelection] = useState({ activeIndex: -1, imgIndex: 0 });
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const bellFrame = useRef<BellFrame | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectProject = (idx: number, focusOption = false) => {
    const safeIdx =
      ((idx % projects.length) + projects.length) % projects.length;
    setSelection({ activeIndex: safeIdx, imgIndex: 0 });
    const target = projects[safeIdx];
    if (target && typeof window !== "undefined") {
      const hash = `#${target.slug}`;
      if (window.location.hash !== hash) {
        // A selection changes only the fragment. Keep the current route state.
        window.history.replaceState(window.history.state, "", hash);
      }
    }
    if (focusOption) {
      optionRefs.current[safeIdx]?.focus();
    }
  };

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#(project-info-)?/, "");
      const found = projects.findIndex((p) => p.slug === hash || p.id === hash);
      setSelection(current => {
        const index = found >= 0 ? found : Math.max(0, current.activeIndex);
        return index === current.activeIndex ? current : { activeIndex: index, imgIndex: 0 };
      });
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, [projects]);

  useVimKeys((key) => {
    if (viewer.current?.open) return false;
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

  const count = active.images.length;
  const stepImage = (direction: number) => {
    setSelection(current => ({
      ...current,
      imgIndex: (current.imgIndex + direction + count) % count,
    }));
  };
  const activeImageSrc = active.images[imgIndex] ?? active.images[0];
  const activeImageAlt = active.imageAlts[imgIndex] ?? active.title;

  const labels: Record<string, string> = {
    "project-2": "Dinsos",
    "project-3": "o7ong",
  };
  return (
    <div className="editions">
      <div className="river-map river-projects">
        <Currents index={activeIndex} bellFrame={bellFrame} />
        <h1>{isId ? "Proyek" : "Projects"}</h1>
        <nav aria-label={isId ? "Pilih proyek" : "Choose a project"}>
          {projects.map((project, i) => (
            <button
              type="button"
              className="outlet"
              key={project.id}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              aria-pressed={activeIndex === i}
              onClick={() => selectProject(i)}
            >
              <strong>{labels[project.id] ?? project.title}</strong>
            </button>
          ))}
        </nav>
        <figure className="editionPrint">
          <button
            type="button"
            className="exposure"
            aria-haspopup="dialog"
            aria-label={
              (isId ? "Perbesar gambar " : "Enlarge image of ") + active.title
            }
            onClick={() => viewer.current?.showModal()}
          >
            {activeIndex >= 0 && <PelagicPreview frame={bellFrame} src={activeImageSrc} alt={activeImageAlt} />}
            <Expand className="preview-expand" aria-hidden="true" size={20} />
          </button>
          <dialog
            ref={viewer}
            aria-modal="true"
            aria-label={active.title}
            className="fullProof"
            onKeyDown={event => {
              if (count < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              event.stopPropagation();
              stepImage(event.key === "ArrowLeft" ? -1 : 1);
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget)
                event.currentTarget.close();
            }}
          >
            <button
              type="button"
              aria-label={isId ? "Tutup gambar" : "Close image"}
              onClick={() => viewer.current?.close()}
            >
              <X />
            </button>
            <Image
              key={activeImageSrc}
              onTouchStart={({ touches }) => {
                swipeStart.current = touches.length === 1
                  ? { x: touches[0].clientX, y: touches[0].clientY } : null;
              }}
              onTouchCancel={() => { swipeStart.current = null; }}
              onTouchEnd={({ changedTouches }) => {
                const start = swipeStart.current;
                swipeStart.current = null;
                if (!start || count < 2) return;
                const dx = changedTouches[0].clientX - start.x;
                const dy = changedTouches[0].clientY - start.y;
                if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) stepImage(dx < 0 ? 1 : -1);
              }}
              src={activeImageSrc}
              alt={activeImageAlt}
              width={1600}
              height={980}
              unoptimized
            />
            {count > 1 && (
              <div className="proof-controls">
                <button type="button" aria-label={isId ? "Gambar sebelumnya" : "Previous image"} onClick={() => stepImage(-1)}>
                  <ChevronLeft size={20} />
                </button>
                <span aria-live="polite" aria-atomic="true">{imgIndex + 1} / {count}</span>
                <button type="button" aria-label={isId ? "Gambar berikutnya" : "Next image"} onClick={() => stepImage(1)}>
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </dialog>
          <figcaption>
            <span className="project-summary" aria-live="polite" aria-atomic="true">
              <span key={active.slug}>{active.summary}</span>
            </span>
            <span>{active.type}</span>
            {active.images.length > 1 && (
              <div>
                {active.images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelection({ activeIndex, imgIndex: i })}
                    aria-label={isId ? `Gambar ${i + 1}` : `Image ${i + 1}`}
                    aria-pressed={i === imgIndex}
                  >
                    0{i + 1}
                  </button>
                ))}
              </div>
            )}
          </figcaption>
        </figure>
        <div className="river-jumps">
          <a href={`#project-info-${active.slug}`}>
            {isId ? "Detail proyek" : "Project details"} ↓
          </a>
          <a href="#security">BMKG ↘</a>
        </div>
      </div>

      <article id="project-info">
        {projects.map(project => (
          <span key={project.id} id={`project-info-${project.slug}`} className="project-anchor" aria-hidden="true" />
        ))}
        <div className="editionLead">
          <div>
            <h2
              aria-live="polite"
              className={active.title.length > 16 ? "longTitle" : ""}
            >
              {active.title}
            </h2>
          </div>
          <div>
            <p>{active.description}</p>
            <p>{active.techStack.join(" · ")}</p>
            <a href={active.url} target="_blank" rel="noopener noreferrer">
              {active.actionLabel} ↗
            </a>
          </div>
        </div>
        <div className="editionDemo">
          {active.id === "creed" && <CreedExhibit isId={isId} compact />}
          {active.id === "riffkernel" && <RiffKernelWaveformDemo isId={isId} />}
          {active.id === "posestrip" && (
            <PoseStripDemo
              images={active.images}
              alts={active.imageAlts}
              isId={isId}
            />
          )}
          {active.id === "project-3" && <InvoicingWorkflowDemo isId={isId} />}
        </div>
      </article>

      {certificates.map((cert) => (
        <section
          key={cert.id}
          id="security"
          aria-labelledby="security-evidence-heading"
        >
          {cert.image && (
            <Image
              width={1754}
              height={1241}
              src={cert.image}
              alt={cert.imageAlt ?? cert.title}
              unoptimized
            />
          )}
          <div>
            <h2 id="security-evidence-heading">{cert.title}</h2>
            <p>{cert.description}</p>
            {cert.url && (
              <a href={cert.url}>
                {isId ? "Buka sertifikat PDF" : "Open certificate PDF"} ↗
              </a>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
