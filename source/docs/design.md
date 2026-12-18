# Survival Guide app — design (approved 2026-12-18)

## Intent
Offline how-to guide for survival situations and grid-down events, on iPhone, for a household of 2–4 people.

## Goals
- Works with no internet after first install (iPhone "Add to Home Screen").
- Guides: Grid Down, Water, Food, Fire, Shelter, First Aid, Navigation, Signaling, Weather/Disasters, Security. Each = numbered steps, Warnings box, "What you need".
- Search, bookmarks, emergency quick card, night (red) mode, large text, printable.
- Checklist tab: supplies & tools with quantities scaled to household size (2/3/4) and supply length (3 days / 2 weeks / 30 days). User enters what they have; app shows ready vs. short, % ready, "missing only" filter, share missing list, custom items. Saved on device.

## Non-goals
App Store app, accounts, sync, live data.

## Constraints
Content from standard public guidance (Ready.gov/FEMA, Red Cross, CDC, USDA, NWS, AHA). Disclaimer: not a substitute for emergency services or medical care.

## Approaches
1. Installable web app (PWA: HTML + service worker), hosted once over HTTPS, added to Home Screen — works offline. **Chosen**: no App Store, no Mac/Xcode needed.
2. Native iOS app — needs Xcode/Mac + developer account. Rejected.
3. Single HTML file in Files app — iOS file preview does not run scripts, so search/checklist would not work. Rejected.

## Left to builder
Hosting (GitHub Pages, free) for the one-time install.
