import Image from "next/image";
import { useEffect, useRef, type RefObject } from "react";
import { createBell } from "./pelagic";

type Bell = ReturnType<typeof createBell>;
export type BellFrame = Bell["draw"];

function feather(distance: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (end - distance) / (end - start)));
  return t * t * (3 - 2 * t);
}

function stripMask(x: number, y: number) {
  return feather(x * x * x * x + y * y * y * y, .36, 1.12);
}

function preparePreview(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  const creed = image.currentSrc.endsWith("/creed-cover-v1.webp");
  const strips = image.currentSrc.endsWith("/posestrip-home-v1.webp");
  const frames = image.currentSrc.endsWith("/posestrip-frames-v1.webp");
  const booth = image.currentSrc.endsWith("/posestrip-booth-v1.webp");
  const dark = image.currentSrc.includes("/riffkernel-");
  const width = Math.min(image.naturalWidth, innerWidth <= 600 ? 840 : 1200);
  const height = Math.round(width * image.naturalHeight / image.naturalWidth);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return image;
  ctx.drawImage(image, 0, 0, width, height);
  if (creed) {
    // Only the wordmark survives the mask. Match crop edges to pixel centres.
    const left = Math.ceil(.18 * width - .5);
    const right = Math.floor(.845 * width - .5) + 1;
    const top = Math.ceil(.34 * height - .5);
    const mark = ctx.getImageData(left, top, right - left, height - 2 * top);
    const pixels = mark.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const peak = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      pixels[i + 3] *= Math.max(0, Math.min(1, (peak - 25) / 35));
    }
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(mark, left, top);
    return canvas;
  }
  const frame = ctx.getImageData(0, 0, width, height);
  const pixels = frame.data;
  for (let y = 0; y < height; y++) {
    const v = (2 * y + 1) / height - 1;
    for (let x = 0; x < width; x++) {
      const u = (2 * x + 1) / width - 1;
      const i = (y * width + x) * 4;
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
      const peak = Math.max(r, g, b);
      const heading = (frames || booth) && v < -.58;
      const contour = heading ? 1 : feather(u * u + v * v, .79, 1.35);
      const edge = feather(Math.max(Math.abs(u), Math.abs(v)), .9, 1);
      pixels[i + 3] *= contour * edge;
      if (!pixels[i + 3]) continue;
      if (dark) {
        const ink = Math.max(0, Math.min(1, (peak - 25) / 35));
        pixels[i + 3] *= ink;
      } else {
        const low = Math.min(r, g, b);
        if (strips && u > .15) {
          pixels[i + 3] *= Math.max(
            stripMask((u + .04 * v - .27) / .084, (v + .13) / .38),
            stripMask((u - .53) / .115, (v + .14) / .49),
            stripMask((u + .05 * v - .8) / .103, (v + .04) / .41),
          );
        } else if (frames && v > -.06) {
          const column = Math.round((u + .708) / .473);
          pixels[i + 3] *= stripMask((u + .708 - column * .473) / .115, (v - .51) / .54);
        } else if (booth && u > -.92 && u < .12 && v > -.38 && v < .95) {
          const lens = stripMask((u + .4) / .5, (v - .28) / .64);
          pixels[i + 3] *= lens * (1 - feather(peak, 44, 110));
          pixels[i] = 206;
          pixels[i + 1] = 241;
          pixels[i + 2] = 232;
        } else {
          pixels[i + 3] *= feather(low, 141, 205);
          const blue = Math.min(1, Math.max(0, (b - r - 12) / 60));
          pixels[i] = 250 - 138 * blue;
          pixels[i + 1] = 248 - 45 * blue;
          pixels[i + 2] = 232 + 23 * blue;
        }
      }
    }
  }
  if (frames || booth) {
    const header = Math.round(height * .21);
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(frame, 0, 0, 0, header, width, height - header);
    ctx.putImageData(frame, Math.round(width * .11), Math.round(height * .05), 0, 0, Math.round(width * .52), header);
  } else {
    ctx.putImageData(frame, 0, 0);
  }
  return canvas;
}

type Preview = HTMLCanvasElement | HTMLImageElement;

function paintStill(canvas: HTMLCanvasElement, photo: Preview, mobile: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / 1000, height / 550);
  if (mobile) {
    ctx.translate(1000, 0);
    ctx.scale(-1, 1);
  }
  ctx.beginPath();
  ctx.moveTo(825, 100);
  ctx.bezierCurveTo(510, -75, 30, 55, 30, 290);
  ctx.bezierCurveTo(30, 500, 540, 595, 845, 435);
  ctx.bezierCurveTo(730, 350, 770, 185, 825, 100);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#0c282e";
  ctx.fillRect(0, 0, 1000, 550);
  ctx.save();
  if (mobile) {
    ctx.translate(1000, 0);
    ctx.scale(-1, 1);
  }
  const imageHeight = Math.min(390, 680 * photo.height / photo.width);
  ctx.translate(mobile ? 587 : 413, 275);
  ctx.rotate(mobile ? 0.085 : -0.085);
  ctx.drawImage(photo, -340, -imageHeight / 2, 680, imageHeight);
  ctx.restore();
  const veil = ctx.createRadialGradient(420, 275, 110, 420, 275, 395);
  veil.addColorStop(0, "#08363d20");
  veil.addColorStop(1, "#226169ce");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 1000, 550);
  ctx.strokeStyle = "#8ddfd1";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export default function PelagicPreview({ src, alt, frame: frameRef }: {
  src: string;
  alt: string;
  frame: RefObject<BellFrame | null>;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const canvas = surface.current;
    const image = photo.current;
    if (!canvas || !image) return;
    let bell: Bell | undefined;
    let source = "";
    let preview: Preview;
    let time = 0, pulse = 0, tiltX = 0, tiltY = 0, drift = 0;
    let steady = true;
    let mobile = innerWidth <= 910;
    let lastWidth = 0;
    const resize = () => {
      lastWidth = canvas.clientWidth;
      mobile = innerWidth <= 910;
      const width = Math.min(1440, Math.ceil(lastWidth * Math.min(mobile ? 1.6 : 2, devicePixelRatio)));
      if (width && (bell || width !== canvas.width)) {
        const height = Math.round(width * 0.55);
        if (bell) bell.resize(width, height);
        else {
          canvas.width = width;
          canvas.height = height;
        }
      }
      refresh();
    };
    function refresh() {
      if (!canvas || !image || !image.complete || !image.naturalWidth) return;
      if (!bell && canvas.dataset.mode !== "still") return;
      if (bell) {
        bell.setPhoto(image, time, preparePreview);
        bell.draw(time, pulse, tiltX, tiltY, mobile, steady, drift);
      } else {
        if (source !== image.currentSrc) {
          source = image.currentSrc;
          preview = preparePreview(image);
        }
        paintStill(canvas, preview, mobile);
      }
      delete canvas.dataset.failed;
      if (!canvas.dataset.ready) {
        canvas.dataset.ready = "true";
        canvas.dispatchEvent(new Event("preview-ready", { bubbles: true }));
      }
    }
    const showPhoto = () => {
      delete canvas.dataset.ready;
      canvas.dataset.failed = "true";
      canvas.dispatchEvent(new Event("preview-ready", { bubbles: true }));
    };
    const init = () => {
      const context = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
      if (context) {
        try {
          bell = createBell(canvas, context);
        } catch {
          showPhoto();
          return;
        }
        canvas.dataset.mode = "webgl";
      } else {
        canvas.dataset.mode = "still";
      }
      resize();
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      bell?.dispose();
      bell = undefined;
      showPhoto();
    };
    frameRef.current = (clock, impulse, x, y, phone, paused, offset) => {
      drift = offset;
      time = clock;
      pulse = impulse;
      tiltX = x;
      tiltY = y;
      steady = paused;
      bell?.draw(clock, impulse, x, y, phone, paused, drift);
    };
    let startup = requestAnimationFrame(() => {
      startup = requestAnimationFrame(init);
    });
    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth !== lastWidth || mobile !== (innerWidth <= 910)) resize();
    });
    observer.observe(canvas);
    image.addEventListener("load", refresh);
    image.addEventListener("error", showPhoto);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", init);
    return () => {
      cancelAnimationFrame(startup);
      frameRef.current = null;
      observer.disconnect();
      image.removeEventListener("load", refresh);
      image.removeEventListener("error", showPhoto);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", init);
      bell?.dispose();
    };
  }, [frameRef]);

  return (
    <span className="preview-window">
      <Image ref={photo} src={src} alt={alt} width={1184} height={740} unoptimized loading="eager" />
      <canvas ref={surface} width={1000} height={550} aria-hidden="true" />
    </span>
  );
}
