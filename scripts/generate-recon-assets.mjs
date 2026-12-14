import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "public", "hero.webp");
const OUT_DIR = path.join(ROOT, "public", "recon");

fs.mkdirSync(OUT_DIR, { recursive: true });

const W = 432;
const H = 578;

// Decode original portrait to raw RGBA via ffmpeg (never modifies public/hero.webp)
const rawRgba = execFileSync("ffmpeg", [
  "-v", "error",
  "-i", SRC,
  "-vf", `scale=${W}:${H}`,
  "-f", "rawvideo",
  "-pix_fmt", "rgba",
  "-",
]);

function lumaAt(buf, x, y) {
  const cx = Math.max(0, Math.min(W - 1, x));
  const cy = Math.max(0, Math.min(H - 1, y));
  const o = (cy * W + cx) * 4;
  return (0.2126 * buf[o] + 0.7152 * buf[o + 1] + 0.0722 * buf[o + 2]) / 255;
}

function rgbAt(buf, x, y) {
  const cx = Math.max(0, Math.min(W - 1, x));
  const cy = Math.max(0, Math.min(H - 1, y));
  const o = (cy * W + cx) * 4;
  return [buf[o] / 255, buf[o + 1] / 255, buf[o + 2] / 255];
}

// 1. Estimate background RGB from top/side border samples
let bgR = 0, bgG = 0, bgB = 0, bgCount = 0;
for (let y = 4; y < Math.floor(H * 0.28); y += 2) {
  for (const x of [6, 12, 18, W - 7, W - 13, W - 19]) {
    const [r, g, b] = rgbAt(rawRgba, x, y);
    bgR += r; bgG += g; bgB += b; bgCount++;
  }
}
bgR /= bgCount; bgG /= bgCount; bgB /= bgCount;

// 2. Build foreground subject mask + luma array
const luma = new Float32Array(W * H);
const maskRaw = new Float32Array(W * H);

for (let y = 0; y < H; y++) {
  const ny = y / H;
  for (let x = 0; x < W; x++) {
    const nx = x / W;
    const idx = y * W + x;
    const [r, g, b] = rgbAt(rawRgba, x, y);
    const lv = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    luma[idx] = lv;

    const dr = r - bgR;
    const dg = g - bgG;
    const db = b - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    // Soft elliptical portrait prior to prevent background corners from leaking
    const ex = (nx - 0.5) / 0.46;
    const ey = (ny - 0.54) / 0.50;
    const ellipse = Math.max(0, 1 - Math.pow(ex * ex + ey * ey, 1.8));

    const colorSignal = Math.min(1, Math.max(0, (dist - 0.055) / 0.14));
    // Lower torso fills bottom cleanly
    const torsoPrior = ny > 0.68 && Math.abs(nx - 0.5) < 0.42 ? 0.85 : 0;
    maskRaw[idx] = Math.min(1, Math.max(colorSignal * (0.35 + 0.65 * ellipse), torsoPrior * colorSignal));
  }
}

// Box blur helper (separable) for smooth sculptural depth
function boxBlur(src, radius, passes = 2) {
  let cur = new Float32Array(src);
  let tmp = new Float32Array(W * H);
  for (let p = 0; p < passes; p++) {
    // Horizontal
    for (let y = 0; y < H; y++) {
      let acc = 0;
      const row = y * W;
      for (let x = -radius; x <= radius; x++) {
        acc += cur[row + Math.max(0, Math.min(W - 1, x))];
      }
      const win = radius * 2 + 1;
      for (let x = 0; x < W; x++) {
        tmp[row + x] = acc / win;
        const addX = Math.min(W - 1, x + radius + 1);
        const subX = Math.max(0, x - radius);
        acc += cur[row + addX] - cur[row + subX];
      }
    }
    // Vertical
    for (let x = 0; x < W; x++) {
      let acc = 0;
      for (let y = -radius; y <= radius; y++) {
        acc += tmp[Math.max(0, Math.min(H - 1, y)) * W + x];
      }
      const win = radius * 2 + 1;
      for (let y = 0; y < H; y++) {
        cur[y * W + x] = acc / win;
        const addY = Math.min(H - 1, y + radius + 1);
        const subY = Math.max(0, y - radius);
        acc += tmp[addY * W + x] - tmp[subY * W + x];
      }
    }
  }
  return cur;
}

const maskSmooth = boxBlur(maskRaw, 5, 2);
const lumaMacro = boxBlur(luma, 14, 2);
const lumaMid = boxBlur(luma, 4, 2);

// Compute foreground centroid for anatomical dome prior
let sumX = 0, sumY = 0, sumW = 0;
for (let y = 0; y < Math.floor(H * 0.62); y++) {
  for (let x = 0; x < W; x++) {
    const m = maskSmooth[y * W + x];
    if (m > 0.35) {
      sumX += x * m;
      sumY += y * m;
      sumW += m;
    }
  }
}
const headCx = sumW > 0 ? sumX / sumW / W : 0.5;
const headCy = sumW > 0 ? sumY / sumW / H : 0.34;

// 3. Multi-cue 2.5D relief depth map + Sobel contour map + Obsidian-graded RGBA
const depthGray = Buffer.alloc(W * H);
const edgeGray = Buffer.alloc(W * H);
const maskGray = Buffer.alloc(W * H);
const gradedRgba = Buffer.alloc(W * H * 4);

const depthRaw = new Float32Array(W * H);
for (let y = 0; y < H; y++) {
  const ny = y / H;
  for (let x = 0; x < W; x++) {
    const nx = x / W;
    const idx = y * W + x;
    const m = maskSmooth[idx];

    // Anatomical head dome + nose prominence + shoulder cylinder prior
    const hx = (nx - headCx) / 0.24;
    const hy = (ny - headCy) / 0.25;
    const headDome = Math.max(0, 1 - (hx * hx + hy * hy));
    const headProfile = Math.pow(headDome, 0.65);

    const sx = (nx - 0.5) / 0.42;
    const sy = Math.max(0, (ny - 0.56) / 0.44);
    const torsoDome = Math.max(0, 1 - sx * sx) * Math.min(1, sy * 1.4) * 0.62;

    const structuralDepth = Math.max(headProfile * 0.92, torsoDome);
    // Blend structural prior (72%) + macro/mid shading relief (28%) so dark hair/eyes stay forward
    const relief = structuralDepth * 0.72 + lumaMacro[idx] * 0.16 + lumaMid[idx] * 0.12;

    // Soft bottom fade so shoulders dissolve cleanly into #090B0E
    const bottomFade = ny > 0.86 ? Math.max(0, 1 - (ny - 0.86) / 0.14) : 1;
    depthRaw[idx] = Math.min(1, Math.max(0, relief * m * bottomFade));
  }
}

// Smooth final depth to eliminate jagged edge spikes
const depthFinal = boxBlur(depthRaw, 3, 2);

for (let y = 0; y < H; y++) {
  const ny = y / H;
  for (let x = 0; x < W; x++) {
    const nx = x / W;
    const idx = y * W + x;
    const m = maskSmooth[idx];

    // Sobel edge magnitude on luma
    const tl = lumaAt(rawRgba, x - 1, y - 1);
    const t  = lumaAt(rawRgba, x,     y - 1);
    const tr = lumaAt(rawRgba, x + 1, y - 1);
    const l  = lumaAt(rawRgba, x - 1, y);
    const r  = lumaAt(rawRgba, x + 1, y);
    const bl = lumaAt(rawRgba, x - 1, y + 1);
    const b  = lumaAt(rawRgba, x,     y + 1);
    const br = lumaAt(rawRgba, x + 1, y + 1);
    const gx = -tl - 2 * l - bl + tr + 2 * r + br;
    const gy = -tl - 2 * t - tr + bl + 2 * b + br;
    const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.65) * m;

    depthGray[idx] = Math.round(depthFinal[idx] * 255);
    edgeGray[idx] = Math.round(edge * 255);
    maskGray[idx] = Math.round(m * 255);

    // Cool-obsidian editorial grade with subtle radial vignette
    const [cr, cg, cb] = rgbAt(rawRgba, x, y);
    const bottomFade = ny > 0.84 ? Math.max(0, 1 - (ny - 0.84) / 0.16) : 1;
    const sideFade = Math.min(1, Math.min(nx / 0.08, (1 - nx) / 0.08));
    const alpha = Math.min(1, m * bottomFade * sideFade);
    // Desaturate slightly (cool silver-obsidian tone) so Amber scanner accents pop cleanly
    const lv = luma[idx];
    const mixSat = 0.42;
    const gr = (lv * (1 - mixSat) + cr * mixSat) * 0.96;
    const gg = (lv * (1 - mixSat) + cg * mixSat) * 0.98;
    const gb = (lv * (1 - mixSat) + cb * mixSat) * 1.04;

    const o = idx * 4;
    // Composite against #090B0E (9, 11, 14)
    gradedRgba[o]     = Math.round(Math.min(1, gr) * 255 * alpha + 9  * (1 - alpha));
    gradedRgba[o + 1] = Math.round(Math.min(1, gg) * 255 * alpha + 11 * (1 - alpha));
    gradedRgba[o + 2] = Math.round(Math.min(1, gb) * 255 * alpha + 14 * (1 - alpha));
    gradedRgba[o + 3] = 255;
  }
}

function writeGrayPng(buf, outPath) {
  execFileSync("ffmpeg", [
    "-y", "-v", "error",
    "-f", "rawvideo", "-pix_fmt", "gray", "-s", `${W}x${H}`, "-i", "-",
    "-compression_level", "9",
    outPath,
  ], { input: buf });
}

function writeRgbaWebp(buf, outPath) {
  execFileSync("ffmpeg", [
    "-y", "-v", "error",
    "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-i", "-",
    "-quality", "86",
    outPath,
  ], { input: buf });
}

writeGrayPng(depthGray, path.join(OUT_DIR, "hero-depth.png"));
writeGrayPng(edgeGray, path.join(OUT_DIR, "hero-edges.png"));
writeGrayPng(maskGray, path.join(OUT_DIR, "hero-mask.png"));
writeRgbaWebp(gradedRgba, path.join(OUT_DIR, "hero-graded.webp"));

const manifest = {
  source: "public/hero.webp",
  dimensions: { width: W, height: H },
  headCentroid: { x: Number(headCx.toFixed(3)), y: Number(headCy.toFixed(3)) },
  method: "Reproducible multi-cue estimated 2.5D relief (perimeter background segmentation + anatomical dome prior + multi-scale shading relief + Sobel contour extraction). Not a LiDAR/photogrammetry 3D scan.",
  derivatives: [
    "public/recon/hero-depth.png",
    "public/recon/hero-edges.png",
    "public/recon/hero-mask.png",
    "public/recon/hero-graded.webp",
  ],
};
fs.writeFileSync(path.join(OUT_DIR, "asset-provenance.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("Generated RECON derivative assets:", manifest.derivatives.join(", "));
