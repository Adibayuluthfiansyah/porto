"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { demoCommit, demoFile, demoOutput } from "@/components/afterimage/demo";
import { Link } from "@/i18n/routing";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

interface ReplayStep {
  tag: "CMD" | "INFO" | "FINDING" | "OK";
  file?: string;
  text: string;
  textId?: string;
}

const SYNTHETIC_FILES = [
  { name: ".env.example", status: "FINDING", note: "line 14" },
  { name: demoFile, status: "FINDING", note: `commit ${demoCommit}` },
  { name: "README.md", status: "CLEAN", note: "0 matches" },
] as const;

const SYNTHETIC_STEPS: ReplayStep[] = [
  { tag: "CMD", text: "CREED · dummy-fixture/" },
  { tag: "INFO", text: "3 example files and their commit history", textId: "3 berkas contoh dan riwayat commit" },
  {
    tag: "FINDING",
    file: ".env.example",
    text: "[FINDING] .env.example:14  DUMMY_KEY=[…]",
  },
  {
    tag: "FINDING",
    file: demoFile,
    text: `[FINDING] commit ${demoCommit}   ${demoFile}:2  ${demoOutput}`,
  },
  {
    tag: "OK",
    file: "README.md",
    text: "[REPORT] 2 findings in the example repository.",
    textId: "[REPORT] 2 temuan di repositori contoh.",
  },
];

export default function CreedExhibit({
  isId,
  compact = false,
}: {
  isId: boolean;
  compact?: boolean;
}) {
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(3);
  const [playing, setPlaying] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(".env.example");
  const hasAutoStarted = useRef(false);

  const effectiveCount = reduced ? SYNTHETIC_STEPS.length : visibleCount;

  useEffect(() => {
    if (reduced) return;
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAutoStarted.current) {
          hasAutoStarted.current = true;
          setPlaying(true);
        }
      },
      { threshold: 0.25 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (reduced || !playing) return;
    if (visibleCount >= SYNTHETIC_STEPS.length) {
      const stopTimer = setTimeout(() => setPlaying(false), 0);
      return () => clearTimeout(stopTimer);
    }
    const timer = setTimeout(() => {
      setVisibleCount((c) => Math.min(SYNTHETIC_STEPS.length, c + 1));
    }, 480);
    return () => clearTimeout(timer);
  }, [playing, visibleCount, reduced]);

  const handleStep = () => {
    setPlaying(false);
    setVisibleCount((c) => (c >= SYNTHETIC_STEPS.length ? 1 : c + 1));
  };

  const handleReplay = () => {
    setVisibleCount(1);
    setPlaying(true);
  };

  const handleSelectFile = (fileName: string) => {
    setSelectedFile((prev) => (prev === fileName ? null : fileName));
    setVisibleCount(SYNTHETIC_STEPS.length);
    setPlaying(false);
  };

  return (
    <div ref={sectionRef} className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className={`tui-pane min-w-0 overflow-hidden ${compact ? "lg:col-span-12" : "lg:col-span-8"}`}>
        <div className="tui-pane-header flex-wrap">
          <div className="flex items-center gap-2">
            <span className="tui-pane-index">[CREED]</span>
            <span className="text-recon-fg">
              {isId ? "CONTOH HASIL AUDIT" : "SAMPLE AUDIT"}
            </span>
          </div>
          {!reduced && (
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={effectiveCount === SYNTHETIC_STEPS.length ? handleReplay : () => setPlaying((p) => !p)}
                className="min-h-8 cursor-pointer border border-recon-border px-2.5 text-recon-fg transition-colors hover:border-recon-amber hover:text-recon-amber"
              >
                {playing ? (isId ? "Jeda" : "Pause") : (isId ? "Putar" : "Play")}
              </button>
              <button
                type="button"
                onClick={handleStep}
                className="min-h-8 cursor-pointer border border-recon-border px-2.5 text-recon-body transition-colors hover:border-recon-amber hover:text-recon-amber"
              >
                {isId ? "Langkah" : "Step"}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="min-h-8 cursor-pointer border border-recon-border px-2.5 text-recon-body transition-colors hover:border-recon-amber hover:text-recon-amber"
              >
                {isId ? "Ulang" : "Replay"}
              </button>
            </div>
          )}
        </div>

        <div className="grid bg-recon-bg md:grid-cols-[13.5rem_minmax(0,1fr)]">
          {/* Synthetic Fixture Tree */}
          <div className="border-b border-recon-border bg-[#141312] p-3 font-mono text-[11px] md:border-r md:border-b-0">
            <p className="mb-2 text-[10px] tracking-wider text-recon-muted uppercase">
              dummy-fixture/
            </p>
            <ul className="space-y-1">
              {SYNTHETIC_FILES.map((file) => {
                const active = selectedFile === file.name;
                return (
                  <li key={file.name}>
                    <button
                      type="button"
                      onClick={() => handleSelectFile(file.name)}
                      aria-pressed={active}
                      className={`flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 px-2 text-left transition-colors ${
                        active
                          ? "bg-recon-elevated text-recon-fg"
                          : "text-recon-body hover:bg-recon-surface hover:text-recon-fg"
                      }`}
                    >
                      <span className="truncate">{file.name}</span>
                      <span
                        className={
                          file.status === "FINDING"
                            ? "shrink-0 text-[10px] text-recon-alert"
                            : "shrink-0 text-[10px] text-recon-ok"
                        }
                      >
                        {file.status === "FINDING" ? "!" : "OK"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Terminal Stream */}
          <div
            aria-live="polite"
            className="min-h-[13.5rem] min-w-0 space-y-2.5 p-4 font-mono text-xs leading-relaxed sm:p-5 sm:text-[13px]"
          >
            {SYNTHETIC_STEPS.slice(0, effectiveCount).map((step, i) => {
              const highlighted = selectedFile && step.file === selectedFile;
              return (
                <p
                  key={i}
                  className={`terminal-output break-all px-2 py-0.5 transition-colors sm:break-words ${
                    highlighted ? "border-l-2 border-recon-amber bg-recon-elevated/70" : ""
                  } ${
                      step.tag === "CMD"
                        ? "text-recon-fg"
                        : step.tag === "FINDING"
                          ? "text-[#FF7A72]"
                          : step.tag === "OK"
                            ? "text-recon-ok"
                            : "text-recon-body"
                  }`}
                >
                  {isId && step.textId ? step.textId : step.text}
                </p>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-recon-border bg-recon-surface px-4 py-2.5 font-mono text-[11px] text-recon-muted">
          <span>
            {isId
              ? "Simulasi ini memakai data contoh. Perangkat Anda tidak dipindai."
              : "This example uses fictional data. It doesn’t scan your device."}
          </span>
          <span className="tabular-nums text-recon-amber">
            {effectiveCount}/{SYNTHETIC_STEPS.length}
          </span>
        </div>
      </div>

      {!compact && (
        <div className="flex min-w-0 flex-col justify-between gap-5 border-t border-recon-border pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
          <div className="space-y-3">
            <p className="font-mono text-xs text-recon-amber">
              {isId ? "ALAT KEAMANAN · CLI RUST" : "SECURITY TOOLING · RUST CLI"}
            </p>
            <h3 className="font-display text-2xl font-medium tracking-tight text-recon-fg">
              CREED
            </h3>
            <p className="text-sm leading-relaxed text-recon-body sm:text-base">
              {isId
                ? "CREED memeriksa berkas konfigurasi dan riwayat commit di repositori publik GitHub untuk menemukan kredensial yang bocor."
                : "CREED checks configuration files and commit history in public GitHub repositories for exposed credentials."}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 border-y border-recon-border py-3.5 font-mono text-xs">
            <div>
              <dt className="text-recon-muted">Runtime</dt>
              <dd className="mt-0.5 text-recon-fg">Rust / Tokio</dd>
            </div>
            <div>
              <dt className="text-recon-muted">{isId ? "Fokus" : "Scope"}</dt>
              <dd className="mt-0.5 text-recon-fg">
                {isId ? "Konfig & Git" : "Configs & Git"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/projects#creed" className="recon-btn-primary">
              {isId ? "Lihat studi kasus" : "Open case study"}
            </Link>
            <a
              href="https://github.com/Hytam-Tech/CREED"
              target="_blank"
              rel="noopener noreferrer"
              className="terminal-link"
            >
              {isId ? "Kode di GitHub" : "View on GitHub"}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
