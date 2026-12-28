// Runs against `yarn start`. Usage: node tools/check-browser.mjs [screenshot folder]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.env.PREVIEW_URL ?? "http://localhost:4173";
const SHOTS = process.argv[2] ?? "screenshots";
const WIDTHS = [320, 345, 360, 390, 469, 470, 600, 767];
const failures = [];
let checks = 0;

const check = (name, isOk, detail = "") => {
  checks += 1;

  if (!isOk) {
    failures.push(`${name} ${detail}`);
  }
};

mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });

const open = async ({ width, who = "player", query = "", reducedMotion = "no-preference", height = 800 }) => {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    hasTouch: true,
    reducedMotion
  });
  const page = await context.newPage();

  page.setDefaultTimeout(8000);

  page.on("pageerror", (error) => failures.push(`${width}/${who} page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("404")) {
      failures.push(`${width}/${who} console: ${message.text().slice(0, 300)}`);
    }
  });
  await page.goto(`${BASE}/?who=${who}${query}`, { waitUntil: "networkidle" });

  return page;
};

const byId = (page, id) => page.locator(`[data-testid="${id}"]:visible`);
const box = (page, id) => byId(page, id).first().boundingBox();
const settle = (page) => page.waitForTimeout(900);
const near = (left, right) => Math.abs(left - right) <= 1;
const shot = (page, name) => page.screenshot({ path: `${SHOTS}/${name}.png` });
const hasNoOverflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

const checkWidth = async (width) => {
  const isWide = width >= 470;
  const gap = isWide ? 16 : 8;

  for (const who of ["guest", "returning", "player"]) {
    const page = await open({ width, who });

    check(`${width}/${who} no horizontal overflow`, await hasNoOverflow(page));
    check(`${width}/${who} header height`, near((await box(page, "header")).height, 56));

    const bar = await box(page, "mobile-navigation");
    const cover = await box(page, "mobile-navigation-cover").catch(() => null);

    check(`${width}/${who} bottom menu at the bottom`, near(bar.y + bar.height, 800) && near(bar.height, 92));
    check(`${width}/${who} bottom menu padding ${gap}`, cover === null || near(cover.x, gap), `${cover?.x}`);

    const coin = await box(page, "fun-menu-coin");

    // The coin image has a 4px bleed around its 64px layout box.
    check(`${width}/${who} coin padding ${gap}`, near(width - coin.x - coin.width, gap - 4), `${coin.x}`);
    await shot(page, `${width}-${who}-home`);

    await byId(page, "fun-menu-coin").click();
    await settle(page);

    const hub = await box(page, "fun-menu");

    check(`${width}/${who} fun menu right margin ${gap}`, near(width - hub.x - hub.width, gap), JSON.stringify(hub));
    check(`${width}/${who} fun menu width`, near(hub.width, isWide ? 400 : width - 16), `${hub.width}`);
    check(`${width}/${who} fun menu above the bar`, hub.y >= 0 && hub.y + hub.height <= bar.y + 21, JSON.stringify(hub));
    check(
      `${width}/${who} every animated part ends in its place`,
      await byId(page, "fun-menu").evaluate((menu) =>
        [menu, ...menu.querySelectorAll("[data-motion='fly'], [data-motion='step'], [data-motion='pop']")].every((node) => {
          const { transform, opacity } = getComputedStyle(node);
          const matrix = new DOMMatrix(transform);

          return Math.abs(matrix.a - 1) < 0.01 && Math.hypot(matrix.e, matrix.f) < 1 && Number(opacity) > 0.99;
        })
      )
    );
    await shot(page, `${width}-${who}-fun`);

    await page.keyboard.press("Escape");
    await settle(page);
    check(`${width}/${who} Escape closes the fun menu`, (await byId(page, "fun-menu").count()) === 0);
    check(
      `${width}/${who} focus returns to the coin`,
      await page.evaluate(() => document.activeElement?.getAttribute("data-testid") === "fun-menu-coin")
    );

    await byId(page, "header-menu-toggle-button").click();
    await settle(page);

    const side = await box(page, "sidebar");

    check(`${width}/${who} side menu`, near(side.x, 0) && near(side.width, Math.min(320, width - 40)), JSON.stringify(side));

    if (who === "player") {
      await shot(page, `${width}-sidebar`);
    }

    await byId(page, "language-trigger").click();
    await settle(page);

    const language = await box(page, "mobile-language-menu");
    const columns = await page
      .getByRole("listbox")
      .evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length);

    check(`${width}/${who} language sheet`, near(language.width, width) && near(language.y + language.height, 800));
    check(`${width}/${who} language columns`, columns === (isWide ? 3 : 2), `${columns}`);

    if (who === "player") {
      await shot(page, `${width}-language`);
    }

    await page.keyboard.press("Escape");
    await settle(page);
    check(`${width}/${who} Escape closes only the language sheet`, (await byId(page, "sidebar").count()) === 1);
    await byId(page, "sidebar-close-button").click();
    await settle(page);
    check(`${width}/${who} side menu closes`, (await byId(page, "sidebar").count()) === 0);

    if (who === "player") {
      await byId(page, "user-menu-button").click();
      await settle(page);

      const account = await box(page, "user-menu-drawer");

      if (isWide) {
        check(`${width} account drawer`, near(account.width, 380) && near(account.x + 380, width) && near(account.height, 800), JSON.stringify(account));
      } else {
        check(`${width} account sheet`, near(account.width, width) && near(account.y + account.height, 800), JSON.stringify(account));
      }

      await shot(page, `${width}-account`);
      await page.mouse.click(5, 100);
      await settle(page);
      check(`${width} a press outside closes the account menu`, (await byId(page, "user-menu-drawer").count()) === 0);
    }

    check(`${width}/${who} no overflow after the menus`, await hasNoOverflow(page));
    await page.context().close();
  }
};

const checkDesktop = async () => {
  const page = await open({ width: 768 });

  check("768 desktop header", await page.getByTestId("header-v2-placeholder").isVisible());
  check("768 no mobile header", (await byId(page, "header").count()) === 0);
  check("768 no bottom menu", (await byId(page, "mobile-navigation").count()) === 0);
  await page.context().close();
};

const checkReducedMotion = async () => {
  const page = await open({ width: 360, reducedMotion: "reduce" });

  await byId(page, "fun-menu-coin").click();
  await page.waitForTimeout(150);
  check("reduced motion: the fun menu is open at once", await byId(page, "fun-menu").isVisible());
  await shot(page, "360-reduced-motion");
  await page.context().close();
};

const checkBuilder = async () => {
  const page = await open({ width: 360, query: "&edit=1&open=1", height: 1400 });

  check("builder: fun menu preview", await byId(page, "fun-menu").isVisible());
  await settle(page);
  await shot(page, "360-builder");
  await page.context().close();
};

const checkInteractions = async () => {
  const page = await open({ width: 360 });

  // Quick presses must leave the menu in the state of the last press.
  for (let press = 0; press < 5; press += 1) {
    await byId(page, "fun-menu-coin").click({ delay: 0 });
    await page.waitForTimeout(60);
  }

  await settle(page);
  check("five quick presses leave the fun menu open", await byId(page, "fun-menu").isVisible());
  await page.mouse.click(180, 70);
  await settle(page);
  check("a press on the scrim closes the fun menu", (await byId(page, "fun-menu").count()) === 0);

  await byId(page, "mobile-navigation-item-promotions").click();
  await page.waitForURL("**/promotions");
  await settle(page);

  const [pill, tab] = await page.evaluate(() => {
    const active = document.querySelector("[data-testid='mobile-navigation'] [data-active]");
    const highlight = active?.parentElement?.firstElementChild;

    return [highlight, active].map((node) => node?.getBoundingClientRect().x ?? -1);
  });

  check("the highlight moves to the new tab", near(pill, tab), `${pill} ${tab}`);

  const events = await page.evaluate(() => window.previewEvents?.map(({ eventType }) => eventType) ?? []);

  check("telemetry of the fun menu", events.includes("fun_menu_open") && events.includes("fun_menu_close"), `${events}`);
  await page.context().close();
};

const run = async (tasks) => {
  const results = await Promise.allSettled(tasks);

  results.filter(({ reason }) => reason).forEach(({ reason }) => failures.push(String(reason).split("\n", 4).join(" ")));
};

await run([checkDesktop(), checkReducedMotion(), checkBuilder(), checkInteractions()]);

for (let index = 0; index < WIDTHS.length; index += 4) {
  await run(WIDTHS.slice(index, index + 4).map(checkWidth));
}

await browser.close();
console.warn(`${checks} checks, ${failures.length} failures`);
failures.forEach((failure) => console.warn(`- ${failure}`));
process.exit(failures.length ? 1 : 0);
