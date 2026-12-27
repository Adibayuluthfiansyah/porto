import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const { origin, hostname } = new URL(process.argv[2] || "http://localhost:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];

async function checkDelayedPortrait() {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === "/hero.webp") await gate;
    return route.continue();
  });
  try {
    await page.goto(origin + "/en?ref=nav#kontak", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#motion[aria-pressed=false]") && scrollY > innerHeight * 5);
    await page.locator("header [aria-pressed=false]").tap();
    await page.waitForURL(origin + "/id?ref=nav#kontak", { waitUntil: "commit" });
    await page.waitForFunction(() => document.documentElement.lang === "id" && history.state?.afterimage === 7);
    const photo = page.locator("#profil .still");
    const height = await photo.evaluate(el => el.offsetHeight);
    release();
    await photo.evaluate(el => el.decode());
    assert.equal(height, await photo.evaluate(el => el.offsetHeight), "Reserve the portrait before it loads");
    assert.ok(Math.abs((await page.locator("#kontak").boundingBox()).y) < 2);
    console.log("Footer remains aligned after a delayed portrait and language change");
  } finally {
    release();
    await page.close();
  }
}

async function check(locale) {
  const page = await browser.newPage({
    locale: "id-ID", reducedMotion: "reduce", hasTouch: true, isMobile: true,
    viewport: { width: 320, height: 568 },
  });
  page.setDefaultTimeout(8000);
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
  async function visit(path) {
    await page.goto(origin + path, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
  }
  async function inFrame(selector) {
    const box = await page.locator(selector).first().boundingBox();
    const { width, height } = page.viewportSize();
    assert.ok(box && box.y >= 0 && box.y + box.height <= height + 1 &&
      box.x >= 0 && box.x + box.width <= width + 1,
      [page.url(), width, height, selector, JSON.stringify(box)].join(" "));
  }

  await visit("/");
  assert.equal(page.url(), origin + "/en");
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  await visit("/projects?from=review#project-info-posestrip");
  assert.equal(page.url(), origin + "/en/projects?from=review#project-info-posestrip");
  await page.locator("header button[aria-pressed=false]").tap();
  await page.waitForURL(origin + "/id/projects?from=review#project-info-posestrip");
  await page.locator("#posestrip[aria-pressed=true]").waitFor();
  await page.reload();
  await page.locator("#posestrip[aria-pressed=true]").waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "id");

  await visit("/" + locale + "/about");
  await page.locator("header [aria-keyshortcuts]").tap();
  const input = page.locator("#recon-shell-input");
  const sizes = [[320,568], [360,640], [375,667], [390,844], [844,390]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const note = await page.locator(".fetch p").boundingBox();
    const top = (await input.boundingBox()).y;
    assert.ok(note.y + note.height <= (await page.locator(".command-entry").boundingBox()).y,
      "Fastfetch is clipped at " + width);
    await input.fill("z");
    assert.equal((await input.boundingBox()).y, top, "Typing moved the prompt at " + width);
    await input.fill("");
  }
  await page.locator('.command-suggestions button:text-is("help")').tap();
  await page.locator(".command-pane [role=log] .command-result").first().waitFor();
  const links = s => page.locator(s + " nav a").evaluateAll(els => els.map(a => a.pathname));
  assert.deepEqual(await links(".command-pane"), await links("#site-menu"));
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await inFrame(".command-suggestions button:last-child");
    assert.ok(await page.locator(".command-pane").evaluate(el => el.scrollHeight <= el.clientHeight + 1));
  }
  await input.fill("ls");
  await input.press("Enter");
  const list = page.locator("[role=log] > :last-child");
  await list.getByText(/6\s+\/blog/).waitFor();
  assert.match(await list.innerText(), /2\s+\/about[\s\S]+3\s+\/projects/);
  assert.ok(await list.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const log = el.parentElement.getBoundingClientRect();
    return rect.y >= log.y - 1 && rect.bottom <= log.bottom + 1;
  }), "All ls shortcuts must fit in short landscape");
  await page.keyboard.press("Escape");
  await page.locator(".shell-overlay").waitFor({ state: "hidden" });
  await page.locator("header [aria-keyshortcuts]:focus").waitFor();

  for (const [path, selector] of [
    ["contact", ".relay .copy-email button"],
    ["projects", ".exhibit-type a"],
    ["resume", ".cv-index a[download]"],
    ["blog", ".archive-deck"],
    ["missing-page", ".lost-links a:last-child"],
  ]) {
    await visit("/" + locale + "/" + path);
    for (const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1366,768]]) {
      await page.setViewportSize({ width, height });
      await inFrame(selector);
      if (path === "blog") await inFrame(".archive-sketch summary");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (path === "resume") {
        const bottom = await page.locator(".cv-index nav").evaluate(el => el.getBoundingClientRect().bottom);
        const name = await page.locator(".cv-sheet h1").boundingBox();
        if (width <= 1000) assert.ok(bottom <= name.y);
      }
    }
  }
  await page.close();
  console.log(locale, "English default, language switch, deep link, terminal and five layouts passed");
}

try {
  await checkDelayedPortrait();
  await check("en");
  await check("id");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
