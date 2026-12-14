"use client";

import { useEffect, useRef, useState } from "react";
import PhosphorDitherPortrait from "./PhosphorDitherPortrait";

export type SculptureMode = "sculpt" | "deconstruct" | "vortex";

interface SpatialSculptureHeroProps {
  paused?: boolean;
  replayKey?: number;
  mode?: SculptureMode;
  reducedMotion?: boolean;
  className?: string;
  label?: string;
  onScanDepthChange?: (depthLabel: string) => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uDeconstruct;
  uniform float uVortex;
  uniform float uScrollRecess;
  uniform float uPointScale;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uScanY;
  uniform vec2 uPulseOrigin;
  uniform float uPulseAge;

  attribute float aLuma;
  attribute float aEdge;
  attribute float aDepth;
  attribute float aSeed;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vLuma;
  varying float vEdge;
  varying float vScan;
  varying float vPulse;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // 1. Expressive 3D Vortex Assembly on load / Replay
    float invP = 1.0 - uProgress;
    float invP2 = invP * invP;
    float swirlAngle = invP2 * (4.2 + aSeed * 5.6) * (aSeed > 0.5 ? 1.0 : -1.0);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    vec2 swirledXY = vec2(pos.x * cs - pos.y * sn, pos.x * sn + pos.y * cs);
    pos.xy = mix(pos.xy, swirledXY * (1.0 + invP2 * 0.9), invP);
    pos.z += (aSeed - 0.5) * 4.2 * invP2;

    // 2. Interactive 3D Depth Strata Deconstruction (6 dramatic floating holographic layers)
    float strata = floor(aDepth * 6.0) / 6.0;
    float layerZ = (strata - 0.45) * 2.15;
    float layerScatter = (aSeed - 0.5) * 0.14;
    pos.z += (layerZ - pos.z * 0.35 + layerScatter) * uDeconstruct;
    pos.x += (strata - 0.5) * 0.32 * uDeconstruct;

    // 3. Signature 3D Orbital Torus-Helix Morph (Vortex Mode)
    float theta = aSeed * 6.283185 + uTime * 0.65;
    float phi = (aDepth * 6.283185) + uTime * 1.1;
    float majorR = 0.92;
    float minorR = 0.26 + aEdge * 0.14;
    vec3 torusPos = vec3(
      (majorR + minorR * cos(phi)) * cos(theta),
      (majorR + minorR * cos(phi)) * sin(theta),
      minorR * sin(phi)
    );
    pos = mix(pos, torusPos, uVortex);

    // 4. Dramatic Reversible Scroll-Linked Spatial Explosion & Recession
    float rec = uScrollRecess;
    float scrollAngle = rec * (1.2 + aSeed * 1.8) * (aSeed > 0.5 ? 1.0 : -1.0);
    float scs = cos(scrollAngle);
    float ssn = sin(scrollAngle);
    vec2 recXY = vec2(pos.x * scs - pos.y * ssn, pos.x * ssn + pos.y * scs);
    pos.xy = mix(pos.xy, recXY * (1.0 + rec * 0.45), rec * 0.75);
    pos.z -= rec * (1.1 + (1.0 - aDepth) * 1.45);
    pos.y += rec * 0.35;

    // 5. Magnetic 3D Cursor Repulsion + Depth Lift
    vec2 pointerWorld = uPointer * vec2(1.15, 1.45);
    vec2 toPoint = pos.xy - pointerWorld;
    float pDist = length(toPoint);
    float repel = (1.0 - smoothstep(0.0, 0.62, pDist)) * uPointerActive;
    vec2 repelDir = pDist > 0.001 ? normalize(toPoint) : vec2(0.0);
    pos.xy += repelDir * repel * 0.17 * (1.0 - aLuma * 0.3);
    pos.z += repel * 0.38;

    // 6. Click-to-Pulse 3D Radial Shockwave
    float waveRadius = uPulseAge * 2.3;
    float waveDist = abs(distance(pos.xy, uPulseOrigin) - waveRadius);
    float waveFade = exp(-uPulseAge * 1.75);
    float pulse = (1.0 - smoothstep(0.0, 0.25, waveDist)) * waveFade * step(0.001, uPulseAge);
    pos.z += pulse * 0.48;

    // 7. Continuous Vertical Phosphor Scan Plane
    float scanBand = 1.0 - smoothstep(0.0, 0.16, abs(pos.y - uScanY));
    pos.z += scanBand * (0.045 + aEdge * 0.095);

    pos.z += sin(uTime * 1.4 + aSeed * 18.84) * 0.016 * (1.0 - aLuma * 0.4);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float highlight = clamp(scanBand * 0.85 + repel * 0.95 + pulse * 1.2 + uVortex * 0.45, 0.0, 1.0);
    float baseSize = mix(2.1, 4.3, clamp(aLuma * 0.75 + aEdge * 0.55, 0.0, 1.0));
    float sizeBoost = 1.0 + highlight * (0.45 + aEdge * 0.55) + uDeconstruct * 0.15;
    gl_PointSize = (baseSize * sizeBoost * uPointScale) * (4.1 / max(1.2, -mvPosition.z));

    vColor = aColor;
    vLuma = aLuma;
    vEdge = aEdge;
    vScan = clamp(scanBand + repel * 0.85 + uVortex * 0.35, 0.0, 1.0);
    vPulse = pulse;
    float recessFade = 1.0 - rec * 0.78;
    vAlpha = mix(0.48, 1.0, clamp(aLuma * 0.92 + aEdge * 0.65 + highlight * 0.4, 0.0, 1.0)) * smoothstep(0.0, 0.18, uProgress) * recessFade;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vLuma;
  varying float vEdge;
  varying float vScan;
  varying float vPulse;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float core = 1.0 - smoothstep(0.0, 0.32, dist);
    float halo = 1.0 - smoothstep(0.18, 0.5, dist);

    vec3 amber = vec3(0.98, 0.68, 0.16);
    vec3 hotAmber = vec3(1.0, 0.93, 0.74);
    vec3 crispSilver = mix(vec3(0.70, 0.76, 0.84), vColor * 1.48, 0.65);

    float rimMix = clamp(vEdge * 0.52 + vScan * (0.48 + vEdge * 0.65), 0.0, 0.95);
    vec3 col = mix(crispSilver, amber, rimMix);

    float hotMix = clamp(vPulse * 0.95 + vScan * vEdge * 0.55, 0.0, 1.0);
    col = mix(col, hotAmber, hotMix * core);

    gl_FragColor = vec4(col, vAlpha * (halo * 0.8 + core * 0.38));
  }
`;

export default function SpatialSculptureHero({
  paused = false,
  replayKey = 0,
  mode = "sculpt",
  reducedMotion = false,
  className = "",
  label = "Interactive 2.5D depth-mapped portrait sculpture of Adibayu Luthfiansyah",
  onScanDepthChange,
}: SpatialSculptureHeroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const pausedRef = useRef(paused);
  const modeRef = useRef<SculptureMode>(mode);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (reducedMotion || fallback) return;
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanupThree = () => {};

    async function mount() {
      try {
        const THREE = await import("three");
        if (disposed || !container) return;

        const loadImage = (src: string) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
          });

        const [colorImg, depthImg, edgeImg, maskImg] = await Promise.all([
          loadImage("/recon/hero-graded.webp"),
          loadImage("/recon/hero-depth.png"),
          loadImage("/recon/hero-edges.png"),
          loadImage("/recon/hero-mask.png"),
        ]);

        if (disposed || !container) return;

        const renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        });
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(0x000000, 0);

        let cachedRect = container.getBoundingClientRect();
        const width = Math.max(1, cachedRect.width);
        const height = Math.max(1, cachedRect.height);
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        renderer.domElement.style.cursor = "crosshair";
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          setFallback(true);
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost);

        const scene = new THREE.Scene();
        const baseCamZ = 4.15;
        const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 24);
        camera.position.set(0, 0.04, baseCamZ);

        const sampleW = width < 900 ? 116 : 148;
        const sampleH = Math.round(sampleW * (colorImg.naturalHeight / colorImg.naturalWidth));

        const off = document.createElement("canvas");
        off.width = sampleW;
        off.height = sampleH;
        const octx = off.getContext("2d", { willReadFrequently: true });
        if (!octx) {
          setFallback(true);
          return;
        }

        const readPixels = (img: HTMLImageElement) => {
          octx.clearRect(0, 0, sampleW, sampleH);
          octx.drawImage(img, 0, 0, sampleW, sampleH);
          return octx.getImageData(0, 0, sampleW, sampleH).data;
        };

        const cData = readPixels(colorImg);
        const dData = readPixels(depthImg);
        const eData = readPixels(edgeImg);
        const mData = readPixels(maskImg);

        const positions: number[] = [];
        const colors: number[] = [];
        const lumas: number[] = [];
        const edges: number[] = [];
        const depths: number[] = [];
        const seeds: number[] = [];

        const aspect = sampleW / sampleH;
        const planeH = 2.32;
        const planeW = planeH * aspect;

        for (let y = 0; y < sampleH; y++) {
          for (let x = 0; x < sampleW; x++) {
            const idx = (y * sampleW + x) * 4;
            const mask = mData[idx] / 255;
            if (mask < 0.1) continue;

            const r = cData[idx] / 255;
            const g = cData[idx + 1] / 255;
            const b = cData[idx + 2] / 255;
            const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const depth = dData[idx] / 255;
            const edge = eData[idx] / 255;

            if (luma < 0.032 && edge < 0.1) continue;

            const nx = x / (sampleW - 1) - 0.5;
            const ny = -(y / (sampleH - 1) - 0.5);
            const z = (depth - 0.28) * 1.15;

            positions.push(nx * planeW, ny * planeH, z);
            colors.push(r, g, b);
            lumas.push(luma);
            edges.push(edge);
            depths.push(depth);
            seeds.push(((x * 73856093) ^ (y * 19349663)) % 1000 / 1000);
          }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
        geometry.setAttribute("aLuma", new THREE.Float32BufferAttribute(lumas, 1));
        geometry.setAttribute("aEdge", new THREE.Float32BufferAttribute(edges, 1));
        geometry.setAttribute("aDepth", new THREE.Float32BufferAttribute(depths, 1));
        geometry.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 1));

        const uniforms = {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uDeconstruct: { value: 0 },
          uVortex: { value: 0 },
          uScrollRecess: { value: 0 },
          uPointScale: { value: dpr * (width < 900 ? 0.95 : 1.06) },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uPointerActive: { value: 0 },
          uScanY: { value: 0.4 },
          uPulseOrigin: { value: new THREE.Vector2(0, 0) },
          uPulseAge: { value: 0 },
        };

        const material = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          uniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        const rig = new THREE.Group();
        rig.position.y = 0.08;
        const points = new THREE.Points(geometry, material);
        rig.add(points);

        // Topographic Depth-Contour Scanlines
        const contourVerts: number[] = [];
        for (let y = 8; y < sampleH - 8; y += 9) {
          for (let x = 2; x < sampleW - 2; x += 2) {
            const i0 = (y * sampleW + x) * 4;
            const i1 = (y * sampleW + Math.min(sampleW - 1, x + 2)) * 4;
            if (mData[i0] < 48 || mData[i1] < 48) continue;
            const z0 = (dData[i0] / 255 - 0.28) * 1.15 - 0.02;
            const z1 = (dData[i1] / 255 - 0.28) * 1.15 - 0.02;
            const x0 = (x / (sampleW - 1) - 0.5) * planeW;
            const x1 = (Math.min(sampleW - 1, x + 2) / (sampleW - 1) - 0.5) * planeW;
            const py = -(y / (sampleH - 1) - 0.5) * planeH;
            contourVerts.push(x0, py, z0, x1, py, z1);
          }
        }
        const contourGeo = new THREE.BufferGeometry();
        contourGeo.setAttribute("position", new THREE.Float32BufferAttribute(contourVerts, 3));
        const contourMat = new THREE.LineBasicMaterial({
          color: 0xf5a623,
          transparent: true,
          opacity: 0.14,
        });
        const contourLines = new THREE.LineSegments(contourGeo, contourMat);
        rig.add(contourLines);

        // Dual Gyroscopic Calibration Rings (unclipped)
        const outerRadius = 1.06;
        const outerRingGeo = new THREE.TorusGeometry(outerRadius, 0.0042, 8, 128);
        const outerRingMat = new THREE.MeshBasicMaterial({
          color: 0xf5a623,
          transparent: true,
          opacity: 0.3,
        });
        const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
        outerRing.position.z = -0.2;
        rig.add(outerRing);

        const innerRingGeo = new THREE.TorusGeometry(0.88, 0.0032, 8, 96);
        const innerRingMat = new THREE.MeshBasicMaterial({
          color: 0x7e8794,
          transparent: true,
          opacity: 0.34,
        });
        const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
        innerRing.rotation.x = Math.PI * 0.22;
        innerRing.rotation.y = Math.PI * 0.14;
        innerRing.position.z = -0.16;
        rig.add(innerRing);

        const nodePositions = new Float32Array(12 * 3);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          nodePositions[i * 3] = Math.cos(a) * outerRadius;
          nodePositions[i * 3 + 1] = Math.sin(a) * outerRadius;
          nodePositions[i * 3 + 2] = -0.2;
        }
        const nodeGeo = new THREE.BufferGeometry();
        nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
        const nodeMat = new THREE.PointsMaterial({
          color: 0xf5a623,
          size: 0.036,
          transparent: true,
          opacity: 0.85,
        });
        const orbitalNodes = new THREE.Points(nodeGeo, nodeMat);
        rig.add(orbitalNodes);

        scene.add(rig);

        let inView = true;
        let targetX = 0;
        let targetY = 0;
        let smoothX = 0;
        let smoothY = 0;
        let pointerActiveTarget = 0;
        let smoothPointerActive = 0;
        let smoothDeconstruct = modeRef.current === "deconstruct" ? 1 : 0;
        let smoothVortex = modeRef.current === "vortex" ? 1 : 0;
        let targetRecess = 0;
        let smoothRecess = 0;
        let pulseStart = -10;
        const startTime = performance.now();
        let lastDepthReport = 0;

        const updateScroll = () => {
          const vh = Math.max(1, window.innerHeight);
          targetRecess = Math.min(1, Math.max(0, window.scrollY / (vh * 0.85)));
          cachedRect = container.getBoundingClientRect();
        };
        updateScroll();

        const onPointerMove = (e: PointerEvent) => {
          if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
          targetX = ((e.clientX - cachedRect.left) / cachedRect.width - 0.5) * 2;
          targetY = -(((e.clientY - cachedRect.top) / cachedRect.height - 0.5) * 2);
          pointerActiveTarget = 1;
        };

        const onPointerLeave = () => {
          targetX = 0;
          targetY = 0;
          pointerActiveTarget = 0;
        };

        const onPointerDown = (e: PointerEvent) => {
          if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
          const px = ((e.clientX - cachedRect.left) / cachedRect.width - 0.5) * 2 * 1.15;
          const py = -(((e.clientY - cachedRect.top) / cachedRect.height - 0.5) * 2) * 1.45;
          uniforms.uPulseOrigin.value.set(px, py);
          pulseStart = performance.now();
        };

        const onResize = () => {
          cachedRect = container.getBoundingClientRect();
          if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
          const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
          renderer.setPixelRatio(nextDpr);
          renderer.setSize(cachedRect.width, cachedRect.height, false);
          camera.aspect = cachedRect.width / cachedRect.height;
          camera.updateProjectionMatrix();
          uniforms.uPointScale.value = nextDpr * (cachedRect.width < 900 ? 1.02 : 1.14);
        };

        const io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? false;
          },
          { threshold: 0.02 },
        );
        io.observe(container);

        const resizeObserver = new ResizeObserver(onResize);
        resizeObserver.observe(container);
        window.addEventListener("scroll", updateScroll, { passive: true });
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        container.addEventListener("pointerleave", onPointerLeave, { passive: true });
        container.addEventListener("pointerdown", onPointerDown, { passive: true });

        setReady(true);

        let lastNow = startTime;

        const tick = (now: number) => {
          if (disposed) return;
          rafId = requestAnimationFrame(tick);
          if (!inView || document.hidden) {
            lastNow = now;
            return;
          }

          const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
          lastNow = now;
          const dampSlow = 1 - Math.exp(-4.5 * dt);
          const dampMed = 1 - Math.exp(-6.5 * dt);
          const dampFast = 1 - Math.exp(-9.0 * dt);

          const elapsed = (now - startTime) / 1000;
          const rawP = Math.min(1, elapsed / 1.45);
          uniforms.uProgress.value = 1 - Math.pow(1 - rawP, 3);

          const targetDec = modeRef.current === "deconstruct" ? 1 : 0;
          const targetVor = modeRef.current === "vortex" ? 1 : 0;
          smoothDeconstruct += (targetDec - smoothDeconstruct) * dampSlow;
          smoothVortex += (targetVor - smoothVortex) * dampSlow;
          uniforms.uDeconstruct.value = smoothDeconstruct;
          uniforms.uVortex.value = smoothVortex;

          smoothRecess += (targetRecess - smoothRecess) * dampFast;
          uniforms.uScrollRecess.value = smoothRecess;
          camera.position.z = baseCamZ + smoothRecess * 1.65;

          outerRingMat.opacity = 0.3 * (1 - smoothRecess * 0.85);
          innerRingMat.opacity = 0.34 * (1 - smoothRecess * 0.85);
          nodeMat.opacity = 0.85 * (1 - smoothRecess * 0.85);
          contourMat.opacity =
            (0.11 + smoothDeconstruct * 0.24) * (1 - smoothVortex) * (1 - smoothRecess * 0.85);

          if (!pausedRef.current) {
            uniforms.uTime.value = elapsed;
            smoothX += (targetX - smoothX) * dampMed;
            smoothY += (targetY - smoothY) * dampMed;
            smoothPointerActive += (pointerActiveTarget - smoothPointerActive) * dampMed;
            uniforms.uPointerActive.value = smoothPointerActive;

            const idleYaw = Math.sin(elapsed * 0.45) * 0.08;
            const maxYaw = 0.24 + smoothDeconstruct * 0.36 + smoothVortex * 0.45;
            rig.rotation.y = smoothX * maxYaw + idleYaw + smoothRecess * 0.35;
            rig.rotation.x = -smoothY * 0.14 + Math.cos(elapsed * 0.35) * 0.03 - smoothRecess * 0.24;

            outerRing.rotation.z = elapsed * 0.14 + smoothRecess * 1.2 + smoothVortex * elapsed * 0.35;
            orbitalNodes.rotation.z = outerRing.rotation.z;
            innerRing.rotation.z = -elapsed * 0.2 - smoothRecess * 1.5;
            innerRing.rotation.x = Math.PI * 0.22 + Math.sin(elapsed * 0.4) * 0.14 + smoothRecess * 0.45;

            uniforms.uPointer.value.set(smoothX, smoothY);

            const scanY = Math.sin(elapsed * 0.9) * 1.05;
            uniforms.uScanY.value = scanY;

            const pulseAge = pulseStart > 0 ? (now - pulseStart) / 1000 : 0;
            uniforms.uPulseAge.value = pulseAge > 0 && pulseAge < 2.2 ? pulseAge : 0;

            if (onScanDepthChange && now - lastDepthReport > 200) {
              lastDepthReport = now;
              onScanDepthChange(`${((scanY + 1.1) * 0.44).toFixed(2)}z`);
            }
          }

          renderer.render(scene, camera);
        };

        rafId = requestAnimationFrame(tick);

        cleanupThree = () => {
          cancelAnimationFrame(rafId);
          io.disconnect();
          resizeObserver.disconnect();
          window.removeEventListener("scroll", updateScroll);
          window.removeEventListener("pointermove", onPointerMove);
          container.removeEventListener("pointerleave", onPointerLeave);
          container.removeEventListener("pointerdown", onPointerDown);
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
          geometry.dispose();
          material.dispose();
          contourGeo.dispose();
          contourMat.dispose();
          outerRingGeo.dispose();
          outerRingMat.dispose();
          innerRingGeo.dispose();
          innerRingMat.dispose();
          nodeGeo.dispose();
          nodeMat.dispose();
          renderer.dispose();
        };
      } catch {
        if (!disposed) setFallback(true);
      }
    }

    mount();

    return () => {
      disposed = true;
      cleanupThree();
    };
  }, [reducedMotion, fallback, replayKey, onScanDepthChange]);

  if (reducedMotion || fallback) {
    return (
      <PhosphorDitherPortrait
        className={className}
        paused={paused}
        reducedMotion={reducedMotion}
        label={label}
        interactive={!reducedMotion}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className={`relative h-full w-full transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
