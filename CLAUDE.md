# Mo Games — notes for Claude

## Where things live
- This repo is `roisa/mogames`, published at https://babymo.id/mogames/ by the roisa/babymo-web deploy, which copies
  `main` in (hourly). Never add a CNAME file here. Use that address in links, never roisa.github.io/app-ayah.
- `ios/` is the iOS app (`ios/XCODE.md`). Its build copies this repo into the app, minus the folders excluded there;
  when you add a folder that must not ship in the app (tools, store art, unfinished games), add it to that exclude list (in `ios/MoGames/MoGames.xcodeproj/project.pbxproj` and `ios/XCODE.md`). Write a top-level folder with a leading slash (`'/tools/'`): a pattern without one, like `'tools/'`, also drops every game folder with that name, such as `MoColorAndDraw/tools/`.

## Baby Mo colour code (brand colours)
Use these for anything branded "Baby Mo" / Mo Games:

| Name   | Hex       |
|--------|-----------|
| Green  | `#00aa0c` |
| Orange | `#ff6a00` |
| Yellow | `#ffff01` |
| White  | `#fff8ee` |

In Mo Archery they are CSS variables `--moG`, `--moO`, `--moY`, `--moW` in `MoArchery/index.html`.

## Shared scripts every game page must keep
Every game page, and every sub game page inside a game (for example `MoPipe/hose/`), ends with these three lines just before `</body>`. Keep them when you rewrite or replace a game's `index.html`, and add them to every new game or sub game (use `../../` from a sub game folder):

```html
<script src="../mo-time.js?v=1" defer></script>
<script src="../mo-full.js?v=1" defer></script>
<script src="../mo-nav.js?v=1" defer></script>
```

- `mo-time.js`: the play time limiter (60 minutes by default, changed in the home page Settings). Without the line, that game is not counted and never shows the time's-up questions.
- `mo-full.js`: makes the game go full screen on phones and tablets at the first touch.
- `mo-nav.js`: adds a Home button (orange game controller, back to the Mo Games home page) and a Main menu button (green squares, back to the game's first screen; from a sub game, back to its parent game). It never doubles what the screen already has: Home is hidden while a link to `../` is on screen, and Main menu is hidden while the game shows its own home, back or menu button (found by `aria-label`, text, class or id). So give a game's own buttons a clear `aria-label` such as "Home", "Back" or "Menu". If a game's own home button goes to Mo Games instead of its menu, or its buttons are painted on a canvas, add the game to `RULE` or `SPOT` at the top of `mo-nav.js`. Do not use the class names `_mgNav`, `_mgAsk` or `_mgCard` in a game.

## App-only purchase ("Unlock all levels")
`mo-store.js` (repo root) is the one purchase of the iOS app. It does nothing on the website: it wakes up only when the native handler `moStore` exists (see `ios/MoStore.swift`) or after the home page was opened with `?store=demo`.
- Every game opens for free. Games without levels are completely free.
- A game with levels keeps its first half free. It loads `mo-store.js` after the three shared scripts and, where a level starts, asks `window.MoStore&&MoStore.paid(n, free)` (n counts from 1, `free` = number of free levels). If true it goes back to its level map and calls `MoStore.open()`.
- Current rules: Nur Connect worlds 1–6; Mo Block Pop Adventure 1–50; Mo Block Go Adventure first half; Mo Bubble Shot 1–30; Mo Bubble Caravan 1–10; Mo Archery 1–50; Mo Factory 1–15; Journey to Jannah 1–42; Mo Fishing first 3 spots; Mo Pipe Hose 1–50 and Twist 1–100; Mo Fruit Merge levels 1–10. Mo Puzzle and all other games are fully free.
- When a rule or the game list changes, update `store-kit/index.html` (description, purchase review notes) too. Do not use the class prefix `_ms` in a game.
- Mo Fashion Show and Mo Ocean Explorer are not ready: their folders stay, but they have no card on the home page.

## iOS build number (`CURRENT_PROJECT_VERSION` in `ios/MoGames/MoGames.xcodeproj/project.pbxproj`)
- Builds sent to Apple must go up by exactly one: 6, 7, 8 … The last build archived for upload is **7** (2026-12-28, the one submitted for review); the next is 8.
- Change the number only when archiving a build that the user will upload, and set it to the last uploaded build + 1. Never bump it in an ordinary commit, "just in case", or for a build that is not uploaded.
- If you are not sure which build was uploaded last, ask the user before archiving. After an upload, update the number above.
