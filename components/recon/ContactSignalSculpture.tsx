"use client";

import { useEffect, useRef, useState } from "react";
import SignalFieldCanvas from "./SignalFieldCanvas";

/**
 * Bespoke Three.js 3D Signal Convergence Sculpture for /contact.
 * Renders concentric 3D orbital signal rings and 1,600 phosphor telemetry particles
 * streaming toward the pointer/focal origin, with automatic 2D SignalFieldCanvas fallback
 * on mobile, reduced motion, or WebGL context loss.
 */
export default function ContactSignalSculpture() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 767px)").matches
    ) {
      const id = requestAnimationFrame(() => setFallback(true));
      return () => cancelAnimationFrame(id);
    }

    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let rafId = 0;
    let cleanup = () => {};

    async function mount() {
      try {
        const THREE = await import("three");
        if (disposed || !host) return;

        const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);

        let cachedRect = host.getBoundingClientRect();
        const w = Math.max(1, cachedRect.width);
        const h = Math.max(1, cachedRect.height);
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const onLost = (e: Event) => {
          e.preventDefault();
          setFallback(true);
        };
        renderer.domElement.addEventListener("webglcontextlost", onLost);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 30);
        camera.position.set(0, 0, 5.2);

        const group = new THREE.Group();
        group.position.x = 1.1;

        // Concentric 3D orbital signal rings
        const ringRadii = [1.05, 1.55, 2.05];
        const rings: InstanceType<typeof THREE.Mesh>[] = [];
        const geos: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const mats: InstanceType<typeof THREE.Material>[] = [];

        ringRadii.forEach((r, idx) => {
          const rg = new THREE.TorusGeometry(r, 0.0045, 8, 96);
          const rm = new THREE.MeshBasicMaterial({
            color: idx === 1 ? 0xf5a623 : 0x232832,
            transparent: true,
            opacity: idx === 1 ? 0.38 : 0.6,
          });
          const mesh = new THREE.Mesh(rg, rm);
          mesh.rotation.x = Math.PI * (0.18 + idx * 0.14);
          mesh.rotation.y = Math.PI * (idx * 0.22);
          group.add(mesh);
          rings.push(mesh);
          geos.push(rg);
          mats.push(rm);
        });

        // 1,600 converging phosphor signal particles
        const COUNT = 1600;
        const pos = new Float32Array(COUNT * 3);
        const seeds = new Float32Array(COUNT);
        for (let i = 0; i < COUNT; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const rad = 0.8 + Math.random() * 2.1;
          pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
          pos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
          pos[i * 3 + 2] = rad * Math.cos(phi);
          seeds[i] = Math.random();
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        const pMat = new THREE.PointsMaterial({
          color: 0xf5a623,
          size: 0.028,
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const cloud = new THREE.Points(pGeo, pMat);
        group.add(cloud);
        geos.push(pGeo);
        mats.push(pMat);

        scene.add(group);

        let px = 0;
        let py = 0;
        let sx = 0;
        let sy = 0;
        let inView = true;

        const onMove = (e: PointerEvent) => {
          if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
          px = ((e.clientX - cachedRect.left) / cachedRect.width - 0.5) * 2;
          py = -(((e.clientY - cachedRect.top) / cachedRect.height - 0.5) * 2);
        };

        const ro = new ResizeObserver(() => {
          cachedRect = host.getBoundingClientRect();
          if (cachedRect.width > 0 && cachedRect.height > 0) {
            renderer.setSize(cachedRect.width, cachedRect.height, false);
            camera.aspect = cachedRect.width / cachedRect.height;
            camera.updateProjectionMatrix();
          }
        });
        ro.observe(host);

        const io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? false;
          },
          { threshold: 0.05 },
        );
        io.observe(host);

        window.addEventListener("pointermove", onMove, { passive: true });
        const start = performance.now();
        let lastNow = start;

        const tick = (now: number) => {
          if (disposed) return;
          rafId = requestAnimationFrame(tick);
          if (!inView || document.hidden) {
            lastNow = now;
            return;
          }

          const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
          lastNow = now;
          const damp = 1 - Math.exp(-4.5 * dt);
          const t = (now - start) / 1000;
          sx += (px - sx) * damp;
          sy += (py - sy) * damp;

          group.rotation.y = t * 0.12 + sx * 0.35;
          group.rotation.x = sy * 0.22;

          rings[0].rotation.z = t * 0.2;
          rings[1].rotation.z = -t * 0.28;
          rings[2].rotation.z = t * 0.14;
          cloud.rotation.y = -t * 0.08;

          renderer.render(scene, camera);
        };
        rafId = requestAnimationFrame(tick);

        cleanup = () => {
          cancelAnimationFrame(rafId);
          ro.disconnect();
          io.disconnect();
          window.removeEventListener("pointermove", onMove);
          renderer.domElement.removeEventListener("webglcontextlost", onLost);
          geos.forEach((g) => g.dispose());
          mats.forEach((m) => m.dispose());
          renderer.dispose();
        };
      } catch {
        if (!disposed) setFallback(true);
      }
    }

    mount();
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  if (fallback) {
    return <SignalFieldCanvas />;
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}
