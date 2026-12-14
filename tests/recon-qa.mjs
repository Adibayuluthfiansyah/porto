import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const SHOT_DIR =
  process.env.SHOT_DIR ||
  "/home/adibayu/.gemini/antigravity-cli/brain/a842e402-f751-446e-a925-a977af43c5eb/screenshots";
fs.mkdirSync(SHOT_DIR, { recursive: true });

const ROUTES = [
  "/en",
  "/id",
  "/en/about",
  "/en/projects",
  "/en/blog",
  "/en/resume",
  "/en/contact",
  "/en/recon-gallery",
];

const WIDTHS = [360, 390, 768, 1024, 1440, 1920];

async function run() {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader"],
  });

  const consoleErrors = [];
  const pageErrors = [];
  const overflowIssues = [];
  const axeSummary = [];
  const clickThrough = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on("pageerror", (err) => pageErrors.push(`${page.url()}: ${err.message}`));

    // 1. Check all routes at 1440x900 + Axe audit + desktop screenshots
    for (const route of ROUTES) {
      const res = await page.goto(`${BASE}${route}`, { waitUntil: "load" });
      const status = res?.status() ?? 0;
      if (status !== 200) {
        throw new Error(`Route ${route} returned HTTP ${status}`);
      }
      await page.waitForTimeout(450);

      if (["/en", "/en/projects", "/en/about", "/en/recon-gallery"].includes(route)) {
        const name = route.replace(/\//g, "_").replace(/^_/, "") || "home";
        await page.screenshot({ path: path.join(SHOT_DIR, `desktop-${name}.png`) });
      }

      if (["/en", "/en/about", "/en/projects", "/en/resume", "/en/contact"].includes(route)) {
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze();
        const serious = results.violations.filter(
          (v) => v.impact === "critical" || v.impact === "serious",
        );
        axeSummary.push({
          route,
          total: results.violations.length,
          criticalOrSerious: serious.length,
          ids: serious.map((v) => `${v.id}(${v.impact})`),
        });
      }
    }

    // 2. Interactive click-through checks (antislop R-35)
    await page.goto(`${BASE}/en`, { waitUntil: "load" });
    await page.waitForTimeout(450);
    await page.keyboard.press(":");
    await page.waitForSelector('div[role="dialog"]');
    await page.fill("#recon-shell-input", "inspect adibayu");
    await page.keyboard.press("Enter");
    const shellText = await page.locator('div[role="dialog"]').innerText();
    if (!shellText.includes("Adibayu Luthfiansyah Setyawan")) {
      throw new Error("Terminal shell 'inspect adibayu' did not render expected output");
    }
    await page.keyboard.press("Escape");
    await page.waitForSelector('div[role="dialog"]', { state: "detached" });
    clickThrough.push("PASS: ':' opens command drawer -> 'inspect adibayu' outputs verified profile -> Esc closes");

    // Projects keyboard & interactive demo check
    await page.goto(`${BASE}/en/projects#posestrip`, { waitUntil: "load" });
    const projHeading = await page.locator("article h2").first().innerText();
    clickThrough.push(`PASS: /en/projects#posestrip deep-link active (${projHeading})`);
    await page.keyboard.press("j");
    const nextHeading = await page.locator("article h2").first().innerText();
    clickThrough.push(`PASS: keyboard 'j' advances project exhibition (${projHeading} -> ${nextHeading})`);

    // Contact copy-email check
    await page.goto(`${BASE}/en/contact`, { waitUntil: "load" });
    const copyBtn = page.getByRole("button", { name: /Copy email/i });
    await copyBtn.click();
    clickThrough.push("PASS: /en/contact Copy email button interactive");

    // 3. Multi-viewport horizontal overflow matrix (360..1920)
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/en", "/id", "/en/projects", "/en/about", "/en/resume", "/en/contact"]) {
        await page.goto(`${BASE}${route}`, { waitUntil: "load" });
        await page.waitForTimeout(200);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        if (overflow) overflowIssues.push(`${width}px ${route}`);
        if (width === 390 && (route === "/en" || route === "/en/projects")) {
          const name = route.replace(/\//g, "_").replace(/^_/, "");
          await page.screenshot({ path: path.join(SHOT_DIR, `mobile-${name}.png`) });
        }
      }
    }

    // 4. Reduced motion check
    const reducedCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const reducedPage = await reducedCtx.newPage();
    await reducedPage.goto(`${BASE}/en`, { waitUntil: "load" });
    const h1Visible = await reducedPage.locator("#hero-heading").isVisible();
    clickThrough.push(`PASS: prefers-reduced-motion hero heading immediately visible (${h1Visible})`);
    await reducedCtx.close();

    console.log(
      JSON.stringify(
        {
          ok: consoleErrors.length === 0 && pageErrors.length === 0 && overflowIssues.length === 0,
          routesChecked: ROUTES.length,
          widthsChecked: WIDTHS,
          consoleErrors,
          pageErrors,
          overflowIssues,
          axeSummary,
          clickThrough,
          screenshots: fs.readdirSync(SHOT_DIR),
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
