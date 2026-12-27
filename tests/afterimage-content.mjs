import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const { origin, hostname } = new URL(process.argv[2] || "http://127.0.0.1:3000");
assert.ok(["localhost", "127.0.0.1"].includes(hostname));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--use-angle=gl", "--use-gl=angle", "--mute-audio"],
});
const errors = [];
const articles = ["afterimage", "line-02", "riffkernel"];
const titles = new Set();

try {
  for (const [language, width, height] of [["id", 1884, 839], ["en", 390, 844]]) {
    const touch = width < 800;
    const page = await browser.newPage({
      viewport: {width, height}, isMobile: touch, hasTouch: touch, reducedMotion: "reduce",
    });
    page.setDefaultTimeout(10000);
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/*", r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
    const root = origin + "/" + language;
    const archive = root + "/blog";
    await page.goto(archive);
    await page.locator(".archive-entry a").click();
    await page.waitForURL(archive + "#notes");
    assert.equal(await page.locator("#notes > li").count(), articles.length);
    for (const slug of articles) {
      const url = archive + "/" + slug;
      await page.locator('#notes a[href$="/' + slug + '"]').click();
      await page.waitForURL(url);
      const heading = await page.locator(".notes-reader h1").innerText();
      assert.ok(heading.length && !titles.has(heading));
      titles.add(heading);
      await page.locator(".note-body h2#heading-2").waitFor();
      assert.equal(await page.locator(".note-body h2").count(), 2);
      if (slug === "line-02") {
        const article = await page.locator(".note-body").innerText();
        for (const term of ["rustc demo.rs", "demo.rs:2", "9f2a1c0"]) assert.ok(article.includes(term));
      }
      assert.ok((await page.locator('link[rel="canonical"]').getAttribute("href")).endsWith(new URL(url).pathname));
      assert.equal(await page.locator('.note-body p a[href^="/' + language + '#"]').count(), 1);
      await page.locator(".notes-reader > div:first-child a").click();
      await page.waitForURL(archive + "#note-" + slug);
      await page.locator("#note-" + slug).waitFor();
    }
    await page.goto(archive + "/line-02#heading-2");
    await page.locator("header [aria-pressed=false]").click();
    await page.waitForURL(origin + (language === "id" ? "/en" : "/id") + "/blog/line-02#heading-2");
    await page.waitForFunction(() => {
      const y = document.getElementById("heading-2")?.getBoundingClientRect().top;
      return y > 45 && y < innerHeight;
    });
    await page.goto(root + "#creed");
    await page.locator("#trace").click();
    assert.equal(await page.locator(".filename").textContent(), "nvim ~/creed/demo.rs");
    assert.equal(await page.locator(".second b").textContent(), '    println!("key=****");');
    assert.match(await page.locator("#finding").textContent(), /println!/);
    await page.locator("#trace").click();
    assert.doesNotMatch(await page.locator("#finding").textContent(), /println!/);
    await page.goto(root + "/projects#project-info-creed");
    const report = page.locator(".editionDemo .terminal-output").filter({ hasText: "demo.rs:2" });
    await report.waitFor();
    assert.match(await report.innerText(), /9f2a1c0\s+demo\.rs:2\s+key=\*{4}/);
    await page.goto(root + "/projects#project-info-posestrip");
    await page.locator('[data-project="posestrip"]').waitFor();
    assert.equal(await page.locator("#security").count(), 0);
    assert.equal(await page.locator("#project-info img").count(), 3);
    for (const button of await page.locator(".strip-frame").all()) {
      assert.equal(await page.getByRole("button", { name: await button.innerText() }).count(), 1);
    }
    await page.locator("header [aria-keyshortcuts]").click();
    await page.locator(".command-suggestions").getByText("inspect posestrip", {exact: true}).waitFor();
    await page.locator("#recon-shell-input").fill("certs");
    await page.locator("#recon-shell-input").press("Enter");
    await page.waitForURL(root + "/projects#security");
    await page.waitForFunction(() => {
      const y = document.querySelector("#security h2")?.getBoundingClientRect().top;
      return y > 45 && y < innerHeight;
    });
    await page.goBack();
    await page.locator('[data-project="posestrip"]').waitFor();
    await page.goto(root + "#riffkernel");
    const trigger = touch ? "site-menu" : "chapter-index";
    await page.locator('[aria-controls="' + trigger + '"]').click();
    await page.keyboard.press("4");
    assert.ok(await page.locator("#" + trigger + "[open]").isVisible());
    await page.keyboard.press("/");
    await page.locator("#recon-shell-input").waitFor();
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await page.keyboard.press("Escape");
    await page.locator("#recon-shell-input").waitFor({state: "hidden"});
    assert.equal(page.url(), root + "#riffkernel");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.locator("#home.live").waitFor();
    await page.locator("#play").click();
    await page.waitForFunction(() => document.querySelector("[data-wave]")?.getAttribute("d")?.includes("L"));
    await page.locator("#drive").click();
    assert.equal(await page.locator("#drive").getAttribute("aria-pressed"), "true");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("[data-wave]").getAttribute("d"), "M0 18H128");
    await page.close();
    console.log(language, "notes, project detail, certificate, dialogs and waveform passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
