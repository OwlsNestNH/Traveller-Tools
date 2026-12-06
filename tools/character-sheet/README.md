# Traveller Character Sheet — public static edition

Launch from the Tools homepage or `tools/character-sheet/`. No service, account, build step or private Sites runtime is required. JavaScript modules and the local import worker must be served over HTTP(S); opening the file directly is not supported.

The sheet includes compact equipment rows and item dialogs, custom gear, independent base/current characteristics, wounds, Career, per-character JSON import/export, optional digital 2D rolls and physical-roll entry. Rolls never spend ammunition or apply outcomes automatically. Add, edit, or remove skills manually, or import them from sheet JSON or the Generator. Skill level 0, specialities, and optional default roll characteristics are preserved. Duplicate skill/speciality entries are rejected; skills linked to weapon attacks can be edited but must be retained.

## Moving existing characters

On the private preview, select each character and choose **Download JSON**. Open this public sheet and **Import JSON** for each file, then **Save all**. Import creates a new profile even if the name matches. Export includes current unsaved edits, and importing preserves other open drafts. Browser saves remain on their original origin; they do not move automatically. The private preview and its access settings are unchanged.

The native Generator and Crow Edition **Save character & log** files share the `traveller-character-session` version 1 format. Import replays the recorded revision through this repository’s authoritative `../character-generator/engine/session.mjs`, in a local worker. Unsupported revisions, full-log-only JSON, XML and malformed files fail visibly. Supplemental projected fields are shown in the import review; retain the original save for full history. Imports have a 2 MB limit and never fetch embedded links.

## Public-data review and release gate

This public package deliberately omits the private preview’s compiled Core Update 2022 / CSC Update 2023 equipment catalogue. Permission to redistribute that complete compilation has **not** been established. Custom gear and inventory in user-selected JSON continue to work; book/page citations render as text without private book links. The package starts with one blank character and contains no campaign saves, portraits, credentials, private-service configuration or copied book descriptions.

The importer reuses the Generator engine already in this public repository; it does not add another copy of that engine or its source tables. This is not a new legal clearance of the existing Generator. Mongoose’s [Traveller licensing page](https://www.mongoosepublishing.com/pages/traveller-licensing) and [May 2025 Fair Use Policy](https://cdn.shopify.com/s/files/1/0609/6139/0839/files/Traveller_2300AD_Twilight_2000_Fair_Use_Policy_2025.pdf?v=1747130413) permit certain non-commercial fan programs subject to conditions, including the notice and publisher notification. The sheet links the existing site-wide notice. **Before public release, the maintainer must confirm the required publisher notification and applicability of that policy.** No publisher contact or permission is claimed here. Do not restore the book catalogue without resolving its redistribution basis.

## Verification

Run from the repository root:

```sh
node --test tools/character-sheet/verification/*.test.cjs tools/character-sheet/verification/generator-import.test.mjs
node tests/tool-visits.test.cjs
```

The Character Sheet workflow also runs the Playwright acceptance test in CI with an isolated browser context and an HTTP server mounted under `/Traveller-Tools/`. It covers the homepage link, relative worker imports, JSON migration, selected-character download, shared-origin Generator-key isolation, dice controls and desktop/tablet/phone layouts. Fictitious native sessions are generated in tests or use an existing public Generator test fixture; no personal saves are bundled.

Local browser QA used the same repository subpath through internal preview: homepage launch without sign-in, legacy 6.4 kg row, quantity-2 custom row, END 5/base 7, weapon notes/ammo, downloaded-file parsing and re-import, native Vargr worker import, both Generator storage keys unchanged after sheet save/remove, digital and physical rolls, 767/390 px layouts (40–41 px rows; no page overflow), and mobile dialog Escape/focus return. Portrait upload was not reverified in this migration. Live GitHub Pages behavior must be checked after an authorized merge/deployment; this draft candidate does not publish it.
