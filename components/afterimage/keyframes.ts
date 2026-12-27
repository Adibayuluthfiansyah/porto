import { nightMap, promptText } from "./blackout";
import { demo, demoCommit, demoFile, demoOutput } from "./demo";
import type { Cue, Playback, Textures } from "./keyboard";

function buffer(font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 32 * 18;
  canvas.height = 32 * 40;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.font = `400 30px ${font}`;
  pen.fontKerning = "none";
  const paper = "#d5d9d6", ash = "#93a2a9", coral = "#ed806e", ice = "#b0cacc", straw = "#d4c5ab";
  const write = (line: number, column: number, value: string, color = paper) => {
    pen.fillStyle = color;
    for (let i = 0; i < value.length; i++) pen.fillText(value[i], column * 18 + i * 18, line * 40 + 31);
  };
  write(0, 0, demoFile);
  write(0, 10, "[+]", straw);
  write(1, 0, "01", ash);
  write(1, 4, demo[0].slice(0, 2), coral);
  write(1, 7, demo[0].slice(3, 7), ice);
  write(1, 11, demo[0].slice(7));
  write(2, 0, "02", coral);
  const quote = demo[1].indexOf('"');
  const end = demo[1].lastIndexOf('"') + 1;
  write(2, 4, demo[1].slice(0, quote), ice);
  write(2, 4 + quote, demo[1].slice(quote, end), straw);
  write(2, 4 + end, demo[1].slice(end));
  write(3, 0, "03", ash);
  write(3, 4, demo[2]);
  write(4, 0, "~", "#536277");
  write(5, 0, "NORMAL", "#fff");
  write(5, 8, "rust  2:1", ash);
  write(6, 0, "~/creed", ice);
  write(6, 8, "(main)", ash);
  write(7, 0, "❯ rustc", ice);
  write(7, 8, demoFile);
  write(8, 0, "❯ ./demo", ice);
  write(9, 0, "❯ " + promptText.slice(0, 5), ice);
  write(9, 7, promptText.slice(5));
  write(10, 0, demoOutput, coral);
  write(11, 0, "❯", ice);
  write(14, 0, "morn1ngst4r", ash);
  write(15, 0, "fish", ice);
  write(16, 0, "nvim", ice);
  write(17, 0, ":w", straw);
  write(18, 0, "written", "#add9a8");
  write(19, 0, "Pontianak", straw);
  write(20, 0, demoCommit, ash);
  write(21, 0, "creed/" + demoFile);
  write(22, 0, "tmux", ice);
  write(22, 6, "1:creed*  2:riffkernel-");
  write(23, 0, `${demoCommit}  ${demoFile}:2`, ash);
  write(25, 0, "main", "#add9a8");
  write(26, 0, "tmux   1:creed*");
  write(27, 0, "❯ " + promptText, ice);
  write(28, 0, "CREED / history (demo)", ice);
  write(29, 0, demo[1], "#ff806b");
  write(31, 0, demo[1]);
  return canvas;
}

type Lens = { update: (msg: Playback) => void; close: () => void };

export async function keyframes(
  canvas: HTMLCanvasElement,
  sources: Omit<Record<keyof Textures, HTMLImageElement>, "editor" | "atlas">,
  font: string,
  signal: AbortSignal,
  cue: (stage: Cue) => void,
  local: boolean,
): Promise<Lens | undefined> {
  const worker = !local && typeof Worker !== "undefined" &&
    typeof canvas.transferControlToOffscreen === "function" && typeof OffscreenCanvas !== "undefined"
    ? new Worker(new URL("./keys.worker.ts", import.meta.url))
    : undefined;
  const close = () => {
    if (!worker) return;
    worker.onmessage = worker.onerror = worker.onmessageerror = null;
    worker.terminate();
  };
  if (worker) {
    worker.onmessage = ({ data }: MessageEvent<Cue>) => cue(data);
    worker.onerror = worker.onmessageerror = () => cue("lost");
    signal.addEventListener("abort", close, { once: true });
  }

  const images = {} as Textures;
  const load = async (name: keyof Textures, source: HTMLImageElement | HTMLCanvasElement) => {
    if (source instanceof HTMLImageElement) await source.decode();
    if (!signal.aborted) images[name] = await createImageBitmap(source, { premultiplyAlpha: "none" });
  };
  let transferred = false;
  try {
    const decoded = await Promise.allSettled([
      load("legends", sources.legends),
      load("wood", sources.wood),
      load("studio", sources.studio),
      document.fonts.load("400 30px " + font).then(() => {
        if (!signal.aborted) return load("editor", buffer(font));
      }),
    ]);
    if (signal.aborted || decoded.some((r) => r.status === "rejected")) return;
    if (worker) {
      const target = canvas.transferControlToOffscreen();
      worker.postMessage({ canvas: target, images }, [target, ...Object.values(images)]);
      transferred = true;
      return { update: (msg) => worker.postMessage(msg), close };
    }
    await load("atlas", nightMap(document.createElement("canvas")));
    if (signal.aborted) return;
    const { projector } = await import("./keyboard");
    if (signal.aborted) return;
    canvas.addEventListener("webglcontextlost", () => cue("lost"), { signal });
    try {
      return projector(canvas, images, cue);
    } catch (error) {
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
      throw error;
    }
  } finally {
    signal.removeEventListener("abort", close);
    if (!transferred) {
      if (!signal.aborted) close();
      Object.values(images).forEach(image => image.close());
    }
  }
}
