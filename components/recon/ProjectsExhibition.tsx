"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useVimKeys } from "@/components/ide/useVimKeys";
import Showroom from "../afterimage/Showroom";
import CreedExhibit from "./CreedExhibit";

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
  proof: { title: string; detail: string; note?: { href: string; label: string } };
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
  const redraw = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [processed, setProcessed] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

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
    redraw.current = null;
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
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
    let ctx: AudioContext;
    try {
      ctx = new AudioCtx();
    } catch {
      setUnavailable(true);
      return;
    }
    setUnavailable(false);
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
    const period = ctx.sampleRate / osc.frequency.value;
    analyser.fftSize = 2 ** Math.ceil(Math.log2(period * 3));

    osc.connect(shaper);
    shaper.connect(filter);
    filter.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    audioRef.current = { ctx, osc, gain, filter, shaper, analyser };
    setPlaying(true);

    const data = new Uint8Array(analyser.fftSize);
    const draw = () => {
      const canvas = canvasRef.current;
      const c = canvas?.getContext("2d");
      if (!canvas || !c || audioRef.current?.ctx !== ctx) return;
      analyser.getByteTimeDomainData(data);
      const w = canvas.width;
      const h = canvas.height;
      c.clearRect(0, 0, w, h);
      c.strokeStyle = shaper.curve ? "#ff6753" : "#f0eee3";
      c.lineWidth = 3;
      c.beginPath();
      let start = 0;
      while (start < period && !(data[start] <= 128 && data[start + 1] > 128)) start++;
      const samples = Math.floor(2 * period);
      for (let i = 0; i < samples; i++) {
        const y = h / 2 - ((data[start + i] - 128) / 128) * h * 0.45;
        if (i === 0) c.moveTo(0, y);
        else c.lineTo(i * w / (samples - 1), y);
      }
      c.stroke();
    };
    redraw.current = () => {
      cancelAnimationFrame(rafRef.current);
      const ready = ctx.currentTime + analyser.fftSize / ctx.sampleRate;
      const capture = () => {
        if (ctx.state !== "running") return;
        if (ctx.currentTime < ready) rafRef.current = requestAnimationFrame(capture);
        else draw();
      };
      rafRef.current = requestAnimationFrame(capture);
    };
    ctx.resume().then(() => {
      if (audioRef.current?.ctx === ctx) redraw.current?.();
    }).catch(() => {
      if (audioRef.current?.ctx !== ctx) return;
      stopAudio();
      setUnavailable(true);
    });
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.shaper.curve = processed
        ? makeDistortionCurve(36)
        : null;
      audioRef.current.filter.frequency.value = processed ? 1850 : 650;
      redraw.current?.();
    }
  }, [processed]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && audioRef.current) stopAudio();
    });
    const controls = canvasRef.current?.parentElement;
    if (controls) observer.observe(controls);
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
    <div className="tone-demo">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="text-recon-amber">
          {isId ? "Nada sintetis" : "Test tone"} · A2
        </span>
        <div className="flex flex-wrap items-center gap-2">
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
                ? "Putar nada"
                : "Play tone"}
          </button>
          <button
            type="button"
            onClick={() => setProcessed((p) => !p)}
            aria-pressed={processed}
            className="min-h-9 cursor-pointer border border-recon-border px-3 text-recon-fg hover:border-recon-amber"
          >
            Overdrive {processed ? (isId ? "aktif" : "on") : (isId ? "mati" : "off")}
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={1024}
        height={200}
        aria-label={
          isId ? "Gelombang audio RiffKernel" : "RiffKernel audio waveform"
        }
      />
      {unavailable && <p role="status">{isId ? "Audio tidak tersedia di browser ini." : "Audio is unavailable in this browser."}</p>}
      <p className="signal-chain">
        <span>110 Hz</span><span aria-hidden="true">→</span>
        <span>{processed ? "Overdrive" : "Bypass"}</span><span aria-hidden="true">→</span>
        <span>Low-pass {processed ? 1850 : 650} Hz</span>
      </p>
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
          {isId ? "Pilih gambar untuk memperbesar" : "Select an image to enlarge it"}
        </span>
        <button
          type="button"
          onClick={() => setPrintKey((k) => k + 1)}
          className="min-h-9 cursor-pointer border border-recon-border px-3 text-recon-fg hover:border-recon-amber hover:text-recon-amber motion-reduce:hidden"
        >
          {isId ? "Putar ulang" : "Replay preview"}
        </button>
      </div>
      <div key={printKey} className="recon-strip-print">
        {images.slice(0, 3).map((src, i) => (
          <button
            type="button"
            key={src}
            aria-haspopup="dialog"
            className="strip-frame"
            onClick={() => onExpand(i)}
          >
            <Image
              src={src}
              alt=""
              unoptimized
              width={1280}
              height={800}
              loading="lazy"
            />
            <span>0{i + 1} / {alts[i]}</span>
            <Expand size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

function ArchiveSheet({ isId, step }: { isId: boolean; step: number }) {
  const file = isId ? "agenda-rapat.pdf" : "meeting-agenda.pdf";
  const heading = isId
    ? ["Berkas lokal", "Dokumen terbaru", "Status surat", "Log aktivitas", "Arsip surat masuk"]
    : ["Local file", "Recent documents", "Letter status", "Activity log", "Incoming mail archive"];
  const status = isId
    ? ["Dipilih", "Diunggah", "Tersimpan", "Tercatat", "Dibuka"]
    : ["Selected", "Uploaded", "Filed", "Logged", "Opened"];

  return (
    <div className="workflow-sheet archive-sheet" data-step={step + 1}>
      <div className="sheet-meta">
        <span>{isId ? "Surat masuk" : "Incoming mail"}</span>
        <span>{step === 0 ? "PDF" : "ARS-0042"}</span>
      </div>
      <p className="sheet-title">{heading[step]}</p>
      {step === 3 ? (
        <div className="sheet-rows">
          <p><span>09.12</span><strong>{isId ? "Staf mengunggah berkas" : "Staff uploaded file"}</strong></p>
          <p><span>09.13</span><strong>{isId ? "Surat masuk arsip" : "Letter filed"}</strong></p>
        </div>
      ) : step === 4 ? (
        <div className="sheet-rows">
          <p><span>{isId ? "Perihal" : "Subject"}</span><strong>{isId ? "Undangan rapat" : "Meeting invitation"}</strong></p>
          <p><span>{isId ? "Tempat" : "Location"}</span><strong>{isId ? "Ruang rapat 02" : "Meeting room 02"}</strong></p>
        </div>
      ) : (
        <div className="sheet-rows">
          <p><span>{isId ? "Lokasi" : "Location"}</span><strong>{step === 0
            ? isId ? "Perangkat staf" : "Staff device"
            : isId ? "Arsip digital" : "Digital archive"}</strong></p>
          <p><span>{isId ? "Unggahan" : "Upload"}</span><strong>{step === 0
            ? isId ? "Belum diunggah" : "Not uploaded"
            : step === 1 ? "09.12" : isId ? "Selesai" : "Complete"}</strong></p>
        </div>
      )}
      <div className="sheet-footer">
        <strong>{file}</strong>
        <span key={step} className="sheet-stamp">{status[step]}</span>
      </div>
    </div>
  );
}

function InvoiceSheet({ isId, step }: { isId: boolean; step: number }) {
  const amount = isId ? "Rp 2.400.000" : "IDR 2,400,000";
  const zero = isId ? "Rp 0" : "IDR 0";
  const settled = step === 3;
  const status = isId
    ? ["Draf", "PDF terbit", "Menunggu", "Lunas"]
    : ["Draft", "PDF ready", "Pending", "Paid"];
  return (
    <div className="workflow-sheet invoice-sheet" data-step={step + 1}>
      <div className="sheet-meta">
        <span>o7ong</span>
        <span>INV-DEMO-0042{step === 1 && ".pdf"}</span>
      </div>
      <p className="sheet-title">{isId ? "Tagihan" : "Invoice"}</p>
      <div className="sheet-rows">
        <p><span>{isId ? "Pembuatan web" : "Web development"}</span><strong>{amount}</strong></p>
        <p><span>{step < 2 ? isId ? "Dibayar" : "Paid" : "Midtrans"}</span>
          <strong>{step === 2 ? isId ? "Belum terkonfirmasi" : "Awaiting confirmation" : settled ? "− " + amount : zero}</strong>
        </p>
      </div>
      <div className="sheet-footer">
        <div>
          <span>{isId ? "Sisa tagihan" : "Balance due"}</span>
          <strong>{settled ? zero : amount}</strong>
        </div>
        <span key={step} className="sheet-stamp">{status[step]}</span>
      </div>
    </div>
  );
}

function WorkflowDemo({ isId, invoice }: { isId: boolean; invoice: boolean }) {
  const [step, setStep] = useState(0);
  const steps = invoice
    ? isId ? [
        ["Draf", "Klien belum menerima tagihan. Semua rincian masih bisa disunting."],
        ["Ekspor PDF", "PDF siap dikirim. Jumlah yang harus dibayar tetap sama."],
        ["Cek pembayaran", "Dasbor menunggu konfirmasi Midtrans. Tagihan masih terbuka."],
        ["Lunas", "Midtrans mengonfirmasi pembayaran penuh. Sisa tagihan menjadi Rp 0."],
      ] : [
        ["Draft", "The client hasn’t received the invoice yet. All details are editable."],
        ["Export PDF", "The PDF is ready to send. The balance stays the same."],
        ["Check payment", "The dashboard awaits confirmation from Midtrans. The invoice stays open."],
        ["Paid", "Midtrans confirms the full payment. The balance drops to IDR 0."],
      ]
    : isId ? [
        ["Pilih berkas", "Berkas masih di perangkat staf. Belum ada salinan di arsip."],
        ["Unggah", "Surat muncul di dasbor dengan nomor arsip ARS-0042."],
        ["Cek status", "Surat masuk arsip pukul 09.13, satu menit setelah diunggah."],
        ["Log aktivitas", "Staf bisa menelusuri waktu unggah dan pencatatan surat yang sama."],
        ["Buka kembali", "Staf membuka surat ARS-0042 untuk membaca lokasi rapat."],
      ] : [
        ["Choose file", "The file is still on the staff member’s device. The archive has no copy yet."],
        ["Upload", "The letter appears on the dashboard under reference ARS-0042."],
        ["Check status", "The letter was filed at 09:13, one minute after upload."],
        ["Activity log", "Staff can trace when the same letter was uploaded and filed."],
        ["Reopen", "Staff reopen ARS-0042 to check the meeting location."],
      ];
  const title = invoice
    ? isId ? "Simulasi tagihan" : "Sample invoice"
    : isId ? "Simulasi pengarsipan" : "Sample filing workflow";

  return (
    <>
      <div className="workflow-controls">
        <div className="workflow-count"><span>{title}</span><span>{step + 1} / {steps.length}</span></div>
        <div className="workflow-steps" role="group" aria-label={title}>
          {steps.map(([label], index) => (
            <button key={label} type="button" aria-pressed={index === step} onClick={() => setStep(index)}>
              <span aria-hidden="true">0{index + 1}</span>{label}
            </button>
          ))}
        </div>
        <p className="workflow-result" aria-live="polite" aria-atomic="true">{steps[step][1]}</p>
      </div>
      {invoice ? <InvoiceSheet isId={isId} step={step} /> : <ArchiveSheet isId={isId} step={step} />}
    </>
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
  controls,
  isId,
}: {
  controls: typeof import("@/messages/en.json").afterimage.controls;
  projects: ExhibitionProject[];
  certificates: CertificateData[];
  isId: boolean;
}) {
  const [{ activeIndex, imgIndex }, setSelection] = useState({ activeIndex: 0, imgIndex: 0 });
  const [showRecognition, setShowRecognition] = useState(true);
  const [photo, zoom] = useGalleryZoom();
  const [inspect, setInspect] = useState(false);
  const inspectButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!inspect) return;
    function exit(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open],.shell-overlay")) return;
      setInspect(false);
      inspectButton.current?.focus({preventScroll:true});
    }
    window.addEventListener("keydown",exit);
    return () => window.removeEventListener("keydown",exit);
  }, [inspect]);

  const viewer = useRef<HTMLDialogElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectProject = (idx: number, focusOption = false) => {
    const safeIdx =
      ((idx % projects.length) + projects.length) % projects.length;
    setSelection({ activeIndex: safeIdx, imgIndex: 0 });
    setShowRecognition(false);
    const target = projects[safeIdx];
    if (target && typeof window !== "undefined") {
      const hash = `#${target.slug}`;
      if (window.location.hash !== hash) {
        // A selection changes only the fragment. Keep the current route state.
        window.history.pushState(window.history.state, "", hash);
      }
    }
    if (focusOption && !inspect) {
      optionRefs.current[safeIdx]?.focus();
    }
  };

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#(project-info-)?/, "");
      setShowRecognition(!hash || hash === "security");
      const found = projects.findIndex((p) => p.slug === hash || p.id === hash);
      setSelection(current => {
        const index = found >= 0 ? found : !hash ? 0 : current.activeIndex;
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

  useEffect(() => {
    if (location.hash === "#security") document.getElementById("security")?.scrollIntoView();
  }, [showRecognition]);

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
  const workflow = active.id === "project-2" || active.id === "project-3";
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
    <div className="editions">
      <section className="display-case" data-work={activeIndex} data-inspect={inspect} aria-label={isId ? "Ruang proyek" : "Project room"}>
        <div className="exhibit-index">
          <h1 className="slug">{isId ? "Proyek" : "Projects"}</h1>
          <nav aria-label={isId ? "Pilih proyek" : "Choose a project"} onKeyDown={e=>{
            if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
              e.preventDefault();
              selectProject(activeIndex+(e.key==="ArrowLeft"?-1:1), true);
            }
          }}>
            {projects.map((item,i)=><button key={item.slug} id={item.slug} ref={node=>{optionRefs.current[i]=node}}
              aria-pressed={i===activeIndex} onClick={()=>selectProject(i)}>
              <span id={item.id!==item.slug ? item.id : undefined}>0{i+1}</span> {labels[item.id]??item.title}
            </button>)}
          </nav>
        </div>
        <div className="exhibit-type" aria-live="polite" aria-atomic="true">
          <p className="slug">{active.type}</p>
          <h2 key={active.slug} className="press" data-long={activeIndex===1 || activeIndex===2}>{labels[active.id]??active.title}</h2>
          <p>{active.summary}</p>
          <div>
            <a className="action" href={"#project-info-"+active.slug}>
              {isId ? "Kontribusi saya" : "My contribution"} ↓
            </a>
            <a className="action" href={active.url}>
              {active.url.startsWith("https://github.com/") ? "GitHub" : active.actionLabel} ↗
            </a>
          </div>
        </div>
        <Showroom labels={controls} index={activeIndex} src={active.images[0]} alt={active.imageAlts[0]} isId={isId} inspect={inspect}>
          <div className="inspect-tools">
            <button ref={inspectButton} type="button" onClick={()=>setInspect(!inspect)} aria-expanded={inspect}>
              {inspect ? <X aria-hidden="true"/> : <Expand aria-hidden="true"/>}
              {inspect ? (isId ? "Semua karya" : "All work") : (isId ? "Lihat objek" : "Inspect")}
            </button>
            {[-1,1].map(step=><button key={step} type="button" onClick={()=>selectProject(activeIndex+step)}
              aria-label={step<0?(isId?"Proyek sebelumnya":"Previous project"):(isId?"Proyek berikutnya":"Next project")}>
              {step<0?<ChevronLeft/>:<ChevronRight/>}
            </button>)}
          </div>
        </Showroom>
      </section>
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
              {zoom.zoomed && (
                <small className="proof-pan">
                  {isId ? "Geser" : "Pan"} · {count > 1 && "Shift + "}← ↑ ↓ →
                </small>
              )}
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
      <article id="project-info">
        {projects.map(project => (
          <Fragment key={project.id}>
            <span id={`project-info-${project.slug}`} className="project-anchor" aria-hidden="true" />
            <noscript><section className="text-case">
              <h2>{project.title}</h2><p>{project.description}</p><p>{project.techStack.join(" · ")}</p>
              <a href={project.url}>{project.actionLabel} ↗</a>
            </section></noscript>
          </Fragment>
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
          <div className="case-role">
            <h3 className="slug">{isId ? "Kontribusi saya" : "My contribution"}</h3>
            <p>{active.description}</p>
            <p>{active.techStack.join("\u00a0· ")}</p>
            <div className="case-actions">
              <a href={active.url}>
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
        <div className={workflow ? "case-proof editionDemo" : "case-proof"} data-project={active.id} key={active.slug}>
          <div className="case-caption">
            <h3>{active.proof.title}</h3>
            <p>{active.proof.detail}</p>
            {active.proof.note && (
              <Link href={active.proof.note.href}>{active.proof.note.label} →</Link>
            )}
          </div>
          {workflow ? (
            <WorkflowDemo isId={isId} invoice={active.id === "project-3"} />
          ) : (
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
            </div>
          )}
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

      {showRecognition && certificates.map((cert) => (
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
              sizes="(max-width:950px) 90vw, 42vw" fetchPriority="low"
            />
          )}
          <div>
            <span className="security-label">{isId ? "Laporan pribadi · Keamanan web" : "Personal disclosure · Web security"}</span>
            <h2 id="security-evidence-heading">{cert.title}</h2>
            <p>{cert.description}</p>
            {!isId && <p>BMKG is Indonesia’s Meteorology, Climatology and Geophysics Agency.</p>}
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
