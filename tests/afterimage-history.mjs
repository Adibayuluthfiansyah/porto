import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--disable-webgl"] });
const errors = [];
try {
  for (const [width, height, locale] of [[390, 844, "en"], [1884, 839, "id"]]) {
    const mobile = width < 800;
    const root = origin + "/" + locale;
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8000);
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const hit = async selector => {
      const link = page.locator(selector).first();
      if (mobile) await link.tap();
      else await link.click();
    };
    const journeys = [
      ["/about", ".portrait-lead .action", "#skills", "#skill-projects a", ".invoice-sheet"],
      ["/resume", '.cv-index a[href="#cv-projects"]', "#cv-projects", "#cv-projects a", ".editionLead"],
      ["/blog", ".archive-entry a", "#notes", "#notes a", ".notes-reader"],
      ["/blog/line-02", '.colophon a[href="#main"]', ".notes-reader", ".notes-reader > div:first-child a", "#notes"],
      ["/projects", '.exhibit-type a[href^="#"]', ".editionLead", ".case-footer a", ".relay-address"],
      ["/projects", ".case-next", ".tone-demo", ".case-footer a", ".relay-address"],
    ];
    if (!mobile) journeys.push(["/blog/line-02", 'aside a[href="#heading-2"]', "#heading-2", ".notes-reader > div:first-child a", "#notes"]);
    for (const [path, anchor, source, leave, destination] of journeys) {
      await page.goto(root + path + "?ref=review");
      await page.evaluate(() => document.fonts.ready);
      const hash = await page.locator(anchor).getAttribute("href");
      await hit(anchor);
      await page.waitForURL(root + path + "?ref=review" + hash);
      await page.locator(source).waitFor();
      if (path === "/about") await page.getByRole("button", { name: "PostgreSQL" }).click();
      const url = page.url();
      await hit(leave);
      await page.locator(destination).waitFor();
      const away = page.url();
      await page.goBack();
      await page.waitForURL(url);
      await page.locator(source).waitFor();
      if (path === "/about") {
        await page.locator('#skills button[aria-pressed=true]').filter({ hasText: "PostgreSQL" }).waitFor();
        assert.equal(await page.locator("#skill-projects a").count(), 1);
        await page.waitForFunction(() => {
          const rect = document.querySelector("#skill-pg").getBoundingClientRect();
          return rect.top >= document.querySelector("header").getBoundingClientRect().bottom && rect.bottom < innerHeight;
        });
      }
      await page.goForward();
      await page.waitForURL(away);
      await page.locator(destination).waitFor();
      console.log(width, path, hash, "back and forward passed");
    }
    if (!mobile) {
      await page.goto(root + "/contact");
      await hit(`header nav a[href="/${locale}/about"]`);
      await page.locator("#workspace").waitFor();
      for (const selector of ['.colophon a[href="#main"]', 'a[href="#main"]']) {
        await page.locator(selector).first().focus();
        await page.keyboard.press("Enter");
        await page.locator("main:focus").waitFor();
        await page.keyboard.press("Tab");
        await page.locator(".portrait-lead .action:focus").waitFor();
      }
      await page.keyboard.press("Enter");
      await page.waitForURL(root + "/about#workspace");
      await page.keyboard.press("Tab");
      await page.locator("#workspace a:focus").waitFor();
      await page.keyboard.press("Enter");
      await page.locator('.case-proof[data-project="project-2"]').waitFor();
      await page.goBack();
      await page.locator("#workspace").waitFor();
      assert.equal(page.url(), root + "/about#workspace");
      console.log(width, "keyboard skip, back to top, in-page focus and client navigation passed");
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
