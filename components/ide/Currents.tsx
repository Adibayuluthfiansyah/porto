"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Pause, Play } from "lucide-react";
import { useVimKeys } from "./useVimKeys";

type Point = [number, number];
type Stream = { points: Point[]; fibers: Point[][]; offsets: Float32Array };

export default function Currents({ index }: { index?: number }) {
  const id = useLocale() === "id";
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const control = useRef<ReturnType<typeof mount>>(undefined);
  const projects = index !== undefined;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const river = mount(canvas, projects);
    control.current = river;
    return () => {
      river?.destroy();
      control.current = undefined;
    };
  }, [projects]);
  useEffect(() => {
    control.current?.select(index ?? 1);
  }, [index]);
  useVimKeys((key) => {
    if (
      !control.current ||
      document.querySelector("dialog[open],.shell-overlay:not([inert])")
    )
      return false;
    if (projects && !document.activeElement?.matches(".outlet")) return false;
    if (
      key === "arrowdown" ||
      key === "arrowup" ||
      (!projects && (key === "j" || key === "k"))
    ) {
      control.current.step(key === "arrowdown" || key === "j" ? 1 : -1);
      return true;
    }
    return false;
  });
  useEffect(() => control.current?.pause(paused), [paused]);
  const label = paused
    ? id
      ? "Lanjutkan animasi"
      : "Resume motion"
    : id
      ? "Jeda animasi"
      : "Pause motion";
  return (
    <>
      <canvas ref={ref} aria-hidden="true" className="riverfield" />
      <button
        type="button"
        className="flow-toggle"
        aria-label={label}
        title={label}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}

function mount(canvas: HTMLCanvasElement, projects: boolean) {
  const map = canvas.parentElement!;

  const ctx = canvas.getContext("2d")!;
  if (!ctx) return;
  const buttons = Array.from(map.querySelectorAll<HTMLElement>(".outlet"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let lines: Stream[] = [],
    nodes: Point[] = [],
    w = 0,
    h = 0,
    active = -1,
    raf = 0,
    visible = true,
    covered = false,
    last = 0,
    cost = 0,
    stride = 1;
  let originX = 0;
  let paused = false,
    clock = 0;
  const still = () => paused || reduced.matches;
  const frame = map.querySelector<HTMLElement>(".exposure");
  let skew = 0,
    projected = 0,
    traceAt = 0,
    moving = false;
  const power = buttons.map(() => 0);
  const { sin, cos, PI } = Math;
  function select(i: number) {
    if (i === active) return;
    if (active === -1) power[i] = 1;
    active = i;
    if (!projects)
      buttons.forEach((b, k) => {
        if (k === i) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
    wake();
  }
  function build() {
    const phone = innerWidth <= 910;
    w = map.clientWidth;
    h = map.clientHeight;
    const mapBox = map.getBoundingClientRect();
    nodes = buttons.map((b) => {
      const r = b.getBoundingClientRect();
      return [r.left - mapBox.left - 16, r.top - mapBox.top + r.height / 2];
    });
    const rect = frame?.getBoundingClientRect();
    const sx =
      rect && !phone ? rect.right - mapBox.left - rect.width * 0.095 : -18;
    // Only rasterize the portion of the page crossed by the currents.
    originX = Math.max(0, Math.floor(sx) - 8);
    const extent =
      Math.min(w, Math.ceil(Math.max(...nodes.map(([x]) => x)) + 14)) - originX;
    const d = Math.min(phone ? 1.2 : 1.5, devicePixelRatio, 1630 / extent);
    const width = Math.round(extent * d),
      height = Math.round(h * d);
    canvas.style.transform = `translateX(${originX}px)`;
    canvas.style.width = extent + "px";
    // Even assigning the same width clears a canvas.
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.setTransform(d, 0, 0, d, -originX * d, 0);
    lines = nodes.map(([ex, ey], i) => {
      const mouth =
        rect && !phone
          ? rect.top - mapBox.top + rect.height * (0.21 + i * 0.145)
          : phone
            ? projects
              ? h - 250
              : h * 0.43
            : h * 0.47;
      function coord(u: number, l: number): Point {
        const s = u * u * (3 - 2 * u),
          wave = sin(PI * u);
        const a =
          wave *
          (phone
            ? w * 0.095
            : projects
              ? Math.min((ex - sx) * 0.117, 30)
              : Math.min(w * 0.082, h * 0.114));
        const drift = (i - 2) * 0.061;
        const x =
          ex * u +
          sx * (1 - u) +
          a *
            (projects || phone ? 0.13 : 0.46) *
            (sin(u * 7 + i * 0.43) + l * 0.51);
        const y =
          mouth +
          (ey - mouth) * s +
          a *
            (sin(u * (projects ? 6.3 : 8.9) + drift * 3.6) +
              (projects ? 0.06 : 0.16) * sin(u * 21 + i * 0.39) +
              (projects ? 0.02 : 0.08) * sin(u * 29 + drift));
        const spread =
          (1 - s) *
            ((i - 2) * 0.44 + l) *
            ((projects && !phone ? 0.012 : 0.046) * h) +
          a *
            l *
            (0.4 + 0.19 * cos(u * 13 + i * 1.4) + 0.16 * cos(u * 22 + l * 3));
        return [
          x,
          y +
            spread +
            wave *
              (phone || projects ? 0.28 : 1) *
              (sin(u * 39 + i + l) * 1.5 + sin(u * 51 - l) * 1.6),
        ];
      }
      const count = projects ? 15 : phone ? 19 : 25;
      const sample = (layer: number) =>
        Array.from({ length: 97 }, (_, j) => coord(j / 96, layer));
      const fibers = Array.from({ length: count }, (_, j) =>
        sample(((j + 0.36 * sin(j * 13 + i)) * 2) / count - 1),
      );
      return { points: sample(0), fibers, offsets: new Float32Array(97) };
    });
    cancelAnimationFrame(raf);
    draw(performance.now());
  }
  const windowing = Float32Array.from({ length: 97 }, (_, n) =>
    sin((PI * n) / 96),
  );
  const shades = ["#398ba4", "#5ab1bb", "#8ddfd1", "#caffe6"];
  function wake() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function draw(t: number) {
    raf = 0;
    if (covered || !visible || document.hidden || !lines.length) return;
    const steady = still();
    const dt = Math.max(0, Math.min(55, t - last));
    last = t;
    if (!steady) clock += dt * 0.001;
    const alpha = steady ? 1 : 1 - Math.exp(-dt / 145);
    // Coarsen only the sample spacing during persistent slow frames. Preserve all strands.
    if (!steady && dt > 0) {
      cost += (dt - cost) * 0.035;
      if (cost > 26) stride = 2;
      if (cost < 20) stride = 1;
      if (projects || w <= 910) stride = 2;
    }
    traceAt += (projected - traceAt) * alpha;
    skew += ((moving ? 1 : 0) - skew) * alpha;
    ctx.clearRect(0, 0, w, h);
    const amplitude = Math.min(w * 0.018, h * 0.021) * (projects ? 0.58 : 1);
    lines.forEach(({ points, fibers, offsets }, i) => {
      power[i] += (Number(i === active) - power[i]) * alpha;
      const phase = clock * 0.69 - i * 0.61;
      // Use one displacement field for drawing and pointer hit testing. Both ends stay pinned.
      for (let n = 0; n < 97; n++) {
        const crest =
          0.64 * sin(n * 0.094 - phase) +
          0.3 * cos(n * 0.19 - clock * 0.94 + i) +
          0.11 * sin(n * 0.38 - clock * 1.45);
        const pull = skew * power[i] * Math.exp(-(((n - traceAt) / 11) ** 2));
        offsets[n] = windowing[n] * amplitude * (crest - 0.68 * pull);
      }
      fibers.forEach((fiber, j) => {
        const l = j / fibers.length;
        const lift = 0.88 + 0.21 * sin(clock * 0.57 + j * 0.63 + i);
        const gleam = 0.5 + 0.5 * sin(l * 19 - phase * 1.32 + i * 0.3);
        ctx.globalAlpha =
          (0.28 + 0.44 * gleam + 0.22 * power[i]) * (0.5 + 0.5 * sin(l * PI));
        ctx.strokeStyle =
          shades[j % 11 === 0 ? 3 : j % 4 === 0 ? 2 : j % 3 === 0 ? 1 : 0];
        ctx.lineWidth = j % 9 === 0 ? 1.08 : 0.72;
        ctx.beginPath();
        for (let n = 0; n < 97; n += stride) {
          const p = fiber[n];
          ctx.lineTo(p[0], p[1] + offsets[n] * lift);
        }
        ctx.stroke();
        if (j % 7 === 0) {
          const head =
            ((clock * (0.048 + j * 0.00044) + j * 0.327 + i * 0.17) % 1) * 116;
          ctx.beginPath();
          for (
            let n = Math.max(0, Math.floor(head) - 20);
            n <= Math.min(96, head);
            n++
          ) {
            ctx.lineTo(fiber[n][0], fiber[n][1] + offsets[n] * lift);
          }
          ctx.strokeStyle = "#b2ffea";
          ctx.globalAlpha = 0.36;
          ctx.stroke();
        }
      });
      if (power[i] < 0.002) return;
      ctx.globalAlpha = power[i];
      ctx.beginPath();
      points.forEach(([x, y], n) => ctx.lineTo(x, y + offsets[n]));
      ctx.strokeStyle = "#e1ee98";
      ctx.lineWidth = 1.35;
      ctx.stroke();
      if (!steady && skew > 0.01) {
        const n = Math.round(traceAt);
        ctx.beginPath();
        ctx.arc(points[n][0], points[n][1] + offsets[n], 5 * skew, 0, 2 * PI);
        ctx.fillStyle = "#071316";
        ctx.fill();
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
    if (!steady) wake();
  }
  function point(e: MouseEvent) {
    if (!nodes.length || (still() && e.type !== "click")) return;
    const x = e.offsetX + originX,
      y = e.offsetY;
    let best = Infinity,
      next = active,
      sample = 0;
    lines.forEach(({ points, offsets }, i) => {
      for (let n = 21; n < points.length; n += 2) {
        const p = points[n],
          d = (x - p[0]) ** 2 + (y - p[1] - offsets[n]) ** 2;
        if (d < best) {
          best = d;
          next = i;
          sample = n;
        }
      }
    });
    moving = best < Math.min(h * 0.18, w * 0.18) ** 2;
    if (moving) {
      if (next !== active && e.type !== "click" && active >= 0) {
        const { points, offsets } = lines[active];
        const distance = points.findIndex(
          ([px, py], n) =>
            n > 20 && (x - px) ** 2 + (y - py - offsets[n]) ** 2 < best + 64,
        );
        if (distance >= 0) {
          next = active;
          sample = distance;
        }
      }
      projected = sample;
      if (!projects) {
        select(next);
        if (e.type === "click" && best < 18 ** 2) buttons[next].click();
      } else if (e.type === "click" && best < 30 ** 2) buttons[next].click();
      else if (next !== active) moving = false;
    }
    if (!still()) wake();
  }
  canvas.onpointermove = (e) => {
    if (e.pointerType !== "touch") point(e);
  };
  canvas.onclick = point;
  canvas.onpointerleave = () => {
    moving = false;
    wake();
  };

  const listeners = new AbortController();
  const shell = canvas.closest(".estuary");
  const overlays = new MutationObserver(() => {
    covered = !!shell?.querySelector(".shell-overlay,dialog[open]");
    if (!covered) wake();
  });
  if (shell) overlays.observe(shell, { childList: true });
  const proof = map.querySelector("dialog");
  if (proof)
    overlays.observe(proof, { attributes: true, attributeFilter: ["open"] });
  buttons.forEach((button, i) => {
    if (!projects)
      for (const event of ["focus", "pointerenter"])
        button.addEventListener(event, () => select(i), {
          signal: listeners.signal,
        });
  });
  const resize = new ResizeObserver(build),
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });

  reduced.addEventListener("change", wake, { signal: listeners.signal });
  if (frame) resize.observe(frame);
  resize.observe(map);
  // Endpoints depend on the label height, never its active indicator.
  let heights = buttons.map((button) => button.offsetHeight);
  const labels = new ResizeObserver(() => {
    const next = buttons.map((button) => button.offsetHeight);
    if (next.some((height, i) => height !== heights[i])) {
      heights = next;
      build();
    }
  });
  buttons.forEach((b) => labels.observe(b));
  observer.observe(canvas);

  document.addEventListener("visibilitychange", wake);
  return {
    select,
    pause(value: boolean) {
      paused = value;
      wake();
    },
    step(delta: number) {
      const target =
        buttons[(active + delta + buttons.length) % buttons.length];
      target.focus();
      if (projects) target.click();
    },
    destroy() {
      listeners.abort();
      canvas.onpointerleave = canvas.onpointermove = canvas.onclick = null;

      visible = false;
      cancelAnimationFrame(raf);
      overlays.disconnect();
      observer.disconnect();
      labels.disconnect();
      resize.disconnect();

      document.removeEventListener("visibilitychange", wake);
    },
  };
}
