import { chromium, firefox, webkit, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const base = process.env.BASE_URL || "http://127.0.0.1:3000";
const shots =
  process.env.SHOT_DIR || fs.mkdtempSync(path.join(os.tmpdir(), "estuary-"));
const engine = process.env.BROWSER || "chromium";
const type = { chromium, firefox, webkit }[engine];
const profiles = [
  [320, 680],
  [360, 740],
  [375, 812],
  [390, 844],
  [414, 896],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
  [844, 390],
  [667, 375],
];
const pages = ["", "/about", "/projects", "/resume", "/contact", "/blog"];
const reports = [],
  issues = [],
  errors = [];
fs.mkdirSync(shots, { recursive: true });
const browser = await type.launch(
  engine === "chromium"
    ? {
        executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
        args: ["--enable-unsafe-swiftshader"],
      }
    : { executablePath: process.env.BROWSER_PATH },
);
try {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
  });
  const external = new Set();
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(base).origin) return route.continue();
    external.add(url.origin);
    return route.fulfill({ status: 204, body: "" });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || /hydration|did not match/i.test(m.text()))
      errors.push(m.text().slice(0, 180));
  });
  for (const locale of ["en", "id"]) {
    for (const route of pages) {
      const key = locale + route;
      const res = await page.goto(base + "/" + key);
      expect(res.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("main h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      for (const [width, height] of profiles) {
        await page.setViewportSize({ width, height });
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => r())),
            ),
        );
        const layout = await page.evaluate(() => {
          const box = (e) => e.getBoundingClientRect();
          const controls = [
            ...document.querySelectorAll(
              ".riverhead a,.riverhead button,.outlet,.editionPrint,.river-intro,.river-jumps",
            ),
          ].filter((e) => box(e).width);
          const collisions = [];
          for (const [i, el] of controls.entries()) {
            const a = box(el);
            if (a.right > innerWidth + 1 || a.left < 0 || a.top < 0)
              collisions.push("edge " + el.className);
            for (const other of controls.slice(i + 1)) {
              const b = box(other);
              if (
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
              )
                collisions.push(el.className + " vs " + other.className);
            }
          }
          const small = [...document.querySelectorAll("a,button")]
            .filter(
              (e) =>
                box(e).width > 0 &&
                (box(e).width < 24 || box(e).height < 24) &&
                !e.classList.contains("sr-only"),
            )
            .map((e) => e.textContent.slice(0, 20));
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            collisions,
            small,
          };
        });
        if (
          layout.overflow > 1 ||
          layout.collisions.length ||
          layout.small.length
        )
          issues.push({ key, width, ...layout });
        if ([320, 390, 768, 1440].includes(width)) {
          const name = key.replace("/", "-");
          await page.screenshot({
            path: path.join(shots, name + "-" + width + ".jpg"),
            quality: 84,
          });
        }
        if ((width === 390 || width === 1440) && engine === "chromium") {
          const { violations } = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          reports.push({
            key,
            width,
            violations: violations.map((v) => [
              v.id,
              v.impact,
              v.nodes.map((n) => n.target),
            ]),
          });
        }
      }
      console.log("checked", key, issues.length);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "/en");
  await expect(page.locator(".riverfield")).toHaveAttribute("style", /width/);
  const highlighted = page.locator(".outlet[data-active]");
  await expect(highlighted).toHaveCount(0);
  expect(
    await page.locator("canvas").evaluate(async (c) => {
      const before = c.toDataURL();
      await new Promise((r) => setTimeout(r, 420));
      return before === c.toDataURL();
    }),
  ).toBeTruthy();
  await page.keyboard.press("ArrowUp");
  await expect(page.locator(".outlet").last()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(highlighted).toContainText("CREED");
  await page.keyboard.press(":");
  const input = page.locator("#recon-shell-input");
  await input.fill("inspect adibayu");
  await input.press("Enter");
  await expect(page.locator(".terminal-output")).toContainText(
    "Adibayu Luthfiansyah Setyawan",
  );
  await input.fill("ls | grep rust");
  await input.press("Enter");
  await expect(page.locator(".command-result")).toHaveCount(2);
  await input.fill("open pose");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("ls | grep rust");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("open pose");
  await input.press("Tab");
  await expect(input).toHaveValue("open posestrip");
  await input.fill("inspect dinsos");
  await input.press("Enter");
  await expect(page.locator(".terminal-output").last().locator("a")).toHaveAttribute(
    "href", "https://github.com/DinsosKubuRaya/DinsosFrontend",
  );
  await input.fill("contact");
  await input.press("Enter");
  await expect(page.locator('.terminal-output a[href^="mailto:"]')).toHaveCount(1);
  await input.press("Escape");
  await expect(page.locator('div[role="dialog"]')).toHaveCount(0);
  await expect(page.locator(".river-tools>button")).toBeFocused();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".flow-toggle").click();
  const pose = await page.locator(".outlet").nth(2).boundingBox();
  await page.mouse.move(pose.x - 22, pose.y + pose.height / 2);
  await expect(page.locator(".riverfield")).toHaveCSS("cursor", "pointer");
  await expect(highlighted).toContainText("PoseStrip");
  await page.mouse.click(pose.x - 22, pose.y + pose.height / 2);
  await expect(page).toHaveURL(/projects#posestrip$/);
  await expect(page.locator(".flow-toggle")).toHaveAccessibleName(
    "Resume motion",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base + "/en/projects#posestrip");
  await expect(page.locator(".outlet[aria-pressed=true]")).toContainText(
    "PoseStrip",
  );
  await page.keyboard.press("j");
  await expect(page.locator(".outlet[aria-pressed=true]")).toContainText(
    "Dinsos",
  );
  await page.keyboard.press("ArrowUp");
  await expect(page.locator(".outlet[aria-pressed=true]")).toContainText(
    "PoseStrip",
  );
  await expect(page.locator(".exposure canvas[data-ready]")).toBeVisible();
  await page.tap(".exposure");
  await expect(page.locator("dialog[open]")).toBeVisible();
  const stage = page.locator(".proof-stage");
  await stage.locator("img").evaluate(img => img.decode());
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(stage).toHaveAttribute("data-zoomed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(stage).not.toHaveAttribute("data-zoomed", "true");
  await expect(page.locator(".proof-controls span")).toHaveText("2 / 3");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.tap(".river-jumps a:first-child");
  await expect(page).toHaveURL(/#project-info-posestrip$/);
  await expect(page.locator("figcaption button[aria-pressed=true]")).toHaveText("02");
  await page.reload();
  await expect(page.locator(".editionLead h2")).toHaveText("PoseStrip");
  await expect(page.locator(".editionLead h2")).toBeInViewport();
  await page.locator(".case-next").click();
  await expect(page).toHaveURL(/#project-info-dinsos-kubu-raya$/);
  await page.locator(".editionDemo button").nth(2).click();
  await expect(page.locator(".editionDemo button").nth(2)).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(page.locator(".editionLead h2")).toHaveText("PoseStrip");
  await page.locator(".river-tools [role=group] button").last().click();
  await expect(page).toHaveURL(/id\/projects#project-info-posestrip$/);
  await expect(page.locator(".editionLead h2")).toHaveText("PoseStrip");
  await page.goto(base + "/en/contact");
  await page.evaluate(() => document.fonts.ready);
  const emailLines = await page.locator("address a").evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const fragments = Array.from(range.getClientRects()).filter(rect => rect.width > 0);
    return new Set(fragments.map(rect => Math.round(rect.top))).size;
  });
  expect(emailLines).toBe(1);
  await page.setViewportSize({ width: 1440, height: 900 });
  if (engine === "chromium") {
    await context.grantPermissions(["clipboard-write", "clipboard-read"]);
    const copy = page.getByRole("button", { name: /Copy email/i });
    await copy.click();
    await expect(page.locator("address button")).toContainText("Copied");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.previewFlashes = [];
    function inspectFrame() {
      const img = document.querySelector(".preview-window img");
      if (img && (getComputedStyle(img).opacity !== "0" ||
          !img.getAttribute("src")?.includes("posestrip"))) {
        window.previewFlashes.push(img.getAttribute("src"));
      }
      if (!document.querySelector(".riverfield[data-ready]")) {
        requestAnimationFrame(inspectFrame);
      }
    }
    requestAnimationFrame(inspectFrame);
  });
  for (const path of ["/en", "/en/projects#posestrip"]) {
    await page.goto(base + path);
    await page.reload();
    await expect(page.locator(".riverfield")).toHaveCSS("opacity", path === "/en" ? "1" : "0.94");
    if (path.includes("#")) {
      await expect(page.locator(".exposure")).toHaveCSS("opacity", "1");
      await expect(page.locator(".outlet[aria-pressed=true]")).toHaveText("PoseStrip");
      expect(await page.evaluate(() => window.previewFlashes)).toEqual([]);
    }
  }
  if (await page.locator('.preview-window canvas[data-mode="webgl"]').count()) {
    await page.evaluate(() => sessionStorage.removeItem("currents:paused"));
    await page.addInitScript(() => {
      const proto = WebGL2RenderingContext.prototype;
      const draw = proto.drawElements;
      window.bellFrames = [];
      let pending = false;
      proto.drawElements = function (...args) {
        if (!pending && this.canvas.closest(".preview-window")) {
          pending = true;
          requestAnimationFrame((t) => {
            window.bellFrames.push(t);
            pending = false;
          });
        }
        return draw.apply(this, args);
      };
    });
    await page.reload();
    await page.waitForFunction(() => window.bellFrames.length > 0);
    await page.waitForTimeout(4000);
    const frames = await page.evaluate(() => window.bellFrames.map(t => t - window.bellFrames[0]));
    const entry = frames.filter(t => t < 700).length;
    const idle = frames.filter(t => t >= 1000 && t < 4000).length;
    console.log("WebGL frames in first 700ms", entry, "idle FPS", Math.round(idle / 3));
    expect(entry).toBeGreaterThan(1);
    expect(idle).toBeGreaterThan(1);
  }
  console.log("interactions complete", browser.version(), [...external]);
} finally {
  const result = {
    engine,
    profiles,
    routes: pages.length * 2,
    issues,
    errors,
    reports,
  };
  fs.writeFileSync(
    path.join(shots, "summary.json"),
    JSON.stringify(result, null, 2),
  );
  if (
    issues.length ||
    errors.length ||
    reports.some((r) => r.violations.length)
  )
    process.exitCode = 1;
  await browser.close();
}
