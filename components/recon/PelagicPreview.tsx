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

function preparePreview(image: HTMLImageElement): ImageData | null {
  const canvas = document.createElement("canvas");
  const path = new URL(image.currentSrc || image.src).pathname;
  const creed = path.endsWith("/creed-cover-v1.webp");
  const strips = path.endsWith("/posestrip-home-v1.webp");
  const frames = path.endsWith("/posestrip-frames-v1.webp");
  const booth = path.endsWith("/posestrip-booth-v1.webp");
  const dark = path.includes("/riffkernel-");
  const studio = path.endsWith("/riffkernel-studio-v1.webp");
  const archive = path.endsWith("/dashboard-dinsos.webp");
  const invoices = path.endsWith("/inv-lp2.webp");
  const form = path.endsWith("/inv-lp3.webp");
  const dashboard = archive || invoices || form;
  const landing = path.endsWith("/lp-dinsos.webp") || path.endsWith("/inv-lp.webp");
  const width = Math.min(image.naturalWidth, innerWidth <= 600 ? 840 : 1200);
  const height = Math.round(width * image.naturalHeight / image.naturalWidth);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const zoom = invoices ? 1.53 : form ? 1.41 : archive || studio || landing ? 1.12 : 1;
  const focusX = archive ? .45 : invoices ? .405 : .5;
  const focusY = archive ? .45 : invoices ? .43 : form ? .49 : .5;
  ctx.drawImage(image, width * (.5 - focusX * zoom), height * (.5 - focusY * zoom), width * zoom, height * zoom);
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
    if (!hasContent(mark)) return null;
    const result = new ImageData(width, height);
    const stride = mark.width * 4;
    for (let row = 0; row < mark.height; row++) {
      result.data.set(pixels.subarray(row * stride, (row + 1) * stride), ((row + top) * width + left) * 4);
    }
    return result;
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
      const distance = u * u + v * v;
      const contour = heading ? 1 : feather(distance, .79, 1.35);
      const edge = feather(Math.max(Math.abs(u), Math.abs(v)), .9, 1);
      pixels[i + 3] *= contour * edge;
      if (!pixels[i + 3]) continue;
      if (dark) {
        const ink = studio ? 1 - feather(peak, 15, 45) : Math.max(0, Math.min(1, (peak - 25) / 35));
        pixels[i + 3] *= ink;
        if (studio) {
          const gain = 1 + .48 * feather(peak, 100, 238);
          pixels[i] *= gain;
          pixels[i + 1] *= gain;
          pixels[i + 2] *= gain;
        }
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
          const detail = 1 - feather(peak, 44, 110);
          pixels[i + 3] *= lens * (.46 + .54 * detail);
          pixels[i] = 6 + 200 * detail;
          pixels[i + 1] = 17 + 224 * detail;
          pixels[i + 2] = 21 + 211 * detail;
        } else {
          const ink = archive ? feather(low, 198, 230) : feather(low, 172, 226);
          const panel = dashboard ? .52 * feather(distance, .48, 1.16) : 0;
          pixels[i + 3] *= Math.max(ink, panel);
          const blue = Math.min(1, Math.max(0, (b - r - 12) / 60));
          const shade = dashboard ? .065 + .47 * feather(low, 217, 240) : 1;
          const value = shade + (1 - shade) * ink;
          pixels[i] = (250 - 138 * blue) * value;
          pixels[i + 1] = (248 - 45 * blue) * value;
          pixels[i + 2] = (232 + 23 * blue) * value;
        }
      }
    }
  }
  if (dashboard || landing || booth || frames || strips) {
    // Preserve fine strokes when the texture is reduced to the size of the bell.
    const stride = width * 4;
    const neighbors = [-stride, -4, 4, stride];
    for (let i = stride + 4; i < pixels.length - stride - 4; i += 4) {
      if (pixels[i + 3] < 220) continue;
      for (let n = 0; n < neighbors.length; n++) {
        const j = i + neighbors[n];
        if (pixels[j + 3] >= 150) continue;
        pixels[j] = pixels[i];
        pixels[j + 1] = pixels[i + 1];
        pixels[j + 2] = pixels[i + 2];
        pixels[j + 3] = 150;
      }
    }
  }
  if (frames || booth) {
    const header = Math.round(height * .21);
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(frame, 0, 0, 0, header, width, height - header);
    ctx.putImageData(frame, Math.round(width * .11), Math.round(height * .05), 0, 0, Math.round(width * .52), header);
    const adjusted = ctx.getImageData(0, 0, width, height);
    return hasContent(adjusted) ? adjusted : null;
  }
  return hasContent(frame) ? frame : null;
}

function hasContent({ data }: ImageData) {
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 32) return true;
  }
  return false;
}

function paintStill(canvas: HTMLCanvasElement, photo: HTMLCanvasElement, mobile: boolean) {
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
  const glow = ctx.createLinearGradient(505, 0, 945, 0);
  glow.addColorStop(0, "#8ddfd1b0");
  glow.addColorStop(1, "#22616900");
  ctx.strokeStyle = glow;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(485, 275 + i * 29);
    ctx.bezierCurveTo(620, 273 + i * 28, 685, 335 - i * 18, 945, 275 + i * 20);
    ctx.lineWidth = Math.abs(i) < 2 ? 7 : 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(585, 39);
  ctx.bezierCurveTo(300, 32, 45, 72, 45, 290);
  ctx.bezierCurveTo(45, 495, 300, 519, 585, 505);
  ctx.bezierCurveTo(523, 507, 507, 467, 533, 418);
  ctx.bezierCurveTo(487, 410, 478, 337, 516, 297);
  ctx.bezierCurveTo(477, 266, 487, 191, 525, 168);
  ctx.bezierCurveTo(493, 119, 518, 51, 585, 39);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#0c282e";
  ctx.fillRect(0, 0, 1000, 550);
  ctx.save();
  if (mobile) {
    ctx.translate(1000, 0);
    ctx.scale(-1, 1);
  }
  const imageHeight = Math.min(300, 480 * photo.height / photo.width);
  ctx.translate(mobile ? 713 : 287, 275);
  ctx.rotate(mobile ? 0.045 : -0.045);
  ctx.drawImage(photo, -240, -imageHeight / 2, 480, imageHeight);
  ctx.restore();
  const veil = ctx.createRadialGradient(535, 275, 0, 535, 275, 500);
  veil.addColorStop(0, "#8ddfd1ab");
  veil.addColorStop(.29, "#22616935");
  veil.addColorStop(.74, "#08363d20");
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
    const preview = document.createElement("canvas");
    let retry = 0;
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
      cancelAnimationFrame(retry);
      const src = image.currentSrc || image.src;
      if (!renderPreview(src)) {
        retry = requestAnimationFrame(() => {
          if (image.complete && (image.currentSrc || image.src) === src && !renderPreview(src)) showPhoto();
        });
      }
    }
    function renderPreview(src: string) {
      try {
        return drawPreview(src);
      } catch (error) {
        if (error instanceof DOMException) return false;
        throw error;
      }
    }
    function drawPreview(src: string) {
      if (!canvas || !image) return false;
      if (bell) {
        if (!bell.setPhoto(image, time, preparePreview)) return false;
        bell.draw(time, pulse, tiltX, tiltY, mobile, steady, drift);
      } else if (canvas.dataset.mode === "still") {
        if (source !== src) {
          const pixels = preparePreview(image);
          const ctx = preview.getContext("2d");
          if (!pixels || !ctx) return false;
          preview.width = pixels.width;
          preview.height = pixels.height;
          ctx.putImageData(pixels, 0, 0);
          source = src;
        }
        paintStill(canvas, preview, mobile);
      } else return false;
      delete canvas.dataset.failed;
      if (!canvas.dataset.ready) {
        canvas.dataset.ready = "true";
        canvas.dispatchEvent(new Event("preview-ready", { bubbles: true }));
      }
      return true;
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
      cancelAnimationFrame(retry);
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
      if (!canvas.dataset.failed) return bell?.draw(clock, impulse, x, y, phone, paused, drift);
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
      cancelAnimationFrame(retry);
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
      <Image ref={photo} src={src} alt={alt} width={1184} height={740} unoptimized loading="eager" decoding="sync" />
      <canvas ref={surface} width={1000} height={550} aria-hidden="true" />
    </span>
  );
}
