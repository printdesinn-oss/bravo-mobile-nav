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

const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"], channel: "chrome" });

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

// Head, then blocks: each block except the first one has the line above it.
const hasDividers = (page) =>
  byId(page, "fun-menu").evaluate((menu) => {
    const [, ...blocks] = menu.querySelector("[data-sheet-scroll]").children;

    return (
      blocks.length > 1 &&
      blocks.every((block, index) => (getComputedStyle(block, "::before").height === "1px") === index > 0)
    );
  });

const recordHandOver = async (page) => {
  // From the press on: the page stays inert, dark and out of reach in every frame.
  await page.evaluate(() => {
    const main = document.querySelector("#main-layout");
    const frames = (window.handOver = []);
    const startedAt = performance.now();
    const step = () => {
      const dim = [...document.querySelectorAll("[data-sheet-scrim]")].reduce((sum, { style }) => sum + Number(style.opacity), 0);
      const hit = document.elementFromPoint(innerWidth - 4, 300);

      frames.push({ dim, isFrozen: main.inert && !main.contains(hit) });

      if (performance.now() - startedAt < 800) {
        requestAnimationFrame(step);
      }
    };

    step();
  });
};

const checkHandOver = async (page, name) => {
  const frames = await page.evaluate(() => window.handOver);
  const dims = frames.map(({ dim }) => dim);

  check(`${name}: the page is frozen during the hand-over`, frames.length > 10 && frames.every(({ isFrozen }) => isFrozen), `${frames.length} frames, ${frames.filter(({ isFrozen }) => !isFrozen).length} not frozen`);
  check(`${name}: the page stays dark during the hand-over`, dims.every((dim) => Math.abs(dim - 1) < 0.01), `${Math.min(...dims)} ${Math.max(...dims)}`);
};

const checkTabTicker = async (width) => {
  const page = await open({ width, query: "&rows=all" });
  const getTabs = () =>
    byId(page, "mobile-navigation").locator("[data-testid^='mobile-navigation-item']").evaluateAll((tabs) =>
      tabs.map((tab) => {
        const track = tab.querySelector("[class*='ticker-label__track']");
        const [box, label] = [tab, track.parentElement].map((node) => node.getBoundingClientRect());

        return {
          x: new DOMMatrix(getComputedStyle(track).transform).m41,
          isInside: label.left >= box.left && label.right <= box.right,
          center: (label.left + label.right - box.left - box.right) / 2,
          height: label.height
        };
      })
    );

  await page.waitForTimeout(2500);

  const before = await getTabs();

  await shot(page, `${width}-tab-ticker`);
  await page.waitForTimeout(500);

  const after = await getTabs();

  check(`${width} only the long tab text runs`, after.every(({ x }, index) => (index === 1 ? x !== before[1].x && x < 0 : x === 0)), JSON.stringify([before, after]));
  check(`${width} tab texts stay inside their tabs, in the centre, on one line`, after.every(({ isInside, center, height }) => isInside && Math.abs(center) < 1 && height === 12), JSON.stringify(after));
  await page.context().close();

  const still = await open({ width, query: "&rows=all", reducedMotion: "reduce" });

  check(`${width} reduced motion: the tab text stands still`, (await still.locator("[data-testid='mobile-navigation'] [class*='ticker-label__track']").nth(1).evaluate((node) => getComputedStyle(node).animationName)) === "none");
  await still.context().close();
};

const checkOneMenu = async (width) => {
  const page = await open({ width });

  for (const [button, menu] of [["user-menu-button", "user-menu-drawer"], ["header-menu-toggle-button", "sidebar"]]) {
    await byId(page, "fun-menu-coin").click();
    await settle(page);
    await recordHandOver(page);
    await byId(page, button).click();
    await settle(page);
    await checkHandOver(page, `${width} fun menu to ${menu}`);
    check(`${width} ${menu} replaces the fun menu`, (await byId(page, menu).count()) === 1 && (await page.locator("[role='dialog']").count()) === 1);
    await shot(page, `${width}-${menu}-after-fun`);
    await page.keyboard.press("Escape");
    await settle(page);
    check(
      `${width} ${menu} closes: nothing is left, the page is free, the focus is on its button`,
      await page.evaluate(
        (id) => !document.querySelector("[role='dialog']") && !document.querySelector("#main-layout").inert && document.activeElement?.getAttribute("data-testid") === id,
        button
      ),
      await page.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? "body")
    );
  }

  for (const [name, position] of [["the balance", { x: width - 150, y: 28 }], ["an empty part of the header", { x: 140, y: 5 }], ["the page", { x: width / 2, y: 59 }]]) {
    await byId(page, "fun-menu-coin").click();
    await settle(page);
    await page.mouse.click(position.x, position.y);
    await settle(page);
    check(`${width} a press on ${name} closes the fun menu`, (await page.locator("[role='dialog']").count()) === 0);
  }

  await page.context().close();
};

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
    check(`${width}/${who} a divider above every block but the first`, await hasDividers(page));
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

    await recordHandOver(page);
    await byId(page, "language-trigger").click();
    await settle(page);

    await checkHandOver(page, `${width}/${who} side menu to language`);
    await page.mouse.move(width / 2, 200);
    await page.mouse.wheel(0, 400);
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(150);
    check(
      `${width}/${who} the page does not scroll under the language sheet`,
      await page.evaluate(() => document.querySelector("#main-layout").scrollTop === 0 && window.scrollY === 0)
    );
    check(`${width}/${who} the side menu gives way to the language sheet`, (await byId(page, "sidebar").count()) === 0);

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
    check(`${width}/${who} no menu is left after the language sheet`, (await page.locator("[role='dialog']").count()) === 0);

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

    check(`${width}/${who} the page is free again`, await page.evaluate(() => !document.querySelector("#main-layout").inert));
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
  await page.mouse.click(180, 60);
  await settle(page);
  check("a press on the scrim closes the fun menu", (await byId(page, "fun-menu").count()) === 0);

  const getGaps = () =>
    byId(page, "mobile-navigation").evaluate((nav) => {
      const active = nav.querySelector("[data-active]");
      const bar = active.parentElement;
      const [outer, pill, first, last] = [bar, bar.firstElementChild, bar.children[1], bar.lastElementChild].map((node) => node.getBoundingClientRect());

      return [pill.top - outer.top, outer.bottom - pill.bottom, first.left - outer.left, outer.right - last.right, pill.left - active.getBoundingClientRect().left + 4];
    });
  const isFour = (gaps) => gaps.every((gap) => Math.abs(gap - 4) < 0.1);

  await byId(page, "mobile-navigation-item-promotions").click();
  await page.waitForURL("**/promotions");
  await settle(page);

  const [pill, tab] = await page.evaluate(() => {
    const active = document.querySelector("[data-testid='mobile-navigation'] [data-active]");
    const highlight = active?.parentElement?.firstElementChild;

    return [highlight, active].map((node) => node?.getBoundingClientRect().x ?? -1);
  });

  const gaps = await getGaps();

  const getBorder = (id, isBar) =>
    byId(page, id).evaluate((node, isBarNode) => {
      const target = isBarNode ? node.querySelector("[data-active]").parentElement : node.firstElementChild;
      const { borderTopWidth, transform, opacity } = getComputedStyle(target, "::after");

      return `${parseFloat(borderTopWidth) * new DOMMatrix(transform).a} ${opacity}`;
    }, isBar);
  const [barBorder, coverBorder] = [await getBorder("mobile-navigation", true), await getBorder("mobile-navigation-cover", false)];

  check("the border of the bar is 0.5px at 70%", barBorder === "0.5 0.7", barBorder);
  check("the border of the cover is 1px at 70%", coverBorder === "1 0.7", coverBorder);
  check("4px around the highlight and the tabs", isFour(gaps), `${gaps}`);
  await byId(page, "mobile-navigation").locator("[data-testid^='mobile-navigation-item']").first().click();
  await settle(page);

  const firstGaps = await getGaps();

  check("4px around the highlight of the first tab", isFour(firstGaps), `${firstGaps}`);
  check("the highlight moves to the new tab", near(pill, tab), `${pill} ${tab}`);

  const events = await page.evaluate(() => window.previewEvents?.map(({ eventType }) => eventType) ?? []);

  check("telemetry of the fun menu", events.includes("fun_menu_open") && events.includes("fun_menu_close"), `${events}`);
  await page.context().close();
};

const checkRows = async (width) => {
  const page = await open({ width, who: "guest", query: "&rows=all" });

  await byId(page, "fun-menu-coin").click();
  await settle(page);

  const menu = byId(page, "fun-menu");
  const rows = await menu.evaluate((node) =>
    [...node.querySelectorAll("[data-testid='fun-menu-row']")].map((row) => {
      const { x, width: rowWidth } = row.getBoundingClientRect();

      return {
        center: x + rowWidth / 2,
        width: rowWidth,
        items: [...row.querySelectorAll("[data-testid^='fun-menu-entry-'], [data-testid^='fun-menu-card-']")].map((item) => {
          const itemBox = item.getBoundingClientRect();

          return { x: itemBox.x, right: itemBox.right, width: itemBox.width };
        })
      };
    })
  );

  check(`${width} rows of every type`, rows.map(({ items }) => items.length).join() === "4,2,3,0,2,1,1", rows.map(({ items }) => items.length).join());
  rows
    .filter(({ items }) => items.length)
    .forEach(({ items, center }, index) => {
      check(`${width} row ${index} is centred`, near((items[0].x + items.at(-1).right) / 2, center));
    });
  check(`${width} icons are up to 120px`, near(rows[6].items[0].width, 120) && near(rows[4].items[0].width, 120));
  check(`${width} one card keeps its width`, near(rows[5].items[0].width, rows[1].items[0].width));
  const fit = await menu.evaluate((node) => {
    const scroll = node.querySelector("[data-sheet-scroll]");
    const { top, left, width: menuWidth } = node.getBoundingClientRect();
    const row = scroll.querySelector("[data-testid='fun-menu-row']").getBoundingClientRect();

    return {
      top,
      isScrollable: scroll.scrollHeight > scroll.clientHeight,
      bar: scroll.offsetWidth - scroll.clientWidth,
      sides: [row.left - left, left + menuWidth - row.right]
    };
  });

  check(`${width} a tall menu stops 8px under the header`, near(fit.top, 56 + 8), `${fit.top}`);
  check(`${width} a tall menu has a 3px scroll bar`, fit.isScrollable && fit.bar === 3, `${fit.bar}`);
  check(`${width} the scroll bar keeps the side paddings equal`, near(...fit.sides), `${fit.sides}`);
  check(`${width} dividers between rows of every type`, await hasDividers(page));
  check(
    `${width} labels of four types`,
    await menu.evaluate((node) => new Set([...node.querySelectorAll("[data-testid='bage-label']")].map((label) => getComputedStyle(label).borderColor)).size === 4)
  );
  check(`${width} a guest has no notification badges`, (await menu.getByTestId("bage").count()) === 0);
  check(`${width} the banner is not a button`, await menu.getByTestId("fun-menu-banner").evaluate(({ tagName }) => tagName === "DIV"));
  check(
    `${width} a long name on a card and on an icon runs as a ticker`,
    await menu.evaluate((node) =>
      ["fun-menu-card-random-game-of-the-day", "fun-menu-entry-weekly-tournaments"].some((id) =>
        node.querySelector(`[data-testid='${id}'] [aria-hidden]`)
      )
    )
  );
  await menu.locator("[data-sheet-scroll]").screenshot({ path: `${SHOTS}/${width}-rows-top.png` });
  await menu.locator("[data-sheet-scroll]").evaluate((node) => node.scrollTo(0, 9999));
  await shot(page, `${width}-rows-bottom`);
  await menu.getByTestId("fun-menu-entry-only-registered").click();
  await page.waitForURL("**/signup");
  check(`${width} a registered-only icon leads a guest to sign up`, true);
  await page.context().close();

  const player = await open({ width, query: "&rows=all" });

  await byId(player, "fun-menu-coin").click();
  await settle(player);
  check(`${width} the VIP card names the status of this month`, (await byId(player, "fun-menu-level-card").innerText()).includes("Explorer"));
  check(`${width} a player has notification badges`, (await byId(player, "fun-menu").getByTestId("bage").count()) === 4);
  await player.locator("[data-sheet-scroll]:visible").evaluate((node) => node.scrollTo(0, 150));
  await shot(player, `${width}-rows-player`);
  await byId(player, "fun-menu-entry-only-registered").click();
  await player.waitForURL("**/lootbox");
  await player.context().close();
};

// The largest value that a transform reaches in the given time.
const getPeak = (page, selector, key, time) =>
  page.evaluate(
    ([target, field, duration]) =>
      new Promise((resolve) => {
        const node = [...document.querySelectorAll(target)].find((item) => item.getClientRects().length);
        const startedAt = performance.now();
        let peak = 0;
        const step = () => {
          peak = Math.max(peak, Math.abs(new DOMMatrix(getComputedStyle(node).transform)[field]));

          if (performance.now() - startedAt < duration) {
            requestAnimationFrame(step);
          } else {
            resolve(peak);
          }
        };

        step();
      }),
    [selector, key, time]
  );

// The icon is the reached level, the ring has the colour of the next one.
const RING_ENDS = ["#4bff4b", "#02d1fc", "#b026ff", "#f9dd5e", "#e8ecd7", "#e8ecd7"];

const VIP_NAMES = ["Explorer", "Adventurer", "Challenger", "Contender", "High Roller", "Elite"];

const checkVip = async () => {
  await Promise.all(
    RING_ENDS.map(async (color, index) => {
      const level = index + 1;
      const page = await open({ width: 360, query: `&now=${7 - level}&vip=${level}` });

      await byId(page, "fun-menu-coin").click();
      await settle(page);

      const card = await byId(page, "fun-menu-level-card").evaluate((node) => ({
        name: node.querySelector("strong").textContent,
        icon: decodeURIComponent(node.querySelector("img").src),
        ring: getComputedStyle(node.querySelector("svg")).getPropertyValue("--ring-end").trim(),
        progress: node.querySelector("svg").getAttribute("aria-valuenow")
      }));

      check(`VIP ${level} keeps the name of this month`, card.name === VIP_NAMES[6 - level], card.name);
      check(`VIP ${level} icon`, card.icon.includes(`vip-${level}.webp`), card.icon);
      check(`VIP ${level} ring colour`, card.ring === color, card.ring);
      check(`VIP ${level} progress`, card.progress === (level === 6 ? "100" : "50"), card.progress);
      await page.context().close();
    })
  );
};

const checkNoVip = async () => {
  const page = await open({ width: 360, query: "&now=3&vip=0" });

  await byId(page, "fun-menu-coin").click();
  await settle(page);

  const card = byId(page, "fun-menu-level-card");

  check("nothing earned yet: the name stays, the ring has no icon", (await card.innerText()).includes("Challenger") && (await card.locator("img").count()) === 0);
  await page.context().close();

  const newcomer = await open({ width: 360, query: "&now=0&vip=0" });

  await byId(newcomer, "fun-menu-coin").click();
  await settle(newcomer);

  const text = await byId(newcomer, "fun-menu-level-card").innerText();

  check("no status: one line of text in place of the label and the name", text.includes("Get VIP status") && !text.includes("current VIP status"), text);
  await byId(newcomer, "fun-menu-level-card").screenshot({ path: `${SHOTS}/no-status.png` });
  await newcomer.context().close();
};

const checkRegisteredOnly = async () => {
  const page = await open({ width: 360, who: "returning", query: "&rows=all" });

  await byId(page, "fun-menu-coin").click();
  await settle(page);
  await byId(page, "fun-menu-entry-only-registered").click();
  await page.waitForURL("**/login");
  check("a registered-only icon leads a guest with an account to login", true);
  await page.context().close();
};

const checkAttention = async () => {
  const page = await open({ width: 360 });
  const lift = "[data-coin='lift']";
  const cover = "[data-testid='mobile-navigation-cover'] > span";

  await page.waitForTimeout(5000);
  check("the cover and the coin rest after the entry", (await getPeak(page, cover, "m13", 100)) < 0.01 && (await getPeak(page, lift, "f", 100)) < 0.01);

  const hop = getPeak(page, lift, "f", 700);

  await byId(page, "new-event").click();
  check("the coin hops on a new event", (await hop) > 10);
  await page.reload({ waitUntil: "commit" });
  await byId(page, "fun-menu-coin").waitFor();

  const [entryHop, turn] = await Promise.all([getPeak(page, lift, "f", 3000), getPeak(page, cover, "m13", 3000)]);

  check("the coin hops when the visitor comes", entryHop > 10, `${entryHop}`);
  check("the cover turns when the visitor comes", turn > 0.4, `${turn}`);
  await page.waitForTimeout(2500);
  await byId(page, "fun-menu-coin").click();

  const angles = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const list = [];
        const startedAt = performance.now();
        const step = () => {
          const menu = document.querySelector("[data-testid='fun-menu']");

          list.push(parseFloat(menu ? getComputedStyle(menu).getPropertyValue("--fun-menu-border-turn") : "0"));

          if (performance.now() - startedAt < 2700) {
            requestAnimationFrame(step);
          } else {
            resolve(list);
          }
        };

        step();
      })
  );

  check("the border makes one lap", Math.max(...angles) > 340 && angles.at(-1) === 0, `${Math.max(...angles)} ${angles.at(-1)}`);
  await page.context().close();

  const still = await open({ width: 360, reducedMotion: "reduce" });

  check("reduced motion: no hop and no turn", (await getPeak(still, lift, "f", 1800)) < 0.01 && (await getPeak(still, cover, "m13", 300)) < 0.01);
  await still.context().close();
};

const run = async (tasks) => {
  const results = await Promise.allSettled(tasks);

  results.filter(({ reason }) => reason).forEach(({ reason }) => failures.push(String(reason).split("\n", 4).join(" ")));
};

await run([checkDesktop(), checkReducedMotion(), checkBuilder(), checkInteractions(), checkRows(360), checkRows(470), checkAttention(), checkVip(), checkNoVip(), checkRegisteredOnly(), checkTabTicker(320), checkTabTicker(360)]);
// Apart from the crowd: they count the frames of the hand-over.
await run([checkOneMenu(360), checkOneMenu(470)]);

for (let index = 0; index < WIDTHS.length; index += 4) {
  await run(WIDTHS.slice(index, index + 4).map(checkWidth));
}

await browser.close();
console.warn(`${checks} checks, ${failures.length} failures`);
failures.forEach((failure) => console.warn(`- ${failure}`));
process.exit(failures.length ? 1 : 0);
