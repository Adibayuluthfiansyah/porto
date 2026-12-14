"use client";

import { useEffect, useRef, useState } from "react";

interface DepthDecompositionExpProps {
  separation?: number;
  className?: string;
}

/**
 * Experiment B (Review Gallery):
 * Separates the estimated 2.5D portrait depth map into 6 discrete spatial depth strata
 * along Z so the reviewer can compare layered depth decomposition against the continuous
 * sculptural point cloud (Experiment A).
 */
export default function DepthDecompositionExp({
  separation = 0.22,
  className = "",
}: DepthDecompositionExpProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sepRef = useRef(separation);
  const [error, setError] = useState(false);

  useEffect(() => {
    sepRef.current = separation;
  }, [separation]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let rafId = 0;
    let cleanup = () => {};

    async function run() {
      try {
        const THREE = await import("three");
        if (disposed || !host) return;

        const loadImg = (src: string) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
          });

        const [colorImg, depthImg, maskImg] = await Promise.all([
          loadImg("/recon/hero-graded.webp"),
          loadImg("/recon/hero-depth.png"),
          loadImg("/recon/hero-mask.png"),
        ]);
        if (disposed || !host) return;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        const rect = host.getBoundingClientRect();
        renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, Math.max(1, rect.width) / Math.max(1, rect.height), 0.1, 20);
        camera.position.set(0.45, 0.08, 3.8);
        camera.lookAt(0, 0, 0);

        const w = 128;
        const h = Math.round(w * (colorImg.naturalHeight / colorImg.naturalWidth));
        const off = document.createElement("canvas");
        off.width = w;
        off.height = h;
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) return;

        const getData = (im: HTMLImageElement) => {
          octx.clearRect(0, 0, w, h);
          octx.drawImage(im, 0, 0, w, h);
          return octx.getImageData(0, 0, w, h).data;
        };
        const cData = getData(colorImg);
        const dData = getData(depthImg);
        const mData = getData(maskImg);

        const LAYERS = 6;
        const group = new THREE.Group();
        const meshes: { points: InstanceType<typeof THREE.Points>; layerIdx: number; geo: InstanceType<typeof THREE.BufferGeometry>; mat: InstanceType<typeof THREE.PointsMaterial> }[] = [];

        for (let layer = 0; layer < LAYERS; layer++) {
          const minD = layer / LAYERS;
          const maxD = (layer + 1) / LAYERS;
          const pts: number[] = [];
          const cols: number[] = [];
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const i = (y * w + x) * 4;
              if (mData[i] < 40) continue;
              const d = dData[i] / 255;
              if (d < minD || d > maxD) continue;
              const nx = (x / (w - 1) - 0.5) * 1.65;
              const ny = -(y / (h - 1) - 0.5) * 2.2;
              pts.push(nx, ny, 0);
              const isFront = layer >= LAYERS - 2;
              const r = cData[i] / 255;
              const g = cData[i + 1] / 255;
              const b = cData[i + 2] / 255;
              cols.push(
                isFront ? Math.min(1, r * 0.7 + 0.35) : r,
                isFront ? Math.min(1, g * 0.7 + 0.2) : g,
                isFront ? b * 0.65 : b,
              );
            }
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
          geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
          const mat = new THREE.PointsMaterial({
            size: 0.024,
            vertexColors: true,
            transparent: true,
            opacity: 0.88,
          });
          const points = new THREE.Points(geo, mat);
          group.add(points);
          meshes.push({ points, layerIdx: layer, geo, mat });
        }

        scene.add(group);

        let pointerX = 0.25;
        let smoothX = 0.25;
        const onMove = (e: PointerEvent) => {
          const r = host.getBoundingClientRect();
          if (r.width > 0) pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
        };
        host.addEventListener("pointermove", onMove, { passive: true });

        const tick = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(tick);
          smoothX += (pointerX - smoothX) * 0.06;
          group.rotation.y = smoothX * 0.42;
          const sep = sepRef.current;
          for (const item of meshes) {
            item.points.position.z = (item.layerIdx - (LAYERS - 1) * 0.5) * sep;
          }
          renderer.render(scene, camera);
        };
        rafId = requestAnimationFrame(tick);

        cleanup = () => {
          cancelAnimationFrame(rafId);
          host.removeEventListener("pointermove", onMove);
          for (const m of meshes) {
            m.geo.dispose();
            m.mat.dispose();
          }
          renderer.dispose();
        };
      } catch {
        if (!disposed) setError(true);
      }
    }
    run();
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center font-mono text-xs text-muted-foreground">
        WebGL unavailable for Experiment B
      </div>
    );
  }

  return <div ref={hostRef} className={`h-full w-full ${className}`} />;
}
