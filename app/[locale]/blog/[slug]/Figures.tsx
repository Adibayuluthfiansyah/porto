"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { demo, demoCommit, demoFile } from "@/components/afterimage/demo";
import { pluckBuffer } from "@/components/afterimage/pluck";
import flatDesk from "./desk-100.jpg";
import spatialDesk from "./desk-1260.jpg";

type LocaleProps = { id: boolean };

const subscribe = () => () => {};
const supportsAudio = () => typeof window.AudioContext === "function";
const staticFigure = () => false;

function Choices({ labels, selected, onSelect, title }: {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
  title: string;
}) {
  return (
    <div role="group" aria-label={title} className="figure-choices">
      {labels.map((label, index) => (
        <button key={label} type="button" aria-pressed={selected === index} onClick={() => onSelect(index)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function DeskFrames({ id }: LocaleProps) {
  const [frame, setFrame] = useState(0);
  return (
    <figure className="note-figure">
      <Choices
        labels={["100 ms · 2D", id ? "1.260 ms · 3D" : "1,260 ms · 3D"]}
        title={id ? "Bandingkan dua tangkapan layar" : "Compare the two screenshots"}
        selected={frame}
        onSelect={setFrame}
      />
      <div className="desk-frames">
        {[flatDesk, spatialDesk].map((shot, index) => (
          <Image key={shot.src} src={shot} sizes="(max-width: 720px) 90vw, 800px"
            aria-hidden={frame !== index}
            alt={index === 0
              ? (id ? "Monitor miring, keyboard mengarah ke kanan." : "The monitor tilts and the keyboard points to the right.")
              : (id ? "Monitor lebih tegak, keyboard kini tepat di depannya." : "The monitor straightens and the keyboard sits directly in front of it.")}
          />
        ))}
      </div>
      <figcaption>{id
        ? "Perhatikan posisi tombol merah pada 100 ms dan 1.260 ms. Kedua gambar diambil dalam satu kunjungan sebelum perbaikan."
        : "Compare the red key at 100 ms and 1,260 ms. Both screenshots come from the same visit before the fix."}</figcaption>
    </figure>
  );
}

export function RustLines({ id }: LocaleProps) {
  const [mode, setMode] = useState(0);
  const lines = mode === 2 ? [demo[0], demo[2]] : [demo[0], mode === 1 ? "" : demo[1], demo[2]];
  const captions = id ? [
    "Di awal baris 02, Shift+D menghapus isinya. Perintah dd menghapus seluruh baris.",
    "Shift+D menghapus isi baris 02. Kurung kurawal penutup tetap di baris 03.",
    "dd menghapus seluruh baris. Kurung kurawal penutup naik ke baris 02.",
  ] : [
    "At the start of line 02, Shift+D clears its contents. The dd command removes the whole line.",
    "Shift+D clears line 02. The closing brace stays on line 03.",
    "dd removes the whole line. The closing brace moves up to line 02.",
  ];
  return (
    <figure className="note-figure">
      <Choices
        labels={[id ? "Awal" : "Original", "Shift+D", "dd"]}
        title={id ? "Perintah Neovim" : "Neovim command"}
        selected={mode}
        onSelect={setMode}
      />
      <div className="rust-view">
        <div>{demoFile} <span>{mode === 0 ? demoCommit : "NORMAL"}</span></div>
        {lines.map((line, row) => (
          <code key={row}><span>0{row + 1}</span>{row === 1 && <i aria-hidden="true" />}{line}</code>
        ))}
      </div>
      <figcaption aria-live="polite">{captions[mode]}</figcaption>
    </figure>
  );
}

export function StringLoops({ id }: LocaleProps) {
  const playable = useSyncExternalStore(subscribe, supportsAudio, staticFigure);
  const Loop = playable ? "button" : "div";
  const current = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  const silence = useCallback(() => {
    const ctx = current.current;
    current.current = null;
    if (ctx) void ctx.close();
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        silence();
        setPlaying(null);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      silence();
    };
  }, [silence]);

  async function pluck(frequency: number) {
    silence();
    setFailed(false);
    setPlaying(null);
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
      current.current = ctx;
      await ctx.resume();
      if (current.current !== ctx) return;
      const source = ctx.createBufferSource();
      source.buffer = pluckBuffer(ctx, frequency);
      const volume = ctx.createGain();
      volume.gain.value = .16;
      source.connect(volume).connect(ctx.destination);
      source.onended = () => {
        if (current.current !== ctx) return;
        silence();
        setPlaying(null);
      };
      source.start();
      setPlaying(frequency);
    } catch {
      if (current.current !== ctx) return;
      silence();
      setFailed(true);
    }
  }

  return (
    <figure className="note-figure">
      {[82.41, 329.63].map((frequency, i) => {
        const samples = Math.round(48000 / frequency);
        const period = 480 / (i ? 4 : 1);
        return (
          <Loop key={frequency} className="string-loop" data-playing={playing === frequency}
            onClick={playable ? () => pluck(frequency) : undefined}>
            <span>
              <span>{playable && (id ? "Petik " : "Pluck ")}{i ? "E4" : "E2"} · {id ? String(frequency).replace(".", ",") : frequency} Hz</span>
              <span>≈ {samples} {id ? "sampel" : "samples"}</span>
            </span>
            <svg viewBox="0 0 480 64" aria-hidden="true">
              <path d="M0 32h480M1 6v52M120 6v52M240 6v52M360 6v52M479 6v52" stroke="#686158" strokeDasharray="2 4" />
              {Array.from({ length: 480 / period }, (_, n) => (
                <path key={n} transform={`translate(${n * period} 0) scale(${period / 120} 1)`}
                  d="M0 32C10 19 18 8 30 8S50 19 60 32S78 56 90 56S110 45 120 32"
                  stroke="var(--red)" vectorEffect="non-scaling-stroke" strokeWidth="2" fill="none" />
              ))}
            </svg>
          </Loop>
        );
      })}
      {failed && <div role="status">{id ? "Audio tidak tersedia." : "Audio unavailable."}</div>}
      <figcaption>{id
        ? "Sketsa periode pada 48 kHz. Dalam sekitar 12 milidetik, E2 menempuh satu putaran dan E4 empat putaran."
        : "Period sketch at 48 kHz. In about 12 milliseconds, E2 completes one cycle and E4 completes four."}</figcaption>
    </figure>
  );
}
