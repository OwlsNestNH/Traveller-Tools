# Traveller Ship Builder — Alpha

A compact ship construction tool for the Traveller Tools site, using the alternate robot worksheet’s visual style and the same separation between the calculation engine, application API and interface. Open `index.html` through a web server. The engine version is `2.0.0-alpha.1`; saved designs use schema 2.

## Source and credit

**Based on Technetium’s MGT2 High Guard Worksheet v1.30.05.** The source revision was last modified **28 November 2026** and remains unchanged. Credit is visible in the page footer, Scope & sources, and the printed ship sheet.

Traveller Tools maintains the web adaptation and its documented calculation corrections. The implementation includes the source’s numerical tables, formulas and option relationships, without distributing its original export, rulebook PDFs or private campaign designs. Mechanical rules have concise source references. See [sources, corrections and boundaries](README-source.md) for direct-book checks and unresolved interpretations.

## Construction scope

The builder supports **5–2,000 displacement tons and TL5–30**, subject to each option’s eligibility. Its model includes **97 source tables** and **927 input anchors**, including 24 ship-user profiles. This covers the selected worksheet’s small craft, ordinary and alien ships, stations, hull variants, technology adjustments, alternate drives and power systems, fuel, control systems, computers and software, sensors, weapons and ammunition, carried craft, fittings and accommodation.

Optional installations use the source’s finite slots. Add a permitted component, edit its compact collapsible block, and remove it when no longer needed. Automatic quantities and choices can be explicitly overridden and restored. Incompatible selections remain visible for correction when a prerequisite changes.

The live ledger and final sheet include construction allocation, remaining cargo, price, Hull, power, fuel, required TL, crew and passengers, recurring estimates, LSS and quirks. Custom components use explicitly entered values and carry a review diagnostic.

`checked` means there is no current diagnostic within implemented rules. `review` identifies an assumption or referee decision. `invalid` means a limit is exceeded or a calculation is unresolved. Complete source-catalogue coverage does not certify every possible combination or every supplement rule. The source’s unfinished features are listed in the source notes.

## Calculation and operating choices

The formula runtime parses the inspected spreadsheet language and reconstructs array results. It never substitutes exported cached answers. It does not run spreadsheet scripts, `eval`, `Function`, or network requests. Unknown or failed formulas remain visible errors.

Documented corrections include base Hull rounding, full basic-system power during jump, inherent streamlined fuel scoops, matching Jump/Hop/Skip control software, individual computer-processing limits, actual crew versus recommended duty coverage, and maintenance excluding carried craft. General software uses the primary computer; supplemental FTL programs can be assigned to the primary or secondary computer. Stored programs are checked individually, without assuming all run concurrently. `/bis` increases Jump Control capacity only.

Automatic reactor sizing solves the actual operating loads, including reactor-fuel storage effects. Emergency basic-system reduction is an explicit choice. Solar output remains identified separately because mission conditions affect its availability.

One actual crew/passenger complement drives salaries, occupancy, consumables and LSS. Recommendations never add people or wages automatically. Additional duties let an existing person cover another role. Published commercial, military and station recommendations, automation, and source-profile assumptions remain distinguishable.

### Life support and expenses

**Cluster Truck, p14** provides physical Life Support Supplies:

- Internal capacity: four LSS per hull ton.
- Consumption: one LSS per awake person per day; 0.1 per frozen person.
- Additional stores: 100 LSS per cargo ton.
- Default reference price: Cr150/LSS, editable for an agreed purchase price.

Full internal stores or a manual total load can be selected. Overflow reduces cargo space. The final sheet shows carried stores, internal and cargo allocations, daily use, endurance and stock value. With nobody aboard, endurance is left uncomputed.

Support expense separates **installed accommodation overhead** from **actual-person consumables**. Core mode uses the relevant person charges; LSS mode replaces those charges with daily consumption × accounting days × unit price. Cabin overhead remains. Stock value is neither construction price nor an automatic initial-fill/refill charge.

For example, four standard rooms with three awake people cost Cr7,000 per base period under Core accounting. At Cr150/LSS over 30 days, LSS mode costs Cr17,500: Cr4,000 overhead plus Cr13,500 consumed supplies. These are alternative budgets, not cumulative charges.

Accounting days and rate-period days default to 30 as an explicit assumption; 28-day periods can be entered. Alien accommodation, biosphere and station integrations have visible source notes and review diagnostics where their interaction requires interpretation. Port fees, reactor-fuel purchases and elapsed-time campaign transactions are not automatically posted.

### Quirks

The dropdown contains 23 distinct choices covering all Core spacecraft-quirk outcomes (**Core Update 2022, p188**). Add and remove each explicitly. Defined numerical effects recalculate from the base design; conditional refits and narrative consequences remain visible. No age or age discount is assigned automatically.

## Architecture and saved designs

- `engine/index.mjs`: public pure construction service.
- `engine/workbook-model.mjs`, controls, catalogue, spills and formula runtime: source calculations and live choices.
- `engine/workbook-engine.mjs`: versioned design, documented corrections, validation and final results.
- `engine/operations.mjs`, workbook operations, LSS and quirks: operating facts and costs.
- `js/api.mjs`: draft management, application actions, saves, import/export and presentation data.
- `js/app.mjs`: rendering and interaction through the API only.

The separate browser store is `traveller.ship-builder.designs.v1`. Its store envelope remains version 1 while its design payloads use schema 2. Existing schema-1 ship drafts migrate in memory; opening a save does not overwrite it. Unrepresentable overflow rows remain explicit migration records instead of being discarded.

Saves are explicit. Web Locks, a prior-byte check and write readback protect against stale tabs. Storage errors preserve editing and JSON export. Corrupt and future-version data are not reset. Import accepts recognized literal inputs, never supplied calculated totals or executable formulas. Export a JSON backup before changing browsers or clearing website data.

## Verification

Run the native suite from the repository root:

```sh
node --test tools/ship-builder/verification/*.test.mjs
```

It covers formula behavior and spill ownership, complete control/table routing, live action eligibility, independent construction fixtures, direct-book regressions, migration, accommodation and staffing, support budgets, LSS, quirks, and application storage. Tests include invalid drafts and removal restoring the original allocation.

GitHub Actions installs pinned Playwright in a temporary directory and exercises the exact candidate commit. It checks browser editing, saves and recovery, JSON transfer, responsive widths, and a structured print PDF with synthetic data. Browser execution and visual review remain separate release gates; the existence of a test script is not passing evidence.

## Follow-on work

The full published-design selector is **deferred until the working builder is approved**. The requested compact top selector will group ships below 2,000 tons by book and tonnage, with search. A ship opens a new editable draft; a module requires compatible insertion into the current design. Templates should retain published component advantages, disadvantages and explicitly listed quirks, with book/edition/page provenance and visible reconciliation notes.

The agreed initial book list is **Core Rulebook, Adventure Class Ships, Traders and Gunboats, and the new Aliens of Charted Space book**; its exact edition must be verified before that catalogue is prepared. Start with a small verified sample before scaling the list.

Separately requested current additions are an optional **Allow additional advantages** referee override and the **Harrier** and original **Ruguelka Corsair** examples. These are under source review and are not represented as included until their construction is reconciled. Ruguelka’s published build may need corrections; original figures and any material capability trade-offs must remain visible.

Ship deckplan work and the independent ship-design source copy remain separate from this engine and interface.

## Release and rollback

The route is isolated under `tools/ship-builder/`. Reverting it removes its homepage link and code without changing another tool or its stored designs. The isolated ship store can remain intact so exported and browser-saved work is retained. The application does not edit source workbooks or rulebooks.

Independent, non-commercial Traveller fan tool. The site’s copyright and usage notice applies.
