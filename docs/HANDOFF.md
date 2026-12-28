# Handoff

## What was tested, and what was not

Tested on the local stand: types, lint, 17 unit tests, and 433 browser checks in Chrome at 320, 345, 360, 390, 469, 470, 600, 767 and 768px, for a new guest, a returning guest and a player.

**Not tested:** the code has not run inside the real site. The stand uses stubs for the site's hooks, store and shared components. The patch was checked with `git apply` against the original files at `f512bb9`, but a full type check and build of `a4c-frontend` with it were not possible. Safari and real phones were not tested either. After the move, run the site's own type check, lint, tests and build, then go through the list at the end of this document.

## How versions work

There are three independent switches in the builder. Select all three to get the full design.

| Builder component | Switch | Settings |
| --- | --- | --- |
| Header | Version: V3 | Reads the **Header V2** settings. The builder shows the V2 fields while V3 is selected |
| Side menu | Version: V3 | Reads the **Sidebar V2** settings, in the same way |
| Mobile navigation | Version: Version 3 (new mobile) | Existing fields (items, sign in button) plus a new "Version 3 settings" group |

Header and side menu have no settings of their own, so an editor does not fill in the same content twice and the desktop stays the same. `withBaseVersionFields` does this. To roll back, select the previous version.

The server does not know the screen width. Both the mobile and the desktop tree are therefore in the first HTML, and CSS shows the right one. After hydration only one tree stays mounted (`useVersionViewport`).

## Breakpoints

| Width | Behaviour |
| --- | --- |
| up to 469px | Bottom menu side padding 8. Fun menu fills the width with 8px margins. Language sheet has 2 columns. Account menu is a bottom sheet |
| 470–767px | Bottom menu side padding 16. Fun menu is 400px wide, 16px from the right edge. Language sheet has 3 columns. Account menu is a 380px drawer on the right |
| all up to 767px | Side menu opens on the left, 320px wide, but always leaves 40px of the page visible |
| from 768px | Header V2 and Sidebar V2. No bottom menu |

## Components

| Component | Path in `src/components` | Reused from the site |
| --- | --- | --- |
| Header | `base/Header/HeaderV3` | V2 settings, balance, deposit button, avatar, sign up button |
| Side menu | `base/Sidebar/SidebarV3` | V2 settings, visibility rules, search, categories |
| Bottom menu | `base/MobileNavigation/MobileNavigationV3` | `navigationItems`, visibility lists, login URL, inbox counter |
| Fun menu | `base/FunMenu` | Card actions, modal, random game, chat, inbox, VIP status |
| Language | `base/MobileLanguageMenu` | `useLanguage`, `isLanguageMenuOpen` in the store |
| Account | `base/MobileUserMenu` | V2 account menu settings, logout confirmation, `isUserMenuOpen` |
| Sheet and drawer base | `common/MobileSheet` | Focus trap |
| Badge | `common/Bage` | Design system tokens (the name keeps the spelling of the design system) |

## New builder fields: "Version 3 settings"

- **Sign in icon.** The guest tab in the bottom menu. Its text comes from the existing sign in button name.
- **Game cover on the left.** Hide, name, image, action (link, modal or random game).
- **Fun menu**
  - Hide, open in the builder, show as a guest with an account.
  - Title, description, coin labels, coin images (front and back).
  - VIP level card: hide, label, button text and URL. Level, progress and icon come from the player's VIP status and the Header V2 status block.
  - Rows of entries: audience, and for each entry a label, icon, badge, visibility lists and action.
  - Game cards: title, image, colour (blue or green), action.
  - Banners: image, name, position (top or bottom), action.
  - Notice for a guest with an account, and the sign up button for a new guest.

Audience values: everyone, logged in, logged out (all), new guest, guest with an account. A guest has an account when there is no token but the user cookie of a previous session exists. The email is masked before it is shown.

To add an Inbox or Chat tab, set the item path to `?open=inbox` or `?open=chat`. It opens in place, and Inbox shows the unread counter.

A saved bottom menu has no Version 3 settings. `resolveData` fills in the defaults when an editor first selects Version 3.

## Edits to existing files (the patch)

| File | Edit |
| --- | --- |
| `app/layout.tsx` | Imports `mobile-nav-tokens.css`; adds Instrument Sans 500 and 600, which the design uses |
| `Header.tsx`, `Sidebar.tsx`, both `versions.ts` and configs | Register V3 |
| `useHeaderVersion.ts` | V3 returns the V2 settings (the balance reads them) |
| `MobileNavigation.tsx`, its config and `types.ts` | Version switch and new fields |
| `modalsSlice.ts`, `selectors.ts` | `isFunMenuOpen`, `setFunMenuOpen`, `selectIsFunMenuOpen` |
| `telemetry/enums.ts` | The events below |

## Telemetry

New: `fun_menu_open`, `fun_menu_close`, `fun_menu_item_click`, `fun_menu_popup_open`, `fun_menu_popup_close`, `mobile_navigation_cover_click`; screens `fun_menu` and `mobile_navigation`; language source `sidebar`. If the backend accepts only known event names, add these there first.

## Tokens

`src/app/mobile-nav-tokens.css` holds the new tokens from Figma: `--fun-menu-*`, `--nav-bottom-menu-*`, `--vip-progress-ring-*`, `--bage-label-*`, and the sizes. They are in `@layer mobile-nav-tokens`, so values from the site theme win. All other colours use existing site tokens. When the theme gets the new variables, remove the colours from this file.

## Motion

Motion comes from the prototype: https://bravo-nav-prototype-production.up.railway.app/?v=2&who=fresh&acc=2

- Coin flip: `FunMenuCoin/coinMotion.ts`. Fun menu entrance: `FunMenu/hubMotion.ts`. Both use GSAP, already in the site.
- Sheets and drawers: `MobileSheet/slideMotion.ts`, with a drag to close in `useSheetDrag.ts`.
- With "reduce motion" on, menus open without movement.
- Do not add a CSS `transition` on `transform` to an element with `data-motion`: GSAP moves it, and the two conflict.

## Browser support

The site supports Chrome 80 and Safari 13.1. Some features used here are newer: `:has()`, `inert`, `@layer`, `dvh`, `aspect-ratio`. The site already uses `@layer` and `dvh`. Without `:has()` the bottom menu covers the end of the page: if this matters, put the bottom padding in `main-layout.module.scss`.

## Open points

1. **Entries without a page.** Wheel, Challenge, Missions, Tournaments, Lootbox, Advent, Shop, the Lootbox card and the game cover have an empty link by default. They are visible but not pressable. Set the links or remove the entries **before** V3 goes live.
2. **Badges** in the Fun menu are typed by an editor. The number of bonuses does not come from the backend yet.
3. **Default texts** are in English. Translate them in the builder.
4. The exact behaviour of each block in the builder is still to be confirmed with design.

## Check after the move

- [ ] The builder shows V3 in all three version lists, and keeps it after saving and reloading.
- [ ] With V3 selected in Header and Side menu, the V2 settings are visible and saved.
- [ ] 768px and wider look the same as before.
- [ ] Balance, deposit, avatar and inbox counter show real data.
- [ ] Language change, logout, login and sign up work.
- [ ] The VIP card shows the real level and progress.
- [ ] Chat, inbox, cookie banner and deposit drawer are not covered by the new menus.
- [ ] iPhone Safari: the bottom menu and sheets respect the home indicator.
