# Survival guide

Offline survival and grid-down how-to guide with a household supply checklist (2–4 people).

## Install on iPhone (works offline after this)
1. Open the GitHub Pages address for this repository in **Safari**.
2. Tap **Share > Add to Home Screen**.
3. Open it once from the Home Screen. It then works in airplane mode.

`Survival-Guide.pdf` is a printable, fillable copy.

## Files
- `index.html`, `sw.js`, `manifest.json`, `icon.png`: the app.
- `source/`: content (`src/guides.json`, `src/checklist.js`), build scripts and tests.
  Rebuild from `source/`: `node build.js && python3 build_pdf.py`, then copy `dist/pwa/*` and `dist/Survival-Guide.pdf` to the repository root.

Not a substitute for emergency services or medical care.
