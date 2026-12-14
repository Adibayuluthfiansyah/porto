"use client";

import { useEffect, useRef, useState } from "react";

interface ShaderMediaStageProps {
  src: string;
  alt: string;
}

const VERT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG_SHADER = /* glsl */ `
  uniform sampler2D uPrevTex;
  uniform sampler2D uNextTex;
  uniform float uProgress;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uStageAspect;
  uniform float uPrevAspect;
  uniform float uNextAspect;
  varying vec2 vUv;

  vec4 sampleContain(sampler2D tex, vec2 uv, float texAspect, float stageAspect) {
    vec2 centered = uv - 0.5;
    if (texAspect > stageAspect) {
      centered.y *= texAspect / stageAspect;
    } else {
      centered.x *= stageAspect / texAspect;
    }
    vec2 mapped = centered + 0.5;
    if (mapped.x < 0.0 || mapped.x > 1.0 || mapped.y < 0.0 || mapped.y > 1.0) {
      return vec4(0.035, 0.043, 0.055, 1.0);
    }
    return texture2D(tex, mapped);
  }

  void main() {
    // Architectural horizontal depth-slice bands during project transition
    float slice = floor(vUv.y * 14.0) / 14.0;
    float edgeWave = sin(uProgress * 3.14159265);
    float disp = (slice - 0.5) * 0.12 * edgeWave;

    // Subtle pointer perspective refraction on hover
    vec2 pOffset = (vUv - 0.5) * uHover * 0.012 * uPointer;

    vec2 uvPrev = vec2(vUv.x + disp, vUv.y) + pOffset;
    vec2 uvNext = vec2(vUv.x - disp, vUv.y) + pOffset;

    vec4 cPrev = sampleContain(uPrevTex, uvPrev, uPrevAspect, uStageAspect);
    vec4 cNext = sampleContain(uNextTex, uvNext, uNextAspect, uStageAspect);

    // Sweeping Phosphor Amber scan-seam leading edge
    float sweep = smoothstep(uProgress - 0.07, uProgress + 0.07, vUv.y);
    vec4 base = mix(cNext, cPrev, sweep);

    float seam = (1.0 - smoothstep(0.0, 0.028, abs(vUv.y - uProgress))) * edgeWave;
    vec3 amber = vec3(0.961, 0.651, 0.137);
    vec3 col = mix(base.rgb, amber, seam * 0.85);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Persistent Three.js GLSL WebGL Media Stage for /projects.
 * Preserves exact image aspect ratios via contain UV mapping and performs
 * GPU depth-slice + amber scan-seam morphing between project screenshots,
 * with a direct <img> fallback that never depends on /_next/image optimization.
 */
export default function ShaderMediaStage({ src, alt }: ShaderMediaStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);

  const apiRef = useRef<{
    transitionTo: (nextSrc: string) => void;
  } | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x090b0e, 1);

        const rect = host.getBoundingClientRect();
        const w = Math.max(1, rect.width);
        const h = Math.max(1, rect.height);
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.style.display = "block";
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const onLost = (e: Event) => {
          e.preventDefault();
          setFallback(true);
        };
        renderer.domElement.addEventListener("webglcontextlost", onLost);

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        camera.position.z = 1;

        const loader = new THREE.TextureLoader();
        const loadTex = (url: string) =>
          new Promise<{ tex: InstanceType<typeof THREE.Texture>; aspect: number }>(
            (resolve, reject) => {
              loader.load(
                url,
                (tex) => {
                  tex.minFilter = THREE.LinearFilter;
                  tex.magFilter = THREE.LinearFilter;
                  tex.colorSpace = THREE.SRGBColorSpace;
                  const img = tex.image as { width?: number; height?: number } | undefined;
                  const aspect =
                    img && img.width && img.height ? img.width / img.height : 16 / 10;
                  resolve({ tex, aspect });
                },
                undefined,
                reject,
              );
            },
          );

        const initial = await loadTex(src);
        if (disposed || !host) {
          initial.tex.dispose();
          renderer.dispose();
          return;
        }

        const uniforms = {
          uPrevTex: { value: initial.tex },
          uNextTex: { value: initial.tex },
          uProgress: { value: 1 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uHover: { value: 0 },
          uStageAspect: { value: w / h },
          uPrevAspect: { value: initial.aspect },
          uNextAspect: { value: initial.aspect },
        };

        const geo = new THREE.PlaneGeometry(2, 2);
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERT_SHADER,
          fragmentShader: FRAG_SHADER,
          uniforms,
        });
        const mesh = new THREE.Mesh(geo, mat);
        scene.add(mesh);

        const textures = new Map<
          string,
          { tex: InstanceType<typeof THREE.Texture>; aspect: number }
        >();
        textures.set(src, initial);

        let transStart = -1;
        let inView = true;
        let running = false;
        let targetHover = 0;
        let smoothHover = 0;
        let px = 0;
        let py = 0;
        let currentUrl = src;
        let cachedRect = host.getBoundingClientRect();

        const wake = () => {
          if (disposed || running || !inView || document.hidden) return;
          running = true;
          rafId = requestAnimationFrame(tick);
        };

        apiRef.current = {
          transitionTo: async (nextSrc: string) => {
            if (nextSrc === currentUrl) return;
            currentUrl = nextSrc;
            try {
              let entry = textures.get(nextSrc);
              if (!entry) {
                entry = await loadTex(nextSrc);
                if (disposed) {
                  entry.tex.dispose();
                  return;
                }
                textures.set(nextSrc, entry);
              }
              if (currentUrl !== nextSrc) return;
              uniforms.uPrevTex.value = uniforms.uNextTex.value;
              uniforms.uPrevAspect.value = uniforms.uNextAspect.value;
              uniforms.uNextTex.value = entry.tex;
              uniforms.uNextAspect.value = entry.aspect;
              uniforms.uProgress.value = 0;
              transStart = performance.now();
              wake();
            } catch {
              setFallback(true);
            }
          },
        };

        const onMove = (e: PointerEvent) => {
          if (cachedRect.width <= 0 || cachedRect.height <= 0) return;
          px = ((e.clientX - cachedRect.left) / cachedRect.width - 0.5) * 2;
          py = -(((e.clientY - cachedRect.top) / cachedRect.height - 0.5) * 2);
          targetHover = 1;
          wake();
        };
        const onLeave = () => {
          targetHover = 0;
          wake();
        };

        const ro = new ResizeObserver(() => {
          cachedRect = host.getBoundingClientRect();
          if (cachedRect.width > 0 && cachedRect.height > 0) {
            renderer.setSize(cachedRect.width, cachedRect.height, false);
            uniforms.uStageAspect.value = cachedRect.width / cachedRect.height;
            renderer.render(scene, camera);
          }
        });
        ro.observe(host);

        const io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? false;
            if (inView) {
              cachedRect = host.getBoundingClientRect();
              renderer.render(scene, camera);
            } else if (running) {
              cancelAnimationFrame(rafId);
              running = false;
            }
          },
          { threshold: 0.05 },
        );
        io.observe(host);

        host.addEventListener("pointermove", onMove, { passive: true });
        host.addEventListener("pointerleave", onLeave, { passive: true });
        setReady(true);

        const tick = (now: number) => {
          if (disposed || !inView || document.hidden) {
            running = false;
            return;
          }

          if (transStart > 0) {
            const raw = Math.min(1, (now - transStart) / 540);
            uniforms.uProgress.value = 1 - Math.pow(1 - raw, 3);
            if (raw >= 1) transStart = -1;
          }

          smoothHover += (targetHover - smoothHover) * 0.12;
          uniforms.uHover.value = smoothHover;
          uniforms.uPointer.value.set(px, py);

          renderer.render(scene, camera);

          if (transStart > 0 || Math.abs(targetHover - smoothHover) > 0.004 || targetHover > 0) {
            rafId = requestAnimationFrame(tick);
          } else {
            running = false;
          }
        };
        renderer.render(scene, camera);

        cleanup = () => {
          cancelAnimationFrame(rafId);
          apiRef.current = null;
          ro.disconnect();
          io.disconnect();
          host.removeEventListener("pointermove", onMove);
          host.removeEventListener("pointerleave", onLeave);
          renderer.domElement.removeEventListener("webglcontextlost", onLost);
          geo.dispose();
          mat.dispose();
          textures.forEach((entry) => entry.tex.dispose());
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (apiRef.current) {
      apiRef.current.transitionTo(src);
    }
  }, [src]);

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c0f14] p-2.5 ring-1 ring-inset ring-white/[0.06] sm:p-4">
      <div className="relative h-full w-full overflow-hidden bg-recon-bg">
        {/* Direct static asset fallback: zero /_next/image failure risk, always accessible */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          className={`h-full w-full object-contain transition-opacity duration-200 ${
            !fallback && ready ? "opacity-0" : "opacity-100"
          }`}
        />
        {!fallback && (
          <div
            ref={hostRef}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full transition-opacity duration-200 ${
              ready ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>
    </div>
  );
}
