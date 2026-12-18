"use client";

import { useEffect, useRef, useState } from "react";
import { useVimKeys } from "@/components/ide/useVimKeys";
import PelagicPreview, { type BellFrame } from "./PelagicPreview";
import CreedExhibit from "./CreedExhibit";
import Currents from "@/components/ide/Currents";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/routing";

export interface ExhibitionProject {
  id: string;
  slug: string;
  title: string;
  type: string;
  summary: string;
  takeaway: string;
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
  onExpand,
  isId,
}: {
  images: readonly string[];
  alts: string[];
  onExpand: (index: number) => void;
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
          className="min-h-9 cursor-pointer border border-recon-border px-3 text-recon-fg hover:border-recon-amber hover:text-recon-amber motion-reduce:hidden"
        >
          {isId ? "Putar ulang" : "Replay preview"}
        </button>
      </div>
      <div key={printKey} className="recon-strip-print grid grid-cols-3 gap-2">
        {images.slice(0, 3).map((src, i) => (
          <button
            type="button"
            key={src}
            aria-haspopup="dialog"
            aria-label={(isId ? "Perbesar gambar " : "Enlarge image ") + (alts[i] ?? i + 1)}
            className="strip-frame"
            onClick={() => onExpand(i)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alts[i] ?? `PoseStrip ${i + 1}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <Expand size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

function ArchiveDemo({ isId }: { isId: boolean }) {
  const steps = isId
    ? [
        { label: "01. Pilih berkas", detail: "Staf memilih agenda-rapat.pdf dari perangkat." },
        { label: "02. Unggah", detail: "Berkas masuk ke daftar dokumen terbaru di dasbor." },
        { label: "03. Cek status", detail: "Staf membuka agenda-rapat.pdf untuk memastikan berkas sudah tersimpan." },
      ]
    : [
        { label: "01. Choose file", detail: "A staff member selects meeting-agenda.pdf on their device." },
        { label: "02. Upload", detail: "The file appears in the list of recent documents on the dashboard." },
        { label: "03. Check status", detail: "The staff member opens meeting-agenda.pdf to confirm the archive saved it." },
      ];
  return <WorkflowDemo title={isId ? "Simulasi pengarsipan" : "Sample filing workflow"} steps={steps} />;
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
  return <WorkflowDemo title={isId ? "Contoh tagihan" : "Sample invoice"} steps={steps} />;
}

function WorkflowDemo({ title, steps }: {
  title: string;
  steps: { label: string; detail: string }[];
}) {
  const [stepIdx, setStepIdx] = useState(0);

  return (
    <div className="space-y-3 border-t border-recon-border pt-4 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-recon-amber">
          {title}
        </span>
        <span className="text-recon-muted tabular-nums">
          {stepIdx + 1}/{steps.length}
        </span>
      </div>
      <div className={steps.length === 3 ? "grid gap-2 sm:grid-cols-3" : "grid grid-cols-2 gap-2 sm:grid-cols-4"}>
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
      <p className="text-recon-body" aria-live="polite">{steps[stepIdx].detail}</p>
    </div>
  );
}

const fit = { scale: 1, x: 0, y: 0 };

function touchPosition(touches: React.TouchList) {
  const a = touches[0], b = touches[1] ?? a;
  return {
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
    distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
}

function useGalleryZoom() {
  const photo = useRef<HTMLImageElement>(null);
  const view = useRef(fit);
  const [zoomed, setZoomed] = useState(false);
  const gesture = useRef<{
    origin: ReturnType<typeof touchPosition>;
    start: typeof fit;
    swipe: boolean;
  } | null>(null);
  const lastTap = useRef({ time: -Infinity, x: 0, y: 0 });

  function apply({ scale, x, y }: typeof fit) {
    const img = photo.current;
    if (!img || !img.naturalWidth) return;
    const w = img.clientWidth, h = img.clientHeight;
    const ratio = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const limitX = Math.max(0, (img.naturalWidth * ratio * scale - w) / 2);
    const limitY = Math.max(0, (img.naturalHeight * ratio * scale - h) / 2);
    x = Math.max(-limitX, Math.min(limitX, x));
    y = Math.max(-limitY, Math.min(limitY, y));
    if ((scale > 1) !== (view.current.scale > 1)) setZoomed(scale > 1);
    view.current = { scale, x, y };
    img.style.transform = scale === 1 ? "" : `translate3d(${x}px,${y}px,0) scale(${scale})`;
  }

  function reset() {
    gesture.current = null;
    lastTap.current.time = -Infinity;
    view.current = fit;
    if (photo.current) photo.current.style.transform = "";
    setZoomed(false);
  }

  function toggle(x?: number, y?: number) {
    const box = photo.current?.parentElement?.getBoundingClientRect();
    if (!box || view.current.scale > 1) return reset();
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    apply({ scale: 2.5, x: (cx - (x ?? cx)) * 1.5, y: (cy - (y ?? cy)) * 1.5 });
  }

  function begin(touches: React.TouchList, swipe: boolean) {
    gesture.current = {
      origin: touchPosition(touches), start: view.current,
      swipe: swipe && touches.length === 1 && view.current.scale === 1,
    };
  }

  function move(touches: React.TouchList) {
    const box = photo.current?.parentElement?.getBoundingClientRect();
    const g = gesture.current;
    if (!box || !g || g.swipe || !touches.length) return;
    const { origin, start } = g;
    const point = touchPosition(touches);
    const scale = origin.distance
      ? Math.min(5, Math.max(1, start.scale * point.distance / origin.distance))
      : start.scale;
    const factor = scale / start.scale;
    const cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    apply({
      scale,
      x: point.x - cx - (origin.x - cx - start.x) * factor,
      y: point.y - cy - (origin.y - cy - start.y) * factor,
    });
  }

  function end(event: React.TouchEvent, step: (direction: number) => void) {
    const g = gesture.current;
    if (!g) return;
    if (event.touches.length) return begin(event.touches, false);
    gesture.current = null;
    const { clientX: x, clientY: y } = event.changedTouches[0];
    const dx = x - g.origin.x, dy = y - g.origin.y;
    if (g.swipe && Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) {
      step(dx < 0 ? 1 : -1);
    } else if (Math.hypot(dx, dy) < 10 && (g.swipe || g.start.scale > 1)) {
      const time = performance.now();
      const tap = lastTap.current;
      if (time - tap.time < 320 && Math.hypot(x - tap.x, y - tap.y) < 32) {
        tap.time = -Infinity;
        toggle(x, y);
      } else lastTap.current = { time, x, y };
    }
  }

  useEffect(() => {
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  function pan(dx: number, dy: number) {
    const { scale, x, y } = view.current;
    if (scale > 1) apply({ scale, x: x + dx, y: y + dy });
  }

  return [photo, { zoomed, toggle, reset, begin, move, end, pan, cancel: () => { gesture.current = null; } }] as const;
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
  const [photo, zoom] = useGalleryZoom();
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
  const next = projects[(Math.max(0, activeIndex) + 1) % projects.length];
  const count = active.images.length;
  const openGallery = (index: number) => {
    if (index !== imgIndex) setSelection({ activeIndex, imgIndex: index });
    viewer.current?.showModal();
  };
  const stepImage = (direction: number) => {
    if (count < 2) return;
    zoom.reset();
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
    <div className="editions" data-resolving={activeIndex < 0 || undefined}>
      {/* Let CSS distinguish deep links before hydration without scrolling the list. */}
      {projects.slice(1).map(({ id, slug }) => (
        <span key={slug} hidden className="project-fragment" id={slug}>
          {id !== slug && <span id={id} />}
        </span>
      ))}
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
            onClick={() => openGallery(imgIndex)}
          >
            {activeIndex >= 0 && <PelagicPreview frame={bellFrame} src={activeImageSrc} alt={activeImageAlt} />}
            <Expand className="preview-expand" aria-hidden="true" size={20} />
          </button>
          <dialog
            ref={viewer}
            aria-modal="true"
            aria-label={active.title}
            className="fullProof"
            onClose={zoom.reset}
            onKeyDown={event => {
              if (zoom.zoomed && event.key.startsWith("Arrow") && (event.shiftKey || count === 1)) {
                event.preventDefault();
                event.stopPropagation();
                zoom.pan(
                  event.key === "ArrowLeft" ? 48 : event.key === "ArrowRight" ? -48 : 0,
                  event.key === "ArrowUp" ? 48 : event.key === "ArrowDown" ? -48 : 0,
                );
                return;
              }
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
            <div className="proof-heading">
              <span>{activeImageAlt}</span>
              <button
                type="button"
                aria-label={zoom.zoomed
                  ? isId ? "Ukuran awal" : "Fit image"
                  : isId ? "Perbesar" : "Zoom in"}
                onClick={() => zoom.toggle()}
              >
                {zoom.zoomed ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
              </button>
              <button
                type="button"
                aria-label={isId ? "Tutup gambar" : "Close image"}
                onClick={() => viewer.current?.close()}
              >
                <X />
              </button>
            </div>
            <div
              className="proof-stage"
              data-zoomed={zoom.zoomed || undefined}
              onPointerDown={event => {
                if (zoom.zoomed && event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={event => {
                if (event.pointerType === "mouse" && event.buttons === 1) zoom.pan(event.movementX, event.movementY);
              }}
              onTouchStart={event => zoom.begin(event.touches, true)}
              onTouchMove={event => zoom.move(event.touches)}
              onTouchEnd={event => zoom.end(event, stepImage)}
              onTouchCancel={zoom.cancel}
            >
              <Image
                key={activeImageSrc}
                ref={photo}
                src={activeImageSrc}
                alt={activeImageAlt}
                width={1600}
                height={980}
                draggable={false}
                unoptimized
              />
            </div>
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
            <span>{active.type.replaceAll(" · ", "\u00a0· ")}</span>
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
          <a href="#security">{isId ? "Apresiasi" : "Recognition"} ↘</a>
        </div>
      </div>

      <article id="project-info">
        {projects.map(project => (
          <span key={project.id} id={`project-info-${project.slug}`} className="project-anchor" aria-hidden="true" />
        ))}
        <div className="editionLead">
          <div>
            <p className="case-index">
              {String(Math.max(0, activeIndex) + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
              <span>{active.type.replaceAll(" · ", "\u00a0· ")}</span>
            </p>
            <h2
              aria-live="polite"
              className={active.title.length > 16 ? "longTitle" : ""}
            >
              {active.title}
            </h2>
            <p className="case-takeaway">{active.takeaway}</p>
          </div>
          <div>
            <p>{active.description}</p>
            <p>{active.techStack.join("\u00a0· ")}</p>
            <div className="case-actions">
              <a href={active.url} target="_blank" rel="noopener noreferrer">
                {active.actionLabel} ↗
              </a>
              <button type="button" aria-haspopup="dialog" onClick={() => openGallery(imgIndex)}>
                <Expand size={15} aria-hidden="true" />
                {isId ? "Lihat gambar" : count === 1 ? "View image" : "View images"}
                {count > 1 && ` (${count})`}
              </button>
            </div>
          </div>
        </div>
        <div className="editionDemo">
          {active.id === "creed" && <CreedExhibit isId={isId} compact />}
          {active.id === "riffkernel" && <RiffKernelWaveformDemo isId={isId} />}
          {active.id === "posestrip" && (
            <PoseStripDemo
              images={active.images}
              alts={active.imageAlts}
              onExpand={openGallery}
              isId={isId}
            />
          )}
          {active.id === "project-2" && <ArchiveDemo isId={isId} />}
          {active.id === "project-3" && <InvoicingWorkflowDemo isId={isId} />}
        </div>
        <div className="case-footer">
          <Link href="/contact" prefetch={false}>
            {isId ? "Diskusikan proyek Anda" : "Discuss your project"} ↗
          </Link>
          <a className="case-next" href={`#project-info-${next.slug}`}>
            <span>{isId ? "Proyek berikutnya" : "Next project"}</span>
            <strong>{labels[next.id] ?? next.title} →</strong>
          </a>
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
            <span className="security-label">{isId ? "Penghargaan · Keamanan web" : "Recognition · Web security"}</span>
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
