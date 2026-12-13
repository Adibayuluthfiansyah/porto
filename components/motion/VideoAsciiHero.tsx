"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/routing";
import { ASCII_PORTRAIT_ROWS, type AsciiTone } from "@/lib/ascii-portrait-data";
import SectionBuilder from "./SectionBuilder";
import TerminalShell from "@/components/ide/TerminalShell";

const FINE_RAMP =
  " .`^\",:;Il!i~+_-?][}{1)(|tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const CORRUPT_GLYPHS = "█▓▒░#/%@";

const TONE_CLASS: Record<AsciiTone, string> = {
  s: "",
  p: "font-bold text-pink-dark",
  h: "font-semibold text-white-wash",
  m: "text-muted-olive",
  d: "text-[#343939]",
};

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface VideoAsciiHeroProps {
  firstName: string;
  middleName: string;
  lastName: string;
  isId: boolean;
}

export default function VideoAsciiHero({ firstName, middleName, lastName, isId }: VideoAsciiHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [liveReady, setLiveReady] = useState(false);
  const [paused, setPaused] = useState(false);

  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const showVideo = !reduced;
  const [build, setBuild] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!section || !canvas || !video || reduced || paused) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const sample = document.createElement("canvas");
    const sctx = sample.getContext("2d", { willReadFrequently: true });
    if (!sctx) return;

    let rafId = 0;
    let inView = false;
    let videoFrame = 0;
    let lastVideoTime = -1;
    let lastPaint = -Infinity;
    const schedule = () => {
      if (typeof video.requestVideoFrameCallback === "function") {
        videoFrame = video.requestVideoFrameCallback(draw);
      } else {
        rafId = requestAnimationFrame(draw);
      }
    };
    const stop = () => {
      cancelAnimationFrame(rafId);
      if (videoFrame) video.cancelVideoFrameCallback(videoFrame);
      video.pause();
    };
    let firstFrame = 0;
    let hasDrawn = false;
    let pointerX = 0.5;

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (rect.width > 0) {
        pointerX = (e.clientX - rect.left) / rect.width;
      }
    };

    const draw = (now: number) => {
      if (!inView || document.hidden) return;
      schedule();
      if (!videoFrame && video.currentTime === lastVideoTime) return;
      if (now - lastPaint < 38) return;
      lastPaint = now;
      lastVideoTime = video.currentTime;

      if (video.readyState < 2 || video.videoWidth === 0) return;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const W = Math.max(1, Math.round(rect.width * dpr));
      const H = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }

      const cols = rect.width < 460 ? 70 : 100;
      const rows = Math.max(44, Math.round(cols * (H / W) * 0.61));
      if (sample.width !== cols || sample.height !== rows) {
        sample.width = cols;
        sample.height = rows;
      }

      // Proportional contain-fit portrait (zero cropping of head, hair, or shoulders)
      sctx.fillStyle = "#000000";
      sctx.fillRect(0, 0, cols, rows);
      const vr = video.videoWidth / video.videoHeight;
      const charRatio = (W / cols) / (H / rows);
      let drawRows = Math.min(rows - 1, Math.round(rows * 0.94));
      let drawCols = Math.round((drawRows * vr) / charRatio);
      if (drawCols > cols - 2) {
        drawCols = cols - 2;
        drawRows = Math.min(rows - 1, Math.round((drawCols * charRatio) / vr));
      }
      const offX = Math.round((cols - drawCols) / 2);
      const offY = Math.max(1, rows - drawRows);

      sctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight, offX, offY, drawCols, drawRows);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      const lumaAt = (gx: number, gy: number) => {
        const cx = Math.max(0, Math.min(cols - 1, gx));
        const cy = Math.max(0, Math.min(rows - 1, gy));
        const o = (cy * cols + cx) * 4;
        return (0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2]) / 255;
      };
      const bgLeft = (lumaAt(offX + 2, offY + 2) + lumaAt(offX + 4, offY + 5)) * 0.5;
      const bgRight = (lumaAt(offX + drawCols - 3, offY + 2) + lumaAt(offX + drawCols - 5, offY + 5)) * 0.5;

      ctx.clearRect(0, 0, W, H);
      const cw = W / cols;
      const ch = H / rows;
      ctx.font = `500 ${Math.max(7, Math.floor(ch))}px monospace`;
      ctx.textBaseline = "top";

      const rimBias = (pointerX - 0.5) * 0.06;
      const SHADOW_RAMP = ".:;-~+=";
      if (!firstFrame) firstFrame = now;
      const decodeP = Math.min(1, (now - firstFrame) / 950);
      const scanCutRow = offY + Math.floor(decodeP * drawRows);

      const sliceActive = now - firstFrame > 950 && now - firstFrame < 1010;
      const sliceRowA = offY + Math.floor(drawRows * 0.28);
      const sliceRowB = offY + Math.floor(drawRows * 0.54);
      const sliceRowC = offY + Math.floor(drawRows * 0.74);

      for (let y = offY; y < offY + drawRows; y++) {
        const isSliceRow = sliceActive && (y === sliceRowA || y === sliceRowB || y === sliceRowC);
        const rowShiftX = isSliceRow ? (y === sliceRowB ? -cw * 2.4 : cw * 2.6) : 0;

        for (let x = offX; x < offX + drawCols; x++) {
          const v = lumaAt(x, y);
          const relX = (x - offX) / drawCols;
          const relY = (y - offY) / drawRows;
          const bgEst = bgLeft * (1 - relX) + bgRight * relX;
          const diff = v - bgEst;

          const isDarkSubject = diff < -0.024 && relY > 0.08 && relX > 0.03 && relX < 0.96;
          const brightFloor = relY < 0.42 && relX < 0.36 ? 0.075 : 0.042;
          const isBrightSubject = diff > brightFloor && !(relX > 0.90 && v < 0.20);
          if (!isBrightSubject && !isDarkSubject) continue;

          if (decodeP < 1 && y > scanCutRow) {
            const hash = (x * 13 + y * 31 + Math.floor(now / 60)) % CORRUPT_GLYPHS.length;
            ctx.fillStyle = y <= scanCutRow + 3 ? "#FF2E55" : "#222727";
            ctx.fillText(CORRUPT_GLYPHS[hash], x * cw, y * ch);
            continue;
          }

          if (isDarkSubject && !isBrightSubject) {
            const depth = Math.min(1, Math.abs(diff) / Math.max(0.04, bgEst));
            const sIdx = Math.min(
              SHADOW_RAMP.length - 1,
              Math.max(0, Math.floor(depth * (SHADOW_RAMP.length - 1))),
            );
            ctx.fillStyle = isSliceRow
              ? "#FF2E55"
              : depth > 0.55
                ? "#525858"
                : "#313637";
            ctx.fillText(SHADOW_RAMP[sIdx], x * cw + rowShiftX, y * ch);
            continue;
          }

          const vg = Math.pow(v, 0.86);
          const idx = Math.min(
            FINE_RAMP.length - 1,
            Math.max(1, Math.floor(vg * (FINE_RAMP.length - 1))),
          );
          const chOut = FINE_RAMP[idx];

          const nextV = x < offX + drawCols - 2 ? lumaAt(x + 2, y) : v;
          const isProfileRim =
            relX > 0.54 + rimBias &&
            relY > 0.16 &&
            relY < 0.68 &&
            v > 0.34 &&
            nextV < bgEst + 0.04;

          const scanBand = Math.abs(relY - (video.currentTime * 0.24) % 1);
          if (isProfileRim || isSliceRow || (scanBand < 0.014 && v > 0.21)) {
            ctx.fillStyle = "#FF2E55";
          } else if (v > 0.56) {
            ctx.fillStyle = "#F2F1EC";
          } else if (v > 0.25) {
            ctx.fillStyle = "#adb3af";
          } else {
            ctx.fillStyle = "#656c69";
          }
          ctx.fillText(chOut, x * cw + rowShiftX, y * ch);
        }
      }

      if (decodeP > 0.02 && decodeP < 0.98) {
        ctx.fillStyle = "#D9163B";
        ctx.fillRect(0, scanCutRow * ch, W, 2);
      }

      if (!hasDrawn) {
        hasDrawn = true;
        setLiveReady(true);
      }
    };

    const start = () => {
      if (!inView || document.hidden) return;
      cancelAnimationFrame(rafId);
      if (videoFrame) video.cancelVideoFrameCallback(videoFrame);
      video.play().catch(() => {});
      schedule();
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) {
          start();
        } else {
          stop();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    video.addEventListener("loadeddata", start);
    document.addEventListener("visibilitychange", onVisibility);
    section.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      stop();
      io.disconnect();
      video.removeEventListener("loadeddata", start);
      document.removeEventListener("visibilitychange", onVisibility);
      section.removeEventListener("pointermove", onPointerMove);
    };
  }, [paused, reduced, build]);

  return (
    <section
      id="whoami"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="bg-ink"
    >
      <SectionBuilder replay={build}>
        <div className="site-container grid items-center gap-x-5 pt-4 pb-6 sm:pt-7 sm:pb-9 md:grid-cols-[1.05fr_1fr] lg:pt-9">
          <div className="min-w-0">
            <div className="mb-4 flex min-h-11 items-center justify-between gap-2 font-mono text-xs text-reading">
              <p><span className="text-pink-dark">adibayu@tty1</span>:~$ whoami</p>
              {!reduced && (
                <button type="button" className="min-h-11 cursor-pointer text-muted-olive hover:text-pink-dark" onClick={() => {
                  setBuild((value) => value + 1);
                  setPaused(false);
                }}>
                  ↻ {isId ? "Rakit ulang" : "Rebuild"}
                </button>
              )}
            </div>
            <h1 id="hero-heading" data-build="type" className="operator-name">
              <span data-part className="block w-fit">{firstName} </span>
              <span data-part className="block w-fit">{middleName} </span>
              <span data-part className="block w-fit text-[#a5aaa7]">
                {lastName}
                <span aria-hidden="true" className="terminal-caret ml-2 inline-block h-[0.085em] w-[0.36em] bg-pink align-baseline" />
              </span>
            </h1>
            <div data-build="bio">
              <p data-part className="mt-4 w-fit text-lg font-semibold text-white-wash">
                Full-stack developer <span className="ml-1 font-mono text-xs font-normal text-muted-olive">/ Pontianak</span>
              </p>
              <p data-part className="mt-3 max-w-[43ch] text-base leading-relaxed text-reading sm:text-lg">
                {isId
                  ? "Saya membangun aplikasi web untuk instansi dan bisnis lokal, serta meneliti keamanan web."
                  : "I build web apps for public offices and local businesses, and research web security."}
              </p>
            </div>
            <div data-build="links" className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-x-6">
              <Link data-part href="/projects#posestrip" className="terminal-action">
                {isId ? "Lihat proyek PoseStrip" : "View the PoseStrip project"}
                <span aria-hidden="true">→</span>
              </Link>
              <Link data-part href="/contact" className="terminal-link">
                {isId ? "Hubungi saya" : "Get in touch"}
              </Link>
            </div>
          </div>

          <figure data-build="ascii" className="relative mt-3 flex min-w-0 flex-col self-stretch md:mt-0">
            <figcaption className="absolute inset-x-0 top-0 z-10 flex min-h-11 items-center justify-end gap-4 font-mono text-xs text-muted-olive">
              <span aria-hidden="true">~/portrait.ascii</span>
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPaused((value) => !value)}
                  className="min-h-11 cursor-pointer px-1 text-white-wash hover:text-pink-dark"
                >
                  {!paused
                    ? (isId ? "Jeda" : "Pause")
                    : (isId ? "Lanjut" : "Resume")}
                </button>
              )}
            </figcaption>
            <div className="portrait-feed relative h-[min(68vw,24rem)] flex-1 overflow-hidden max-md:flex-none md:min-h-[27rem]" role="img" aria-label={isId ? "Potret ASCII Adibayu" : "ASCII portrait of Adibayu"}>
              <pre aria-hidden="true" className={`absolute inset-x-0 bottom-0 overflow-hidden text-center font-mono text-[clamp(3px,1.16vw,5px)] leading-none select-none ${showVideo && liveReady ? "opacity-0" : ""}`}>
                {ASCII_PORTRAIT_ROWS.map((row, rowIndex) => (
                  <span key={rowIndex} className="block whitespace-pre">
                    {row.map(([tone, text], segmentIndex) => tone === "s"
                      ? text
                      : <span key={segmentIndex} className={TONE_CLASS[tone]}>{text}</span>)}
                  </span>
                ))}
              </pre>
              {showVideo && (
                <>
                  <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity ${liveReady ? "" : "opacity-0"}`} />
                  <video ref={videoRef} src="/hero-motion.webm" loop muted playsInline preload="none" className="hidden" />
                </>
              )}
              <div key={build} aria-hidden="true" className="terminal-scan pointer-events-none absolute inset-0" />
            </div>
          </figure>

          <div data-build="shell" id="shell" className="mt-5 min-w-0 scroll-mt-24 border-y border-dark-border md:col-span-2 md:mt-9">
            <TerminalShell />
          </div>
        </div>
      </SectionBuilder>
    </section>
  );
}
