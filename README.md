# Bravo mobile navigation (V3)

New mobile navigation for `a4c-frontend`: header, side menu, bottom menu, language sheet, account menu and the Fun menu that opens from the coin. It works **up to 767px only**. From 768px the site renders Header V2 and Sidebar V2 with no changes.

Built against `a4c-frontend` main at `f512bb9` (v1.331.0).

| Folder | Content |
| --- | --- |
| `src/` | New files only, at the same paths as in `a4c-frontend` |
| `public/mobile-nav/` | Default images: coin, icons, banners, cover |
| `integration/a4c-frontend.patch` | Small edits to 15 existing files |
| `docs/HANDOFF.md` | How to move it to the site, builder fields, backend wiring, open points |
| `preview/`, `app/`, `public/preview/` | Local stand with stubs. **Do not copy to the site** |

## Move to the site

From the root of `a4c-frontend`:

```bash
cp -r ../bravo-mobile-nav/src/. src/
mkdir -p public/mobile-nav && cp -r ../bravo-mobile-nav/public/mobile-nav/. public/mobile-nav/
git apply --3way ../bravo-mobile-nav/integration/a4c-frontend.patch
```

Nothing changes for players until an editor selects V3 in the builder. Read `docs/HANDOFF.md` first.

## Run the stand

```bash
yarn install
yarn dev
```

Open `http://localhost:3000/?who=player`. Options: `who=guest|returning|player`, `open=1` (Fun menu is open), `rows=all` (rows of every type), `now=0..6` (VIP status of this month, 0: none), `vip=0..6` (VIP status earned for the next month), `edit=1` (builder mode).

On a computer, open `/view.html`: it shows the stand at a chosen width.

## Checks

```bash
yarn typecheck && yarn lint && yarn test
yarn build && yarn start      # port 4173
yarn check:browser            # in a second terminal, needs Google Chrome
```
