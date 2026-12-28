# Handoff

## What was tested, and what was not

Tested on the local stand: types, lint, 29 unit tests, and 658 browser checks in Chrome at 320, 345, 360, 390, 469, 470, 600, 767 and 768px, for a new guest, a returning guest and a player.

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

## One menu at a time

Only one menu, sheet or modal is open at any moment. When something opens, the Fun menu closes in the same render, as the side menu does for the language sheet: the page stays dark and frozen between the two. A press outside the Fun menu closes it too, the header included.

The rule is in `lib/redux/features/modals/singleMenu.ts`, called from `modalsSlice.ts` (in the patch). A new menu in the slice needs one more key in its list. The rule touches the Fun menu only, so the desktop, where the side menu stays open next to other menus, does not change. The logout confirmation still opens over the account menu, as on the site now.

## Side menu: what differs from V2

Sidebar V2 was one component for mobile and desktop. V3 gives mobile its own drawer:

- No Accent menu. On mobile the Fun menu of the bottom navigation takes its place. The Accent menu stays in the builder for the desktop. Its cards do not move by themselves: add them to the Fun menu rows. Switch the side menu and the bottom menu to V3 together, or these entries disappear on mobile.
- New: a head with a close button, the logo and the language button, and a fixed width of 320px.
- Same as V2: search, categories, standard menu, deposit button.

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
| Fun menu | `base/FunMenu` | Card actions, modal, random game, chat, inbox, VIP progress, bonuses |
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
  - VIP level card: hide, label, button text and URL.
  - **Rows**, in any order. A divider separates all blocks. Each row has one type:

    | Type | Content | Layout |
    | --- | --- | --- |
    | 1: icons | up to 4 | Fill the row, 120px wide at most, centred |
    | 2: cards | up to 2 | Half of the row each; one card keeps that width and is centred |
    | 3: banner | 1 | Full width. 120px high as the first block, 96px elsewhere |

  - Every icon, card and banner has: visibility lists, audience, "only for registered users", name, action. An empty URL makes the item not clickable.
  - Icons and cards also have a label (text and type 1 to 4, type 3 by default) and a notification badge. A name that does not fit runs as a ticker, and so does the text of a bottom menu tab.
  - Notice for a guest with an account (title with `{name}`, text with `{email}`), and the sign up button for a new guest.

"Only for registered users": the item stays visible, but a new guest who presses it goes to the sign up URL, and a guest with an account goes to login.

The limits apply after the audience filter. To show different icons to guests and players, make two rows.

**Notification badge.** It shows a count from a real source and is hidden at zero. Sources now: bonuses to claim or activate (`useBonusPackages`), unread inbox messages (`useCustomerInbox`). A new source needs one more value in `FunMenuNotificationSource` and a case in `NotificationCount.tsx`. When the count of a source grows, the coin hops, also with the menu closed.

**VIP card.** All data comes from the backend, `GET /vip/progress` (`useVipProgress`):

| On the card | Field | Meaning |
| --- | --- | --- |
| Status name | `currentLevel.name` | The status the player holds this month |
| Icon in the ring | `predictedLevel` | The status earned this month. It applies from the next one |
| Ring | `progress` of the `active` level | The way from the earned status to the next one. Its colour is the colour of the next level |

`predictedLevel` is null until the player earns the first level: the ring has no icon then. A player starts as Explorer. If `currentLevel` is null anyway, one line "Get VIP status" (`noStatusText`, editable) replaces the label and the status name. The card is hidden only while the data loads or when the request fails. The icons come from the Header V2 status block in the builder (`levelIcons`, VIP 1 to 6): upload all six there.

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
| `modalsSlice.ts`, `selectors.ts` | `isFunMenuOpen`, `setFunMenuOpen`, `selectIsFunMenuOpen`, and the rule "one menu at a time" |
| `telemetry/enums.ts` | The events below |
| `useUserDetails.ts` | Adds `firstName` to the `user` cookie, so a logged-out player can be greeted by name. The cookie already holds the email. Without this edit the title has no name |

## Telemetry

New: `fun_menu_open`, `fun_menu_close`, `fun_menu_item_click`, `fun_menu_popup_open`, `fun_menu_popup_close`, `mobile_navigation_cover_click`; screens `fun_menu` and `mobile_navigation`; language source `sidebar`. If the backend accepts only known event names, add these there first.

## Tokens

`src/app/mobile-nav-tokens.css` holds the new tokens from Figma: `--fun-menu-*`, `--nav-bottom-menu-*`, `--vip-progress-ring-*`, `--label-type-1..4-*`, and the sizes. They are in `@layer mobile-nav-tokens`, so values from the site theme win. All other colours use existing site tokens. When the theme gets the new variables, remove the colours from this file. `--nav-bottom-menu-border-opacity` is the opacity of the Figma paint style `nav/bottom-menu/border`: Figma has no variable for it.

## Motion

Motion comes from the prototype: https://bravo-nav-prototype-production.up.railway.app/?v=2&who=fresh&acc=2

- Coin flip: `FunMenuCoin/coinMotion.ts`. Fun menu entrance: `FunMenu/hubMotion.ts`. Both use GSAP, already in the site.
- Sheets and drawers: `MobileSheet/slideMotion.ts`, with a drag to close in `useSheetDrag.ts`.
- When a visitor comes, the cover on the left swings with a sheen (again every 5 minutes, `NavigationCover/coverMotion.ts`) and the coin hops.
- When the Fun menu opens, the gold of its border makes one lap in 2.1 seconds: CSS, through `@property`. Safari before 16.4 shows the border with no lap.
- The language sheet replaces the side menu. `MobileSheet/pageLock.ts` keeps `#main-layout` inert, and `scrimMotion.ts` keeps the page dark, with no gap between the two.
- The Fun menu stops 8px under the header. When its content does not fit, a 3px scroll bar appears on the right (`--scroll-bar-track`). iOS shows its own thin bar while the finger scrolls: Safari does not let a site style it.
- With "reduce motion" on, menus open without movement.
- Do not add a CSS `transition` on `transform` to an element with `data-motion`: GSAP moves it, and the two conflict.

## Browser support

The site supports Chrome 80 and Safari 13.1. Some features used here are newer: `:has()`, `inert`, `@layer`, `dvh`, `aspect-ratio`. The site already uses `@layer` and `dvh`. Without `:has()` the bottom menu covers the end of the page: if this matters, put the bottom padding in `main-layout.module.scss`.

## Open points

1. **Entries without a page.** Wheel, Challenge, Missions, Tournaments, Lootbox, Advent, Shop, the Lootbox card and the game cover have an empty link by default. They are visible but not pressable. Set the links or remove the entries **before** V3 goes live.
2. **Notification events.** There are counts for bonuses and inbox only. Wheel, challenge, missions, lootbox, advent and tournaments need a count from the backend. Bonuses are read on page load and when the site refetches them: a live update needs a push event.
3. **Default texts** are in English. Translate them in the builder.
4. **Guests by link.** Design wants banners for guests who came by a certain link. The visibility lists of the site filter guests by country only: tags work for logged-in players. This needs a new rule in the lists, for example by the `ref` cookie.

## Check after the move

- [ ] The builder shows V3 in all three version lists, and keeps it after saving and reloading.
- [ ] With V3 selected in Header and Side menu, the V2 settings are visible and saved.
- [ ] 768px and wider look the same as before.
- [ ] Balance, deposit, avatar and inbox counter show real data.
- [ ] Language change, logout, login and sign up work.
- [ ] The VIP card shows the status of this month, and the icon and the ring of the reached one.
- [ ] The builder adds, moves and saves rows of all three types, and copies them to other languages.
- [ ] Chat, inbox, cookie banner and deposit drawer are not covered by the new menus.
- [ ] iPhone Safari: the bottom menu and sheets respect the home indicator.
