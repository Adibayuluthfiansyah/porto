import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--use-angle=gl", "--use-gl=angle"],
});

async function portraitPixels(page, width, height, mobile) {
  const image = await page.screenshot({ scale: "css" });
  const pixels = await sharp(image).removeAlpha().raw().toBuffer();
  const left = mobile ? 0 : Math.floor(width / 2);
  const bottom = mobile ? Math.floor(height * .425) : height;
  let silver = 0;
  let line = false;
  for (let y = 75; y < bottom; y++) {
    let row = 0;
    for (let x = left; x < width; x++) {
      const i = (y * width + x) * 3;
      const red = pixels[i], green = pixels[i + 1], blue = pixels[i + 2];
      if (green > 68 && Math.abs(red - blue) < 23 && Math.abs(red - green) < 20) row++;
    }
    silver += row;
    if (row > .9 * (width - left)) line = true;
  }
  return { silver, line };
}

try {
  for (const [width, height] of [[390, 844], [1884, 839]]) {
    const mobile = width < 800;
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: "no-preference",
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.goto(origin + "/en#profil");
    await page.waitForFunction(() => document.querySelector("#home.live") &&
      Math.abs(document.querySelector("#profil").getBoundingClientRect().top) < 1);
    await page.evaluate(() => document.fonts.ready);
    const profile = page.locator("#profil");
    await profile.focus();
    const move = async phase => {
      await page.evaluate(async phase => {
        const stops = ["o7ong", "profil", "kontak"].map(id => document.getElementById(id).getBoundingClientRect().top + scrollY);
        const start = phase < 6 ? 0 : 1;
        const top = stops[start] + (phase - 5 - start) * (stops[start + 1] - stops[start]);
        scrollTo({ top, behavior: "instant" });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, phase);
    };
    await move(6);
    const still = await portraitPixels(page, width, height, mobile);
    assert.ok(still.silver > width * height * .01, "Portrait missing from the live scene");
    for (const phase of [5.8, 5, 5.8, 6, 7, 6]) {
      await move(phase);
      await page.waitForFunction(value => Math.abs(history.state?.afterimage - value) < .003, phase);
      if (phase !== 5.8 && phase !== 6) continue;
      const frame = await portraitPixels(page, width, height, mobile);
      console.log(width, phase, frame, still.silver);
      assert.ok(!frame.line, "A full-width focus outline crosses the portrait");
      const proportion = frame.silver / still.silver;
      assert.ok(proportion > .52 && proportion < 1.2, "Portrait cropped, missing or enlarged during scroll");
    }
    await page.keyboard.press("Tab");
    assert.ok(await profile.locator("a:focus-visible").count());
    await page.goto(origin + "/en/about");
    const photo = page.locator(".portrait-lead img");
    await photo.evaluate(img => img.decode());
    const box = await photo.boundingBox();
    assert.ok(Math.abs(box.width / box.height - 432 / 578) < .005, "Portrait aspect ratio");
    assert.ok(box.x >= 0 && box.x + box.width <= width);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
