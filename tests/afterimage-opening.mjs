import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--use-angle=gl", "--use-gl=angle"],
});

async function sample(page) {
  const screenshot = await page.screenshot();
  return sharp(screenshot).resize(96, 64, { fit: "fill" }).removeAlpha().raw().toBuffer();
}

function difference(a, b) {
  return a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length;
}

function keyArea(frame) {
  let red = 0;
  for (let i = 96 * 8 * 3; i < 96 * 45 * 3; i += 3) {
    if (frame[i] > 95 && frame[i] > 1.7 * frame[i + 1] && frame[i] > 1.5 * frame[i + 2]) red++;
  }
  return red;
}

async function check(width, height, scrolled) {
  const mobile = width < 1080;
  const home = mobile ? "/en" : "/id";
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.origin === "https://www.googletagmanager.com" && url.pathname === "/gtag/js") {
      return route.fulfill({ contentType: "application/javascript", body: "" });
    }
    return route.abort();
  });
  page.setDefaultTimeout(20000);
  await page.addInitScript(() => {
    window.workspaceFlash = false;
    const arrival = new MutationObserver(records => {
      const home = records.find(record => record.target.id === "home")?.target;
      if (!home?.dataset.arrival) return;
      window.documentArrival = home.dataset.arrival;
      arrival.disconnect();
    });
    arrival.observe(document, { subtree: true, attributeFilter: ["data-arrival"] });
    function watch() {
      const fallback = document.querySelector("#home .negative .studio");
      if (fallback && getComputedStyle(fallback).display !== "none") window.workspaceFlash = true;
      requestAnimationFrame(watch);
    }
    requestAnimationFrame(watch);
  });
  async function navigate(path) {
    if (mobile) await page.locator("[aria-controls=site-menu]").tap();
    const link = page.locator('header nav a:visible[href="' + home + path + '"]');
    if (mobile) await link.tap();
    else await link.click();
    await page.waitForURL(origin + home + path);
  }
  async function opening() {
    await page.locator(".negative.spatial").waitFor();
    const plate = page.locator(".negative");
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.match(await plate.getAttribute("class"), /playing/);
    assert.equal(await page.locator("#home > script").count(), 0, "Client navigation must not mount the document bootstrap");
    const start = await sample(page);
    await page.locator(".negative.playing.revealing").waitFor();
    const moving = await sample(page);
    await page.locator(".negative.spatial.erased:not(.playing)").waitFor();
    const desk = await sample(page);
    const changes = [difference(start, moving), difference(moving, desk)];
    const areas = [keyArea(start), keyArea(desk)];
    console.log(width, { scrolled, changes, areas });
    assert.equal(await page.evaluate(() => window.workspaceFlash), false, "Workspace appeared before WebGL");
    assert.ok(areas[0] > 100 && areas[0] > 4 * areas[1], "Expected a close-up of the red key");
    assert.ok(changes.every(delta => delta > 2), "Camera must move from the key to the desk");
    assert.equal(await plate.locator("canvas").count(), 1);
  }
  try {
    await page.goto(origin + home + "/resume");
    await page.locator("header nav").first().waitFor({ state: "attached" });
    const documentStart = await page.evaluate(() => performance.timeOrigin);
    if (scrolled) {
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      await page.waitForFunction(() => scrollY > innerHeight);
    }
    await navigate("");
    await opening();
    await navigate("/about");
    await page.locator("#home").waitFor({ state: "detached" });
    if (mobile) await navigate("");
    else await page.locator("header a[aria-label]").first().click();
    await opening();
    assert.equal(await page.evaluate(() => performance.timeOrigin), documentStart);
    assert.equal(await page.evaluate(() => window.documentArrival), undefined);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".negative.spatial.playing").waitFor();
    assert.equal(await page.evaluate(() => window.documentArrival), "opening", "Document reload must run the bootstrap");
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

try {
  await check(390, 844, false);
  await check(1884, 839, true);
} finally {
  await browser.close();
}
