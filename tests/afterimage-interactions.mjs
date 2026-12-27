import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const errors = [];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--use-angle=gl", "--use-gl=angle", "--mute-audio"],
});

try {
  for (const [width, height, locale] of [[1884, 839, "id"], [390, 844, "en"], [320, 568, "id"]]) {
    const mobile = width < 1080;
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
      reducedMotion: "no-preference",
    });
    const base = origin + "/" + locale;
    page.setDefaultTimeout(12000);
    page.on("pageerror", e => errors.push([page.url(), e.message]));
    page.on("console", e => { if (e.type() === "error") errors.push([page.url(), e.text()]); });
    await page.route("**/*", route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort());
    const snap = async name => page.screenshot({
      path: out && join(out, width + "-" + name + ".jpg"), type: "jpeg", quality: 90,
    });
    const click = locator => mobile ? locator.tap() : locator.click();
    const visit = async path => {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200);
      await page.evaluate(() => document.fonts.ready);
    };
    await visit("#posestrip");
    await page.locator("#home.live").waitFor();
    if (mobile) {
      await click(page.locator("[aria-controls=site-menu]"));
      await click(page.locator("#site-menu button[aria-haspopup]").last());
      await page.locator('#chapter-index[open] [aria-current][href="#posestrip"]').waitFor();
      await snap("chapters");
      await click(page.locator("#chapter-index button").last());
      await page.locator("#site-menu[open]").waitFor();
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("dialog[open]").count(), 0);
    }
    const pixels = async image => sharp(image).resize(128, 90, { fit: "fill" }).greyscale().raw().toBuffer();
    for (const [section, id, marker] of [["posestrip", "shutter", "3"], ["dinsos", "file", "ARS-0042"], ["o7ong", "bill", "PDF"]]) {
      const button = page.locator("#" + id);
      await page.locator("#" + section).evaluate(el => el.scrollIntoView({behavior:"instant"}));
      await page.waitForFunction(key => Math.abs(document.getElementById(key).getBoundingClientRect().top) < 2, section);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const before = await pixels(await snap(id + "-before"));
      await click(button);
      await page.waitForFunction(([key, text]) => {
        const b = document.getElementById(key);
        return b.ariaPressed === "true" && b.nextElementSibling.textContent.includes(text)
          && !b.nextElementSibling.textContent.includes("…");
      }, [id,marker]);
      const after = await pixels(await snap(id + "-after"));
      const delta = after.reduce((count, v, i) => count + Number(Math.abs(before[i] - v) > 35), 0);
      console.log(width, section, "changed pixels", delta);
      assert.ok(delta > 35);
      await click(button);
      await click(button);
      await click(button);
      assert.equal(await button.getAttribute("aria-pressed"), "false");
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit("/blog/afterimage");
    const gallery = page.locator(".desk-frames");
    await gallery.scrollIntoViewIfNeeded();
    await gallery.locator("img").evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    const first = await gallery.locator('img[aria-hidden="false"]').getAttribute("src");
    await click(page.locator(".figure-choices button").nth(1));
    assert.notEqual(first, await gallery.locator('img[aria-hidden="false"]').getAttribute("src"));
    await visit("/blog/line-02");
    for (const [i, count] of [3, 3, 2].entries()) {
      await click(page.locator(".figure-choices button").nth(i));
      assert.equal(await page.locator(".rust-view code").count(), count);
      assert.equal(await page.locator(".rust-view code:last-child").textContent(), "0" + count + "}");
    }
    await visit("/blog/riffkernel");
    for (const string of await page.locator(".string-loop").all()) {
      await click(string);
      await page.locator('.string-loop[data-playing="true"]').waitFor();
    }
    await page.locator('.string-loop[data-playing="true"]').waitFor({state:"hidden"});
    await visit("/projects#project-info-riffkernel");
    const demo = page.locator(".tone-demo");
    const play = demo.locator("button").first();
    await click(play);
    const sample = async red => page.waitForFunction(expected => {
      const canvas = document.querySelector(".tone-demo canvas");
      const bytes = canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
      let min = canvas.height, max = 0;
      for (let i = 0; i < bytes.length; i += 4) {
        if (bytes[i+3] < 127 || (bytes[i+1] < 160) !== expected) continue;
        const y = Math.floor(i / 4 / canvas.width);
        min = Math.min(min,y);
        max = Math.max(max,y);
      }
      return max - min > 12;
    }, red);
    await sample(true);
    await snap("tone");
    await click(demo.locator("[aria-pressed]"));
    await sample(false);
    await click(play);
    assert.ok(await demo.locator("canvas").evaluate(c =>
      c.getContext("2d").getImageData(0, 0, c.width, c.height).data.every(n => !n)));
    await page.locator("header [aria-keyshortcuts]").click();
    const input = page.locator("#recon-shell-input");
    await input.fill("hlep");
    await input.press("Enter");
    const fix = page.locator('[role="log"] .command-result').last();
    assert.match(await fix.innerText(), /help/);
    await click(fix);
    await page.locator('[role="log"] > :last-child .command-result').first().waitFor();
    await page.close();
    console.log(locale, width, "passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
