# App Store screenshots (store kit)

Makes the 10 captioned App Store pictures and the plain screens in `store/`, for iPhone 6.9", iPhone 6.3" and
iPad 13", in English and Indonesian. Every page runs in **app mode** (`window.MoGamesApp`), so the website-only
"Coming soon on the App Store" badge and install buttons never show.

- `scenes.js`: the ten scenes in App Store order (the first three show in search results), with the steps to reach
  each screen and both captions. Use free levels only.
- `cap.js`: captures one device and language. `compose.js` + `compose.html`: caption, colour and phone frame,
  drawn with the games' own font. `finish.py`: JPEGs, the 6.3" size and thumbnails into `store/`.
- `candidates*.js`: other screens that were tried; `candidates-set1.js` is the first set of ten (Dec 27).
- A scene can set `patch` to add a capture-only line to its page as it loads (Mo Stack uses it to line up each scoop).

```bash
cd ~/mogames && python3 -m http.server 8765 &        # repo root
cd tools/store-shots
for d in iphone ipad; do for l in en id; do node cap.js scenes.js _out/raw/$d/$l $d $l; node compose.js _out/raw/$d/$l _out/cap/$d/$l $d $l; done; done
python3 finish.py
```
If you change the scenes or captions, the store kit reads them from `FILES`, `CAPS` and `RAW` in `store-kit/index.html`: keep those equal.
- `iap-promo.html` + `iap-promo.js`: the 1024 × 1024 In-App Purchase picture (`store/iap-promo-1024.png`).
- `header.html` + `header.js`: the product page Header and Search Results art (`store/header-5244x2950.png`, `store/header-3840x1646.png`); `store/header-preview.jpg` marks the square and 3:4 crops.
- iPhone Duo: `node cap.js scenes.js _out/raw/duo/en duo en`, then `node compose.js ... duo en` (2007 × 2853) and `... duo2 en` (1398 × 2034).
