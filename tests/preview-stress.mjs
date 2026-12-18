import { chromium, expect } from "@playwright/test";

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:4352");
const minutes = Number(process.argv[2] ?? 15);
if (!["127.0.0.1", "localhost"].includes(base.hostname) || base.port === "3000")
  throw new Error("Use a separate local production server.");
if (!Number.isFinite(minutes) || minutes <= 0) throw new Error("Invalid duration");

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});

try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === base.origin
      ? route.continue()
      : route.fulfill({ status: 204 }),
  );
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.name));
  await page.addInitScript(() => {
    const counts = { frames: 0, uploads: 0, textures: 0, buffers: 0, programs: 0 };
    window.previewStats = counts;
    const gl = WebGL2RenderingContext.prototype;
    let shellPass = 0;
    for (const [method, key, delta] of [
      ["createTexture", "textures", 1], ["deleteTexture", "textures", -1],
      ["createBuffer", "buffers", 1], ["deleteBuffer", "buffers", -1],
      ["createProgram", "programs", 1], ["deleteProgram", "programs", -1],
      ["texImage2D", "uploads", 1],
      // Count the final shell pass after the rear shell and appendages.
      ["drawElements", "frames", 1],
    ]) {
      const original = gl[method];
      gl[method] = function (...args) {
        const result = original.apply(this, args);
        if (this.canvas.closest(".preview-window")) {
          if (key !== "frames" || (args[3] > 0 && ++shellPass % 2 === 0)) counts[key] += delta;
        }
        return result;
      };
    }
  });
  const cdp = await page.context().newCDPSession(page);
  const stats = () => page.evaluate(() => window.previewStats);
  const canvas = page.locator(".preview-window .bell-surface");
  const ready = () => expect(canvas).toHaveAttribute("data-ready", "true");
  await page.goto(new URL("/en/projects#creed", base).href);
  await ready();
  await expect(canvas).toHaveAttribute("data-mode", "webgl");

  async function select(index, target = canvas) {
    await page.evaluate((i) => document.querySelectorAll(".outlet")[i].click(), index);
    await page.waitForFunction((i) => {
      const image = document.querySelector(".preview-window img");
      return document.querySelectorAll(".outlet")[i].getAttribute("aria-pressed") === "true"
        && image.complete && image.naturalWidth && image.currentSrc === image.src;
    }, index);
    await expect(target).toHaveAttribute("data-ready", "true");
  }

  await select(1);
  await expect.poll(async () => (await stats()).uploads).toBe(2);
  await select(0);
  await page.waitForTimeout(600);
  expect((await stats()).uploads).toBe(2);
  const still = page.locator(".bell-still");
  for (let i = 0; i < 5; i++) {
    const extension = await canvas.evaluateHandle((element) =>
      element.getContext("webgl2").getExtension("WEBGL_lose_context"),
    );
    await extension.evaluate((gl) => gl.loseContext());
    await expect(canvas).toHaveAttribute("data-failed", "true");
    await expect(still).toBeVisible();
    const before = await still.evaluate((el) => el.toDataURL());
    await select((i + 1) % 5, still);
    await expect.poll(() => still.evaluate((el, previous) =>
      el.toDataURL() !== previous, before)).toBe(true);
    await expect(page.locator(".preview-window img")).toHaveCSS("opacity", "0");
    await extension.evaluate((gl) => gl.restoreContext());
    await extension.dispose();
    await ready();
    await expect(still).toBeHidden();
    expect(await canvas.evaluate((el) => el.getContext("webgl2").getError())).toBe(0);
  }
  const start = Date.now();
  let previous = await stats();
  let cycle = 0;
  while (Date.now() - start < minutes * 60000) {
    await select(++cycle % 5);
    await page.setViewportSize(cycle % 2
      ? { width: 844, height: 390 }
      : { width: 390, height: 844 });
    await page.waitForTimeout(10000);
    const current = await stats();
    expect(current.frames).toBeGreaterThan(previous.frames);
    expect(current).toMatchObject({ textures: 2, buffers: 1, programs: 1 });
    if (cycle === 1 || cycle % 6 === 0 || Date.now() - start >= minutes * 60000) {
      await cdp.send("Runtime.discardConsoleEntries");
      await cdp.send("HeapProfiler.collectGarbage");
      const { usedSize } = await cdp.send("Runtime.getHeapUsage");
      const dom = await cdp.send("Memory.getDOMCounters");
      console.log(JSON.stringify({ cycle, seconds: (Date.now() - start) / 1000, ...current, ...dom, usedSize }));
    }
    previous = current;
  }
  await page.evaluate(() => document.querySelector('.river-nav a[href="/en/contact"]').click());
  await page.waitForSelector("address button");
  await expect.poll(stats).toMatchObject({ textures: 0, buffers: 0, programs: 0 });
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
