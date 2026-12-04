# Traveller Vehicle Forge

A dependency-free HTML vehicle construction workbench. Open `dist/index.html` in a browser, or use the standalone `Traveller-Vehicle-Builder.html` in the parent directory. No account or server is required for the local file.

## Sources

- **Traveller — The Vehicle Handbook Update 2026**, supplied PDF dated 01-04-2026. Printed pages 24–105 govern the implemented core construction rules; equipment and weapons refer to their own book sections. PDF page = printed page + 1.
- **VehicleDesignWorksheet-v056Blank.xlsx**, version 0.56. Numeric data is extracted from the original named tables. Cell references accompany catalog entries. The workbook is read, never modified.

The handbook controls disagreements. The in-app **Book & worksheet sources** audit documents corrections and explicit choices where the handbook itself conflicts. Verification uses construction rules, arithmetic and invalid-state tests. Appendix I provides a comparison without forcing the engine to reproduce book discrepancies. The 99 catalogue test designs and detailed vehicle data have been removed; only historical aggregate findings remain. Mechanical coverage governs success; pricing is informational.

## Included

- Ten chassis categories and TL0–20 data; size modifiers and the base-cost floor.
- Feature eligibility, prerequisites and conflicts; additive prices; speed caps and AFV/Tracks interaction.
- Primary/secondary power, nuclear plant minimums and output, alternate-power capacity changes, speed/efficiency/fuel changes, auxiliary drives, airship gases and submarine depth.
- Whole-Space accounting, fractional armour costing, six-face transfers and hull changes.
- Separate Core systems, External options, Internal options, and Computers & automation sections; one dropdown per system family with notes, explicit quantity units and book/page references.
- Radio encryption, tightbeam and satellite uplink; sensor customisations; fibre-optic computers; bays, life support, towing fittings, restored landing-deck grades and luxury exteriors.
- Weapon mass limits, mounts, linked weapons, crew, fire control, loaders, pop-up mounts and ammunition storage.
- Hull and Structure shown separately; only available construction features are offered. Invalid existing selections remain removable.
- Crew/cargo allocation, live ledger, explicitly invalid drafts, JSON save/load, optional browser save and a printable vehicle sheet.
- Assigned loaders, gun shields, self-contained anti-missile mounts, external fuel tanks and reserve-ammunition profiles (compatibility remains flagged for review).

## Explicit limits

This is a conventional **new-construction** builder, not complete automation of every optional rule in the book. Biotech, post-construction modifications, bespoke robot brains and general prototype development beyond computer/radio stages, orbital flight planning and combat resolution are not automated. Specialist workbook-only equipment is budgeted but carries a review flag. Some combinations (including alternate-power airships and program assignment across several computers) also require review. Review-required and invalid drafts are never labelled as fully checked. These limits are visible in the app.

Book section references and worksheet extraction are distinct: a section citation does not imply every catalog number has been individually reconciled against the PDF. Entries without a verified book locator say so. The source PDFs and workbook are not distributed in the site.

`EQUIPMENT-AUDIT.md` accounts for all 464 worksheet option rows and 160 weapon rows, including omitted headings, placeholders, biological items and incomplete custom specifications. It also records handbook coverage through printed p130. Weapon ammo profiles budget purchased reserves; combined ammo modifiers and combat damage resolution are not automated.

## Verification

`node tests.cjs` runs the core rule suite and writes `verification.json`. Tests cover rule boundaries and independent expected calculations; all ten chassis are also exercised at 21 TLs and five size boundaries for finite results.

Earlier manual browser checks covered live updating, equipment search and addition, invalid-state feedback, navigation, source captions and responsive layout. Earlier WebMCP loading and inspection were exercised, including a malformed import that leaves the current draft unchanged.

`node appendix-tests.cjs` runs 17 Appendix I checks. `APPENDIX-I-TEST.md` records matching results and discrepancies between the example and explicit rules. `appendix-i-design.json` is an importable comparison fixture. `python verify_workbook.py` verifies the 624 reference-table rows against the original workbook without writing it. Run `node audit.cjs` before `python package_standalone.py` when rebuilding.

## Files

- `dist/data.js`: extracted reference tables and source locators.
- `dist/engine.js`: pure construction calculations and checks.
- `dist/app.js`: interface, import validation and optional WebMCP controls.
- `dist/ui-model.js`: equipment grouping, search aliases and presentation filtering.
- `dist/audit-data.js`: generated, row-by-row equipment coverage audit.
- `dist/style.css`, `dist/index.html`: responsive interface and printing.

Independent fan tool for use with the user's supplied Traveller books. Traveller and the source material belong to their respective rights holders.

## Historical catalogue testing

The 99 catalogue test designs and detailed vehicle data have been removed from the current publication. The parent folder retains summary audit reports and aggregate CSV counts. These historical results cannot be rerun from the published files.

Run `node mechanics-tests.cjs`, `node render-tests.cjs` and `node hull-structure-tests.cjs` for the remaining mechanics, interface and Hull/Structure checks. No current suite depends on the removed catalogue fixtures.

## Compact worksheet interface (2026-11-03)

Construction fields, feature fitting and system choices use vertical rows. Info buttons open a native modal with the existing explanation and source references. Escape, Close and backdrop clicks dismiss it; the trigger regains focus. Current-section warnings reuse the engine's handbook page references. The pure engine, data and saved-design schema are unchanged.

The standalone packager resolves the changelog link for its output location and writes consistent CRLF output on Windows and CI. The public contact address matches the Trade and Combat changelogs.

Run the existing suites above and `node worksheet-browser.mjs /path/to/playwright` from the repository root for both builds at desktop, 390px and 320px. The browser script creates its own local server and writes bounded screenshots under `verification-artifacts/`. Local browser access was unavailable during the first implementation pass; CI browser results and screenshots must be reviewed before merge or deployment.

## Option explanations (2026-11-03)

`dist/option-help.js` contains presentation-only purpose copy grounded in the existing catalogue traits and rule text. All 499 equipment choices across 176 families have a purpose, selected specifications, minimum TL and relevant restrictions; construction dropdowns and sensor/weapon toggles have adjacent explanations. Existing feature-effect popups remain source-referenced. No construction table, engine calculation or saved-design schema is changed.

Run `node option-help-tests.cjs` for full catalogue/choice coverage and non-mutation checks. Browser regression also verifies selected radio range, chassis, power and hull explanations on both builds and all tested widths.

## Feature and full-builder help audit (2026-11-03)

The reported Features popups opened but repeated catalogue one-liners. They now explain all 29 features with numerical effects, costs (including the current chassis amount), internal-Space/range implications, prerequisites/conflicts and fitting state. See `HELP-COVERAGE.md` for the section-by-section audit. Numeric, seating-group, armour-transfer, weapon-fitting, manipulator and installed-quantity inputs now have adjacent help. Overall comfort remains the existing average; its formula is explained without changing it.

Run `node feature-help-tests.cjs`. Browser regression exercises all ten exact screenshot feature buttons and audits adjacent help for editable controls in every section. The engine, reference tables and saved-design format are unchanged.

### Backend movement and construction profiles

`Forge.calculate(state)` still accepts legacy signed `speedMod` and stepped
`fuel`. Backend callers can optionally give independent nonnegative integer
`faster` and `slower` counts. Use `fuelSpaces` for exact signed Space changes
instead of stepped `fuel`. Each pair of formats budgets the same existing
Space and cost ledger, and old saves require no migration.

Use `modes` for primary, surfaced, submerged and secondary-power performance,
and `auxResults` for auxiliary drives. Speed and cruise are speed-band numbers,
ranges are kilometres, and safe/crush depths are metres. Solar modes have no
fixed distance, and supply a battery-duration and star-distance profile. The
legacy top-level distance/endurance fields remain for summary compatibility;
a legacy `infinite` result means source-dependent endurance, not unlimited
solar operation in all conditions. Auxiliary traits and simultaneous-operation
restrictions apply in that mode, not to the whole vehicle. No front-end control
changes are needed to run `node backend-rules-tests.cjs`.

The April 2026 rules take precedence over the worksheet here: aeroplane range
does not take the worksheet-only ×1.5 multiplier at 20 Spaces; watercraft keep
the printed heavy multiplier. See pp. 28, 33, 37–38, 44–52, 58, 64, 66, 80,
and 112–113 for this rules pass. Ambiguous or unmodeled rules still require
review, including Appendix I source discrepancies and specialist options
already listed in the audit.

`softwarePlacement` checks indivisible program bandwidth against individual
computers (p. 92). Permission to run all specified programs simultaneously
is not inferred from pooled capacity alone; large or unresolved searches
return review rather than a false rejection. `powerOperation` reports the
p. 44 construction ruling for operating all fitted spacecraft-scale systems.
Each movement mode reports the output of its own plant. If the systems
would run only on combined reactor output, concurrent supply requires
review; the p. 105 shorthand is not used to bypass the installed-output cap.
