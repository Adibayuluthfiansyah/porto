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
  const banner = path.endsWith("/riffkernel-banner-v1.webp");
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
  const zoom = invoices ? 1.26 : form ? 1.22 : studio ? 1.17 : archive || landing ? 1.12 : 1;
  const focusX = archive ? .45 : invoices ? .45 : .5;
  const focusY = archive ? .45 : invoices ? .41 : form ? .43 : studio ? .45 : .5;
  ctx.drawImage(image, width * (.5 - focusX * zoom), height * (.5 - focusY * zoom), width * zoom, height * zoom);
  if (creed) {
    // Exclude the cover's corner marks and the stripe below the wordmark.
    const left = Math.ceil(.18 * width - .5);
    const right = Math.floor(.845 * width - .5) + 1;
    const top = Math.ceil(.34 * height - .5);
    const bottom = Math.floor(.636 * height - .5) + 1;
    const mark = ctx.getImageData(left, top, right - left, bottom - top);
    const pixels = mark.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const peak = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      pixels[i + 3] *= 1 - feather(peak, 60, 100);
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
      if (studio || banner) {
        const ink = studio ? 1 - feather(peak, 15, 45) : 1 - feather(peak, 48, 85);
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

const stillRoots = (mobile: boolean) => Array.from({ length: 5 }, (_, i) => {
  const offset = i - 2;
  const x = .48 + offset * offset * .013;
  return { x: mobile ? 1 - x : x, y: .5 + offset * .144 };
});
const desktopRoots = stillRoots(false);
const phoneRoots = stillRoots(true);

function paintStill(canvas: HTMLCanvasElement, photo: HTMLCanvasElement, mobile: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.scale(width / 1000, height / 550);
  if (mobile) {
    ctx.translate(1000, 0);
    ctx.scale(-1, 1);
  }
  // The five groups meet the same attachment points as the navigation currents.
  const glow = ctx.createLinearGradient(470, 0, mobile ? 870 : 945, 0);
  glow.addColorStop(0, "#8ddfd183");
  glow.addColorStop(.48, "#4cb8c35c");
  glow.addColorStop(1, "#22616900");
  ctx.strokeStyle = glow;
  for (let i = 0; i < 5; i++) {
    const y = 550 * desktopRoots[i].y;
    const bend = (i - 2) * 34;
    for (let j = -4; j <= 4; j++) {
      ctx.beginPath();
      ctx.moveTo(425, y + j * 5);
      ctx.bezierCurveTo(547, y + j * 7, 609, y + bend * .38 + j * 3, 710, y + j * 4);
      ctx.quadraticCurveTo(806, y - bend * .44 + j * 6, 950, y + j * 5);
      ctx.lineWidth = j === 0 ? 2 : .9;
      ctx.stroke();
    }
  }
  const rear = new Path2D("M465 34 Q679 30 621 102 Q727 125 670 186 Q743 224 693 274 Q742 331 662 369 Q718 446 612 449 Q645 509 473 514 Z");
  const depth = ctx.createLinearGradient(489, 0, 704, 0);
  depth.addColorStop(0, "#0713161f");
  depth.addColorStop(.75, "#22616948");
  depth.addColorStop(1, "#8ddfd156");
  ctx.fillStyle = depth;
  ctx.fill(rear);
  ctx.strokeStyle = "#71dedc50";
  ctx.stroke(rear);
  ctx.save();
  ctx.clip(rear);
  ctx.strokeStyle = "#78ebf022";
  for (let i = -16; i <= 16; i++) {
    const v = Math.sin(i * Math.PI / 32);
    ctx.beginPath();
    ctx.moveTo(480, 275 + v * 236);
    ctx.bezierCurveTo(560, 290 + v * 198, 682, 240 + v * 288, 720, 282 + v * 170);
    ctx.stroke();
  }
  ctx.restore();

  const folds = ctx.createLinearGradient(457, 0, 810, 0);
  folds.addColorStop(0, "#86edf064");
  folds.addColorStop(.52, "#58d1d341");
  folds.addColorStop(1, "#58d1d300");
  ctx.fillStyle = ctx.strokeStyle = folds;
  for (let i = -1; i <= 1; i++) {
    const arm = new Path2D();
    for (let n = 0; n <= 160; n++) {
      const t = 1 - Math.abs(n - 80) / 80;
      const wave = Math.sin(t * 13 + 2 * i);
      const y = 275 + 53 * i * (1 - t) + wave * 25;
      const side = n < 80 ? 1 : -1;
      const curl = t * 34 + 2 * i + side;
      const width = (1 - t) * (25 + 10 * Math.sin(curl) + 6 * Math.sin(curl * 1.7));
      arm.lineTo(440 + (365 - 26 * i) * t + width * .25 * wave, y + side * width);
    }
    arm.closePath();
    ctx.fill(arm);
    ctx.lineWidth = 1.8;
    ctx.stroke(arm);
    ctx.save();
    ctx.clip(arm);
    for (let k = 0; k < 12; k++) {
      ctx.translate(0, 2);
      ctx.lineWidth = .8;
      ctx.stroke(arm);
    }
    ctx.restore();
  }

  const shell = new Path2D("M611 32 C304 6 82 83 82 275 C82 451 309 547 617 516 C559 496 562 459 536 439 Q462 374 529 343 C501 320 449 294 515 241 Q457 200 543 149 C505 110 580 97 611 32Z");
  ctx.save();
  ctx.clip(shell);
  const tissue = ctx.createLinearGradient(0, 29, 0, 519);
  tissue.addColorStop(0, "#6bd8d8d9");
  tissue.addColorStop(.14, "#18515ac7");
  tissue.addColorStop(.43, "#0c282ee8");
  tissue.addColorStop(.64, "#0b2229ef");
  tissue.addColorStop(.92, "#1d5a60d6");
  tissue.addColorStop(1, "#7adbdce0");
  ctx.fillStyle = tissue;
  ctx.fill(shell);
  for (let i = -38; i <= 38; i++) {
    const v = Math.sin(i * Math.PI / 76);
    const offset = 8 * Math.sin(i * 2.8);
    ctx.beginPath();
    ctx.moveTo(76, 275 + v * 43);
    ctx.bezierCurveTo(131, 235 + v * 221 + offset, 315, 304 + v * 187, 650, 266 + v * 262 + offset);
    ctx.strokeStyle = i % 5 === 0 ? "#73dce048" : "#86edf026";
    ctx.lineWidth = i % 5 === 0 ? 2.3 : 1;
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(297, 275);
  if (mobile) ctx.scale(-1, 1);
  ctx.rotate(mobile ? .075 : -.075);
  const imageHeight = Math.min(235, 375 * photo.height / photo.width);
  ctx.drawImage(photo, -187.5, -imageHeight / 2, 375, imageHeight);
  ctx.restore();

  const rim = ctx.createLinearGradient(430, 0, 564, 0);
  rim.addColorStop(0, "#8ddfd100");
  rim.addColorStop(.55, "#8ddfd17f");
  rim.addColorStop(1, "#8ddfd1c0");
  ctx.strokeStyle = rim;
  for (let i = -12; i <= 12; i++) {
    const v = Math.sin(i * Math.PI / 24);
    ctx.beginPath();
    ctx.moveTo(430, 275 + v * 213);
    ctx.quadraticCurveTo(487, 275 + v * 263, 614, 275 + v * 219);
    ctx.lineWidth = i % 3 ? 1 : 2.5;
    ctx.stroke();
  }
  ctx.lineJoin = "round";
  for (let width = 60; width >= 4; width -= 4) {
    ctx.lineWidth = width;
    ctx.strokeStyle = width === 4 ? "#8ddfd1d1" : width <= 24 ? "#69e9ed14" : "#69e9ed06";
    ctx.stroke(shell);
  }
  ctx.restore();
  ctx.restore();
  return true;
}

export default function PelagicPreview({ src, alt, frame: frameRef }: {
  src: string;
  alt: string;
  frame: RefObject<BellFrame | null>;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const canvas = surface.current;
    const still = fallback.current;
    const image = photo.current;
    if (!canvas || !image || !still) return;
    let bell: Bell | undefined;
    let source = "";
    const preview = document.createElement("canvas");
    let retry = 0;
    let time = 0, pulse = 0, tiltX = 0, tiltY = 0, drift = 0;
    let steady = true;
    let mobile = innerWidth <= 910;
    let lastWidth = 0;
    let targetWidth = 1000;
    const resize = () => {
      lastWidth = canvas.clientWidth;
      mobile = innerWidth <= 910;
      const width = Math.min(1440, Math.ceil(lastWidth * Math.min(mobile ? 1.6 : 2, devicePixelRatio)));
      if (width) {
        targetWidth = width;
        bell?.resize(width, Math.round(width * .55));
      }
      refresh();
    };
    function refresh() {
      if (!canvas || !image || !image.complete || !image.naturalWidth) return;
      if (!canvas.dataset.mode) return;
      cancelAnimationFrame(retry);
      const src = image.currentSrc || image.src;
      if (!renderPreview(src)) {
        retry = requestAnimationFrame(() => {
          if (!image.complete || (image.currentSrc || image.src) !== src) return;
          if (renderPreview(src)) return;
          if (bell && renderPreview(src, true)) return;
          showPhoto();
        });
      }
    }
    function renderPreview(src: string, useStill = !bell) {
      try {
        return useStill ? showStill(src) : drawPreview();
      } catch (error) {
        if (error instanceof DOMException) return false;
        throw error;
      }
    }
    function drawPreview() {
      if (!canvas || !image || !still || !bell) return false;
      if (!bell.setPhoto(image, time, preparePreview)) return false;
      bell.draw(time, pulse, tiltX, tiltY, mobile, steady, drift);
      delete still.dataset.ready;
      delete canvas.dataset.photo;
      delete canvas.dataset.failed;
      if (!canvas.dataset.ready) {
        canvas.dataset.ready = "true";
        canvas.dispatchEvent(new Event("preview-ready", { bubbles: true }));
      }
      return true;
    }
    const showPhoto = () => {
      delete still.dataset.ready;
      canvas.dataset.photo = "true";
      delete canvas.dataset.ready;
      canvas.dataset.failed = "true";
      canvas.dispatchEvent(new Event("preview-ready", { bubbles: true }));
    };
    // A canvas that acquired WebGL cannot switch to a 2D context.
    const showStill = (src: string) => {
      if (!image.complete || !image.naturalWidth) return false;
      const ctx = preview.getContext("2d");
      if (!ctx) return false;
      if (source !== src) {
        let pixels: ImageData | null = null;
        try {
          pixels = preparePreview(image);
        } catch (error) {
          if (!(error instanceof DOMException)) throw error;
        }
        if (pixels) {
          preview.width = pixels.width;
          preview.height = pixels.height;
          ctx.putImageData(pixels, 0, 0);
        } else {
          // Embedded browsers can allow drawing but block pixel readback.
          preview.width = Math.min(840, image.naturalWidth);
          preview.height = Math.round(preview.width * image.naturalHeight / image.naturalWidth);
          ctx.save();
          ctx.scale(preview.width, preview.height);
          ctx.drawImage(image, 0, 0, 1, 1);
          ctx.globalCompositeOperation = "destination-in";
          const mask = ctx.createRadialGradient(.5, .5, .28, .5, .5, .5);
          mask.addColorStop(0, "#000");
          mask.addColorStop(1, "transparent");
          ctx.fillStyle = mask;
          ctx.fillRect(0, 0, 1, 1);
          ctx.restore();
        }
        source = src;
      }
      if (still.width !== targetWidth) {
        still.width = targetWidth;
        still.height = Math.round(targetWidth * .55);
      }
      if (!paintStill(still, preview, mobile)) return false;
      delete canvas.dataset.photo;
      delete canvas.dataset.ready;
      canvas.dataset.failed = "true";
      still.dataset.ready = "true";
      canvas.dispatchEvent(new Event("preview-ready", { bubbles: true }));
      return true;
    };
    const init = () => {
      try {
        const context = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
        if (context) bell = createBell(canvas, context);
      } catch {
        bell = undefined;
      }
      canvas.dataset.mode = bell ? "webgl" : "still";
      resize();
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(retry);
      bell?.dispose();
      bell = undefined;
      canvas.dataset.mode = "still";
      refresh();
    };
    frameRef.current = (clock, impulse, x, y, phone, paused, offset) => {
      drift = offset;
      time = clock;
      pulse = impulse;
      tiltX = x;
      tiltY = y;
      steady = paused;
      if (!canvas.dataset.failed) return bell?.draw(clock, impulse, x, y, phone, paused, drift);
      if (still.dataset.ready) return phone ? phoneRoots : desktopRoots;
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
      <canvas ref={surface} className="bell-surface" width={1000} height={550} aria-hidden="true" />
      <canvas ref={fallback} className="bell-still" data-mode="still" width={1} height={1} aria-hidden="true" />
    </span>
  );
}
