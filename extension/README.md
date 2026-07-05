# Unearth — Browser Extension

Replaces your new tab with Unearth's deep-search dashboard, adds a right-click "Search on Unearth" context menu, and gives you a quick-search popup from the toolbar.

## Install (Chrome / Edge / Brave)

1. Open `chrome://extensions/`
2. Toggle on **Developer mode** (top-right)
3. Click **Load unpacked**
4. Select the `/app/extension` folder

That's it — every new tab now opens Unearth, highlighting any text and right-clicking searches it, and the toolbar icon gives you a quick-search popup.

## Files
- `manifest.json` — MV3 manifest, overrides new tab
- `newtab.html` — iframe wrapping the hosted `/newtab` route (uses your saved settings & vault via localStorage)
- `popup.html` / `popup.js` — toolbar quick-search
- `background.js` — right-click "Search on Unearth" context menu

## Icons
Add `icon-16.png`, `icon-48.png`, `icon-128.png` (any square PNG) before publishing to the Chrome Web Store.

## Firefox
Rename `background.js` service_worker to a scripts array and re-package — MV3 is supported in FF 121+.
