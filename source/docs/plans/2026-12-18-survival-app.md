# Survival Guide App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Offline iPhone web app (PWA) with survival/grid-down guides and a household supply checklist.

**Architecture:** Static files, no build step. `index.html` (UI + CSS), `content.js` (guides data), `checklist.js` (supply data + pure quantity/status logic), `app.js` (rendering, routing, storage), `sw.js` (cache-first offline), `manifest.json`, `icon.png`. State in localStorage.

**Tech Stack:** Vanilla HTML/CSS/JS. Tests: Node `node:test` for pure logic; Playwright (preinstalled Chromium) for UI + offline.

**Spec:** `docs/design.md`

## Global Constraints
- No network requests after install; no external fonts/libraries.
- Household sizes: 2, 3, 4 (default 4). Supply lengths: 3 days, 14 days (default), 30 days.
- Water: 1 gallon per person per day (Ready.gov).
- Disclaimer shown on home and in print.
- Works on iPhone Safari home-screen mode (viewport-fit=cover, safe-area insets, apple-touch-icon).

## Review Focus
1. Airplane mode after install → app still loads (sw caches all files; test with Playwright offline context).
2. Changing household size after entering "have" counts → counts kept, statuses recomputed.
3. Search with no results / mixed case → "No results" message, case-insensitive.
4. Corrupt or missing localStorage → app loads with defaults (no crash).
5. Custom item removal and "missing only" filter with 0 missing → "All ready" message.

---

### Task 1: Checklist logic (`checklist.js`)
**Produces:** `ITEMS` array `{id, cat, name, unit, per:'person'|'household', perDay:bool, qty, note}`; `need(item, people, days) -> number`; `status(item, have, people, days) -> {need, have, short, ok}`; `summary(items, haveMap, people, days) -> {ready, total, pct}`.
- [ ] Test `tests/checklist.test.js`: water need(4 people,14 days)=56; flashlight (1/person) need(3,14)=3; first-aid kit (household) need(4,30)=1; status short=need-have floored at 0; summary with corrupt haveMap (null) → ready 0, no throw.
- [ ] Run `node --test tests/` → FAIL; implement; run → PASS.

### Task 2: Guides content (`content.js`)
**Produces:** `GUIDES` array `{id, cat, title, need:[str], steps:[str], warnings:[str]}`; `CATS` array `{id, name, icon}`; `QUICK` card data.
- [ ] Test: every guide has ≥3 steps, a cat that exists in CATS, unique ids; every CATS entry has ≥1 guide.
- [ ] Facts sourced from Ready.gov, CDC, USDA, NWS, Red Cross, AHA.

### Task 3: App UI (`index.html`, `app.js`)
Tabs: Guides, Checklist, Saved, Emergency. Search, guide view, bookmarks, night mode, text size, print, checklist controls (people/days, +/- have, missing only, share missing, add/remove custom).
- [ ] Playwright test `tests/ui.spec.js`: search "BLEACH" finds water-purify guide; "zzzz" shows "No results"; set 2 people → water need 28; have counts persist across reload and household change; bad localStorage JSON → loads.

### Task 4: Offline (`sw.js`, `manifest.json`, icon)
- [ ] Playwright: load, wait for SW ready, set context offline, reload → guide text visible.

### Task 5: Hosting
- [ ] GitHub Pages (user creates repo); install steps for iPhone written in README.
