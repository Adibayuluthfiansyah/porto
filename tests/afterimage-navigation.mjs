import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const origin = new URL(process.argv[2] || "http://127.0.0.1:3000").origin;
assert.ok(["127.0.0.1", "localhost"].includes(new URL(origin).hostname));
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--enable-gpu", "--use-angle=gl", "--use-gl=angle"],
});
const routes = ["", "/projects", "/about", "/resume", "/blog", "/contact"];
const errors = [];
let checks = 0;

async function tour(mobile, locale) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6000);
  p.on("pageerror", e => errors.push(e.message));
  p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await p.route("**/*", r => r.request().url().startsWith(origin + "/") ? r.continue() : r.abort());
  const home = "/" + locale;
  const menu = p.locator("[aria-controls=site-menu]");
  const dialog = p.locator("#site-menu");
  const chapter = p.locator("[aria-controls=chapter-index]");
  const terminal = p.locator("header [aria-keyshortcuts]");
  const logo = p.locator("header a[aria-label]");
  const activate = async target => mobile ? target.tap() : target.click();
  const shell = p.locator(".shell-overlay:not([inert])");
  const select = async path => {
    if (mobile) await activate(menu);
    await activate(p.locator('header nav a:visible[href="' + home + path + '"]'));
  };
  const check = async (path, step) => {
    await p.waitForURL(origin + home + path);
    await p.waitForFunction(href => document.querySelector("header > nav [aria-current=page]")?.getAttribute("href") === href &&
      !document.querySelector("dialog[open],.shell-overlay:not([inert])") && scrollY < 2, home + path);
    const state = await p.evaluate(() => ({
      y: scrollY, focus: document.activeElement.tagName,
      title: document.querySelector("main h1")?.getAttribute("aria-label") || document.querySelector("main h1")?.textContent,
      overflow: document.documentElement.scrollWidth - innerWidth,
      locked: getComputedStyle(document.documentElement).overflowY === "hidden",
      visible: document.querySelector("main").getBoundingClientRect().top < innerHeight,
    }));
    assert.ok(state.visible && state.title && !state.locked && state.overflow <= 1, JSON.stringify(state));
    console.log(++checks, mobile ? "touch" : "desktop", step, p.url(), JSON.stringify(state));
  };
  await p.goto(origin + home);
  await p.waitForFunction(() => document.querySelector("#motion")?.textContent);
  await check("", "entry");
  for (const path of routes) {
    await select(path);
    await check(path, "from home");
    if (mobile) {
      await activate(menu);
      assert.equal(await dialog.locator("[aria-current]").getAttribute("href"), home + path);
      await p.keyboard.press("Escape");
      assert.ok(await menu.evaluate(el => document.activeElement === el));
    }
    await activate(terminal);
    await shell.waitFor();
    await p.keyboard.press("Escape");
    await shell.waitFor({state:"hidden"});
    await p.waitForFunction(() => document.activeElement.hasAttribute("aria-keyshortcuts"));
    if (path === "/resume") {
      const [pdf] = await Promise.all([p.waitForEvent("download"), activate(p.locator('main a[download][href="/CV.pdf"]').first())]);
      assert.equal(pdf.url(), origin + "/CV.pdf");
      assert.equal(await pdf.failure(), null);
    }
    await activate(logo);
    await check("", "logo");
  }
  for (const path of routes.slice(1).concat("")) {
    await select(path);
    await check(path, "sequential");
  }
  for (const hash of ["creed","riffkernel","posestrip","dinsos","o7ong","profil","kontak","home"]) {
    await activate(chapter);
    await activate(p.locator('#chapter-index a[href="#' + hash + '"]'));
    await p.waitForURL(origin + home + "#" + hash);
    await p.waitForFunction(h => Math.abs(document.getElementById(h).getBoundingClientRect().top) < 2, hash);
    assert.equal(await p.evaluate(() => document.activeElement.id), hash === "home" ? "main" : hash);
    console.log(++checks, hash, await p.evaluate(() => scrollY));
  }
  await p.goto(origin + home + "?ref=nav#kontak");
  await p.waitForFunction(() => scrollY > innerHeight * 5);
  for (const lang of [locale === "en" ? "id" : "en", locale]) {
    await activate(p.locator('header [aria-pressed=false]'));
    await p.waitForURL(origin + "/" + lang + "?ref=nav#kontak");
    await p.waitForFunction(l => document.documentElement.lang === l && document.querySelector("#kontak").getBoundingClientRect().top < 2, lang);
    console.log(++checks, p.url(), await p.evaluate(() => scrollY));
  }
  await select("");
  await check("", "footer to home");
  await p.goBack();
  await p.waitForFunction(() => location.hash === "#kontak" && scrollY > innerHeight * 5);
  await p.goForward();
  await check("", "forward");
  if (mobile) {
    for (let i = 0; i < 5; i++) {
      await activate(menu);
      await activate(dialog.locator("button").first());
    }
    await activate(menu);
    const [pdf] = await Promise.all([p.waitForEvent("download"), activate(dialog.locator("a[download]"))]);
    assert.equal(await pdf.failure(), null);
    await activate(menu);
  }
  await p.keyboard.press(":");
  await shell.waitFor();
  assert.equal(await p.locator("dialog[open]").count(), 0);
  await activate(shell.locator('nav a[href="' + home + '/about"]'));
  await check("/about", "terminal");
  await p.keyboard.press(":");
  await shell.locator("input").fill("home");
  await p.keyboard.press("Enter");
  await check("", "command");
  await p.keyboard.press("3");
  await check("/projects", "shortcut");
  await p.keyboard.press("1");
  await check("", "shortcut");
  await p.close();
}

try {
  await tour(false, "id");
  await tour(true, "en");
  assert.deepEqual(errors, []);
  console.log("PASS", checks);
} finally {
  await browser.close();
}
