import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { join } from "node:path";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const output = process.argv[3];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--disable-webgl", "--mute-audio"],
});
const chapters = ["creed", "riffkernel", "posestrip", "dinsos", "o7ong"];
const errors = [];

try {
  for (const [width, height, locale] of [[1884, 839, "id"], [390, 844, "en"], [320, 568, "id"]]) {
    const phone = width < 768;
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: phone, hasTouch: phone, reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8000);
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const go = async path => {
      await page.goto(origin + "/" + locale + path);
      await page.evaluate(() => document.fonts.ready);
    };
    const snap = async (locator, label) => {
      if (output) await locator.screenshot({ path: join(output, width + "-" + label + ".png"), animations: "disabled" });
    };
    await go("");
    assert.deepEqual(await page.locator("#home > section[id]").evaluateAll(nodes => nodes.map(el => el.id)), [...chapters, "profil"]);
    for (const index of [0, 1, 2, 3, 4, 1]) {
      await page.locator("#" + chapters[index]).evaluate(el => el.scrollIntoView({ behavior: "instant" }));
      await page.waitForFunction(number =>
        document.querySelector('[aria-controls="chapter-index"] span').textContent === number, "0" + (index + 1));
    }
    await page.locator("[aria-controls=chapter-index]").click();
    assert.equal(await page.locator("#chapter-index [aria-current]").getAttribute("href"), "#riffkernel");
    await page.keyboard.press("Escape");
    const strings = page.locator("[data-string]");
    assert.equal(await strings.count(), 6);
    for (const string of await strings.all()) {
      const box = await string.boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44 && box.x + box.width <= width);
    }
    await strings.nth(4).click();
    await page.locator("[data-string][data-sounding]").waitFor();
    await snap(page.locator("#instrument"), "strings");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("[data-string][data-sounding]").count(), 0);

    await go("/projects");
    const projects = page.locator(".exhibit-index button");
    assert.equal(await projects.last().getAttribute("id"), "o7ong-invoicing");
    for (const [slug, count] of [["dinsos-kubu-raya", 5], ["o7ong-invoicing", 4]]) {
      await page.locator("#" + slug).click();
      const demo = page.locator(".editionDemo");
      const buttons = demo.locator(".workflow-steps button");
      await buttons.first().waitFor();
      assert.equal(await buttons.count(), count);
      const states = new Set();
      for (let i = 0; i < count; i++) {
        if (phone) await buttons.nth(i).tap();
        else await buttons.nth(i).press("Enter");
        assert.equal(await buttons.nth(i).getAttribute("aria-pressed"), "true");
        assert.equal(await demo.locator(".workflow-sheet").getAttribute("data-step"), String(i + 1));
        states.add(await demo.locator(".workflow-result").innerText());
        if (!i || i === count - 1) await snap(demo, slug + "-" + i);
      }
      assert.equal(states.size, count);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await go("/about");
    const filter = page.getByRole("button", { name: "PostgreSQL", exact: true });
    await filter.click();
    assert.equal(await filter.getAttribute("aria-pressed"), "true");
    const invoice = page.locator("#skills nav a");
    assert.equal(await invoice.count(), 1);
    await invoice.click();
    await page.waitForURL(origin + "/" + locale + "/projects#project-info-o7ong-invoicing");
    await page.locator(".invoice-sheet").waitFor();
    await page.waitForFunction(() => {
      const top = document.querySelector(".editionLead").getBoundingClientRect().top;
      return top > 40 && top < innerHeight;
    });

    await go("/resume");
    assert.match(await page.locator(".cv-proof").getAttribute("href"), /#project-info-dinsos-kubu-raya$/);
    assert.match(await page.locator('main a[href*="#project-info-"]').last().getAttribute("href"), /o7ong-invoicing$/);
    for (const slug of ["afterimage", "line-02", "riffkernel"]) {
      await go("/blog/" + slug);
      const figure = page.locator(".note-body .note-figure");
      assert.equal(await figure.count(), 1);
      assert.ok(await figure.evaluate(el => el.scrollWidth <= el.clientWidth));
      await snap(figure, slug);
    }
    await go("/contact");
    const copy = page.locator(".copy-email button");
    await page.evaluate(() => {
      navigator.clipboard.writeText = async text => { window.copiedAddress = text; };
    });
    await copy.click();
    const status = page.locator(".copy-email [role=status]");
    await status.getByText("✓").waitFor();
    assert.equal(await page.evaluate(() => "mailto:" + window.copiedAddress), await page.locator("address a").getAttribute("href"));
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => { throw new DOMException("Denied", "NotAllowedError"); };
    });
    await copy.click();
    await status.getByText(/Pilih|Select/i).waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.close();
    console.log(width, locale, "passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
