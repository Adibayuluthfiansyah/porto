import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--use-angle=gl", "--use-gl=angle", "--mute-audio"],
});
const errors = [];
async function pageFor(options) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(20000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  return page;
}

try {
  const mobile = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
  const page = await pageFor({ ...mobile, reducedMotion: "no-preference" });
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  let requested = false;
  await page.route("**/afterimage/guitar.webp", async route => {
    requested = true;
    await hold;
    await route.continue();
  });
  try {
    await page.goto(origin + "/en", { waitUntil: "domcontentloaded" });
    await page.locator(".negative.spatial.playing").waitFor();
    for (const control of ["site-menu", "chapter-index"]) {
      await page.locator('header button:visible[aria-controls="' + control + '"]').tap();
      await page.locator(".negative.sleeping").waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".negative:not(.sleeping)").waitFor();
    }
    await page.locator("#home.live .negative.spatial.erased").waitFor();
    assert.equal(requested, false, "A later chapter requested a photo at the opening");
    await page.locator('header button[aria-label="Terminal"]').tap();
    await page.locator("#main[inert] .negative.sleeping").waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".negative:not(.sleeping)").waitFor();
    await page.evaluate(() => document.querySelector("#posestrip").scrollIntoView({behavior:"instant"}));
    await page.locator("#home.live #shutter").tap();
    await page.waitForFunction(() => document.querySelector("#shutter").ariaPressed === "true");
    assert.ok(requested);
  } finally {
    release();
  }
  await page.waitForFunction(() => document.querySelector("#riffkernel .still").naturalWidth > 0);
  for (const [width, height] of [[844,390], [390,844]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const canvas = document.querySelector("#home.live #world canvas");
      return canvas && Math.abs(canvas.width / canvas.height - innerWidth / innerHeight) < .01;
    });
    assert.equal(await page.locator("#world canvas").count(), 1);
  }
  await page.close();
  console.log("OK - blocked texture, menu, chapters, terminal, orientation");

  for (const lang of ["en", "id"]) {
    const url = origin + "/" + lang;
    const reader = await pageFor({ viewport: { width: 1884, height: 839 }, reducedMotion: "reduce" });
    for (const [path, nav, ids] of [
      ["/resume", ".cv-index", ["cv-profile","cv-experience","cv-projects","cv-education"]],
      ["/blog/line-02", ".notes-reader aside", ["heading-1","heading-2"]],
    ]) {
      await reader.goto(url + path);
      await reader.evaluate(() => document.fonts.ready);
      for (const id of ids) {
        await reader.locator(nav + ' a[href="#' + id + '"]').click();
        await reader.locator(nav + ' a[aria-current=location][href="#' + id + '"]').waitFor();
      }
      await reader.locator("#" + ids[0]).evaluate(el => el.scrollIntoView({behavior:"instant"}));
      await reader.locator(nav + ' a[aria-current=location][href="#' + ids[0] + '"]').waitFor();
      assert.equal(await reader.locator(nav + " [aria-current]").count(), 1);
    }
    await reader.close();

    const quiet = await pageFor({ ...mobile, reducedMotion:"reduce" });
    await quiet.addInitScript(() => { window.AudioContext = undefined; });
    await quiet.goto(url + "#riffkernel");
    await quiet.locator("#instrument[data-unavailable] #audioState").waitFor();
    assert.equal(await quiet.locator("#instrument button:visible").count(), 0);
    await quiet.goto(url + "/blog/riffkernel");
    assert.equal(await quiet.locator("div.string-loop").count(), 2);
    await quiet.close();

    const plain = await pageFor({ ...mobile, javaScriptEnabled: false });
    await plain.goto(url + "/about");
    await plain.locator('#skills a[href$="#project-info-posestrip"]:visible').click();
    await plain.waitForURL(url + "/projects#project-info-posestrip");
    const target = plain.locator("#project-info-posestrip + noscript h2");
    assert.match(await target.innerText(), /posestrip/i);
    await expect(target).toBeInViewport({ ratio: 1 });
    await plain.locator("header [hreflang]").click();
    await plain.waitForURL(origin + (lang === "en" ? "/id" : "/en") + "/projects");
    await plain.locator("header summary").click();
    await plain.locator('header details a[href$="/contact"]').click();
    await plain.waitForURL(origin + (lang === "en" ? "/id" : "/en") + "/contact");
    await plain.close();
    console.log("OK - " + lang + " reading, CV, silent audio, static project links and language");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
