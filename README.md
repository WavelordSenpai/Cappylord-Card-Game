CAPPYLORD - Card Game Prototype
================================
PLAY
1. Unzip the folder.
2. Double-click index.html (opens in your browser, no internet or install needed).
3. Log in with any username (or Guest), press Play, pick a deck.
   Best on a computer. On a phone, see "PHONE" below.

WHAT IS INSIDE
index.html      the game
style.css       look and feel
game.js         game rules and AI
cards.js        card data the game reads (same data as cards.json)
cards.json      all 120 cards: name, color, type, kind, power, HP, text, rarity, art prompt, qty, deck
assets/         put your card art here (see below)
print/          cappylord-cards.pdf (placeholder cards, 9 per page, cut lines)
                print.html (open it, press Print / Save as PDF: it uses YOUR art from assets/)

REPLACE THE PLACEHOLDER ART
Drop your images into the assets folder with the exact file names listed in assets/FILENAMES.txt.
Example: assets/warrior-cappy.png   (.jpg and .webp also work)
The card back is assets/card-back.png.
Refresh the page and the art shows up. No code changes needed.
Tip: art about 360 x 260 pixels (or bigger, same shape) looks best.

PHONE
Unzip with your Files app. Opening index.html straight from Files often fails on phones.
Easiest fix: drag the unzipped folder onto https://app.netlify.com/drop and open the link it gives you.

CARD TYPES
CAPPY = capybara. FAMILIAR = non-capybara friend of a Cappy (Bond: +1 Power/+1 HP together).
SPIRIT = pure energy.

NOT IN THIS VERSION YET
2, 3 and 4 player modes (Pass-and-Play, Local, Online) - buttons show "Coming Soon".


new version
# CAPPYLORD — CappyVerse Duel

Stack B — Plain HTML + JS. No React, no Vite, no TypeScript.

## Play
Open `index.html` or deploy this repo to Netlify (publish = `.`).

## Files
- `index.html` — UI, all IDs live here
- `style.css` — must match `index.html` IDs exactly
- `game.js` — game engine, Bubble Rule, Wave Buddy
- `cards.js` — SOURCE OF TRUTH — `window.CARDS_DATA`, 60 unique / 120 copies
- `docs/cards.json` — backup only, NEVER edit directly, NEVER loaded
- `assets/` — 60 card art + `card-back.png` + `icon-192.png` + `icon-512.png`
- `print/print.html` — A4 print sheet, 9 per page, 63x88mm

## Add a Card
1. Edit ONLY `cards.js`
2. Add art to `assets/<slug>.png` — slug = lowercase, non-alphanumerics → `-`
3. Example: `Philosopher's Vial` → `philosopher-s-vial.png`
4. Copy `cards.js` array to `docs/cards.json` if you keep backup

## Add Art
Drop images into `assets/` with exact names from `assets/FILENAMES.txt`. Game tries `.png` → `.jpg` → `.webp`.

## Build APK
Push to `main` → GitHub Actions → `.github/workflows/build-apk.yml` → Download APK from Artifacts.
Source of truth = repo root + `overlay/`. `android/` is regenerated every run.

## Rules
- BUBBLE_RULE wins over everything. App collapses to bubble, never unmounts.
- NEVER use `capacitor.config.ts` — Stack B uses `.js` only.
- NEVER use `setup-android@v3`, `convert`, or `npm ci` alone.
- NEVER show PIN. PIN lives only in ADMIN_ONLY.
