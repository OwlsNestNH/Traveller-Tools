# Traveller Ship Builder — Alpha

A compact ship construction tool for the Traveller Tools site, using the alternate robot worksheet’s visual style and the same separation between the calculation engine, application API and interface. Open `index.html` through a web server. The engine version is `2.0.0-alpha.1`; saved designs use schema 2.

## Source and credit

**Based on Technetium’s MGT2 High Guard Worksheet v1.30.05.** The source revision was last modified **28 November 2026** and remains unchanged. Credit is visible in the page footer, Scope & sources, and the printed ship sheet.

Traveller Tools maintains the web adaptation and its documented calculation corrections. The implementation includes the source’s numerical tables, formulas and option relationships, without distributing its original export, rulebook PDFs or private campaign designs. Mechanical rules have concise source references. See [sources, corrections and boundaries](README-source.md) for direct-book checks and unresolved interpretations.

## Construction scope

The builder supports **5–2,000 displacement tons and TL5–30**, subject to each option’s eligibility. Its model includes **97 source tables** and **927 input anchors**, including 24 ship-user profiles. This covers the selected worksheet’s small craft, ordinary and alien ships, stations, hull variants, technology adjustments, alternate drives and power systems, fuel, control systems, computers and software, sensors, weapons and ammunition, carried craft, fittings and accommodation.

Build directly on the **Worksheet**: choose a component and enter its quantity or rating in the same row as its tonnage, power and price. Sections collapse on the page, and the section menu moves to the relevant rows. Fitted and common rows are visible first; **All option rows** and each section’s additional-row control expose the remaining source slots. **Clear row** removes an optional installation without hiding the empty slot.

Automatic values are marked **Auto**. Where the existing API permits an override, typing into that cell sets it manually; the reset arrow restores the worksheet default. Technology and advantage settings expand inside their component row. Incompatible current selections remain visible for correction when a prerequisite changes; other unavailable choices can be shown explicitly.

**Options & references** is a read-only companion view. Browse a section, component and setting to see its choices, availability and recorded book/page references. Each worksheet row links to its options, and **Back to worksheet** returns to the relevant editable setting. Reference browsing does not change a design or write a save. Book/page mappings come from the source workbook’s option tables and the existing control sources; missing, ambiguous and house-rule references are identified rather than invented. This index is not an additional independent rulebook audit.

The ten uncertain **Reserved source inputs** are omitted from the worksheet and its section menu, including **All option rows**. Their source cells and current values remain available under **Options & references → Advanced source inputs**. Existing values are preserved in saves and exports; returning from these references focuses the worksheet heading.

The live ledger and final sheet include construction allocation, remaining cargo, price, Hull, power, fuel, required TL, crew and passengers, recurring estimates, LSS and quirks. Custom components use explicitly entered values and carry a review diagnostic.

`checked` means there is no current diagnostic within implemented rules. `review` identifies an assumption or referee decision. `invalid` means a limit is exceeded or a calculation is unresolved. Complete source-catalogue coverage does not certify every possible combination or every supplement rule. The source’s unfinished features are listed in the source notes.

## Calculation and operating choices

The formula runtime parses the inspected spreadsheet language and reconstructs array results. It never substitutes exported cached answers. It does not run spreadsheet scripts, `eval`, `Function`, or network requests. Unknown or failed formulas remain visible errors.

Documented corrections include base Hull rounding, full basic-system power during jump, inherent streamlined fuel scoops, matching Jump/Hop/Skip control software, individual computer-processing limits, actual crew versus recommended duty coverage, and maintenance excluding carried craft. General software uses the primary computer; supplemental FTL programs can be assigned to the primary or secondary computer. Stored programs are checked individually, without assuming all run concurrently. `/bis` increases Jump Control capacity only.

Automatic reactor sizing solves the actual operating loads, including reactor-fuel storage effects. A deliberately sized manual plant that supplies basic systems but cannot run every selected load receives an operating-allocation review, not a fabricated larger plant. A failure to supply full basic systems remains an error. Emergency basic-system reduction is an explicit jump policy. Solar output remains identified separately because mission conditions affect its availability.

One actual crew/passenger complement drives salaries, occupancy, consumables and LSS. Recommendations never add people or wages automatically. Additional duties let an existing person cover another role. Published commercial, military and station recommendations, automation, and source-profile assumptions remain distinguishable.

### Life support and expenses

**Cluster Truck, p14** provides physical Life Support Supplies:

- Internal capacity: four LSS per hull ton.
- Base demand: one LSS per awake person per day; 0.1 per frozen person.
- Additional stores: 100 LSS per cargo ton.
- Default price reference: Cr150 per LSS bought singly, editable for the actual agreed purchase price.

Full internal stores or a manual total load can be selected. Overflow reduces cargo space. The final sheet shows carried stores, internal and cargo allocations, net daily use, endurance and stock value. Zero stock draw has no finite depletion time; it does not create additional inventory.

Support expense separates **installed accommodation overhead** from **actual-person consumables**. The LSS checkbox selects LSS accounting; unchecked uses Core person charges. LSS mode replaces those charges with net daily stock draw × accounting days × unit price. Cabin overhead remains in either mode. Stock value is neither construction price nor an automatic initial-fill/refill charge.

New designs use a **28-day operating month**: accounting days and rate-period days both default to 28. Both remain editable. Existing explicit periods are preserved, including 30-day saves; schema-1 migration retains its previous 30-day convention.

For example, four standard rooms with three awake people and no biosphere cost Cr7,000 per base period under Core accounting. At Cr150/LSS over 28 days, LSS mode costs **Cr16,600**: Cr4,000 overhead plus Cr12,600 for 84 LSS. These are alternative budgets, not cumulative charges.

An operating **biosphere supports two awake sophonts per ton**, including crew and passengers: up to two LSS per day, or **56 LSS over a 28-day month**. The physical benefit applies in both accounting modes and is capped at actual awake demand. Frozen occupants remain on their normal consumption rate; unused biosphere capacity does not accumulate stores. Core mode also removes Cr1,000 per covered awake person per rate period, prorated by days. LSS mode prices the remaining net units. This explicitly broadens High Guard p59’s passenger wording as the agreed integration. Unit price affects LSS expenses and stock valuation, including when set to zero; it never changes biosphere output.

**Cluster Truck p14** allows negotiated reductions of 5% per positive Effect on an Average (8+) Persuade or applicable Broker check. It provides no fixed bulk LSS price. The builder keeps the single-unit Cr150 reference and accepts an entered negotiated price; it does not invent a bulk discount or roll a purchasing check.

Alien accommodation, biosphere and station integrations retain visible source notes and review diagnostics where interpretation is involved. Port fees, reactor-fuel purchases and elapsed-time campaign transactions are not automatically posted.

### Quirks

The dropdown contains 23 distinct choices covering all Core spacecraft-quirk outcomes (**Core Update 2022, p188**). Add and remove each explicitly. Defined numerical effects recalculate from the base design; conditional refits and narrative consequences remain visible. No age or age discount is assigned automatically.

## Extra advantages and named examples

**Allow additional advantages** is off by default. It relaxes the positive advantage-point allowance within the existing three component selectors. Ordinary tier eligibility, component restrictions, disadvantage budgets and numeric formulas remain. Automatic defaults stay within their normal allowance; enabling the checkbox never silently installs extra effects. Selected effects remain in place if the checkbox is turned off, with any excess becoming invalid again.

The checkbox appears above the worksheet sections and remains available with Hull collapsed. Within a component's **Technology & advantages**, **Add advantage** opens one unused effect selector. Choosing **None** removes that selector; later selected effects keep their original slots. Opening and cancelling a blank selector changes no design data. Automatic or unavailable selected effects remain visible, and Options & references can return directly to any hidden selector. The existing three effect slots and weighted-point rules are unchanged.

An excess is a referee override, with its weighted points and source tier shown in the checks and final sheet. The selected tier retains its normal TL and price multiplier; the builder invents no fourth tier or unspecified surcharge. The Harrier’s Early Jump, Size Reduction and Stealth Jump use four points across three selections, which is the motivating example.

The **Stock ship or starting point** menu at the top groups published designs by book, then sorts by displacement. A source note gives each printed page and design caveats. Load draft opens an independent, editable copy without overwriting saved designs. The catalogue contains **31 published-ship presets plus five generic starting points**: the Core Launch (p. 220), the two adaptations below, and 28 Core/High Guard reconstructions.

| Example | Construction | Cargo | Complement and full LSS | Qualification |
| --- | --- | ---: | --- | --- |
| Harrier — HG2022 adaptation | 200t, TL15, M6/J2, Hull 88, MCr361.206 | 29.42t | 11 people; 800 LSS; 72.73 days | As-built plant remains 260 power against 287 full selected load. Extra jump-drive advantage point requires review. |
| Ruguelka Corsair — corrected HG2022 build | 400t, TL12, M5/J2, Hull 160, MCr195.240 | 63t | 19 people; 1,600 LSS; 84.21 days | Approved cargo reconciliation retains the other principal capabilities. Cost uses the current cutter component basis. |

Harrier uses *Pirates of Drinax, Book 2 (Updated), pp10–12*. Ruguelka uses the original *Aliens of Charted Space, Volume 1 (2020), p236*. Both retain visible source differences and assumptions instead of hidden balancing components. The Ruguelka cargo change combines a three-ton original arithmetic overflow with six additional tons from the current streamlined-armour rule; the latter is an edition conversion. Crew counts follow the books, room assignments are labeled illustrative, and extra combined duties are left for the user. Full LSS is an example load rather than a claim about the books’ original inventories. Source notes give the arithmetic and price-basis distinctions.

### Core and High Guard reference ships

The approved **100–200 dton and 300–400 dton ranges, inclusive**, cover 19 source designs from *High Guard Update 2022* and 12 from *Core Rulebook Update 2022*. Scout/Courier, Safari and Type R share equivalent component configurations and one preset with both references, giving **28 new selectable designs**. Those shared presets appear under High Guard; the source note also identifies their Core page. Materially different Core/HG Seekers, traders, defence boats, yachts, Gazelles, laboratories, Patrol Corvettes and Donosevs remain separate.

Each preset loads component inputs and recalculates its cargo, fuel, power and price. Published reactors are retained even when the selected operating load requires power allocation. Crew room assignments are illustrative; passengers and low berths start unoccupied. Prices normally use the selected Standardised adjustment; the Nishemani explicitly receives no mass-production discount. Core Yacht's standardisation is an explicit assumption because its printed purchase figure equals its unadjusted component sum.

Source differences remain in each design's notes. These are reviewed reconstructions, not a claim that every printed design or current calculation is exact. In particular:

- **Dragon:** the engine omits the point-defence battery from automatic armoured-bulkhead coverage. Its current build leaves 20 tons cargo at MCr307.85 raw; protecting that battery requires another 2 tons/MCr0.4 under HG p43. The preset identifies the missing protection rather than concealing it with a balancing component.
- **HG Laboratory Ship:** the actual hull is 360 tons, with an external 40-ton craft. A standard Pinnace substitutes for the research refit. Hull points calculate as 129.6 rather than the book's 160.
- **Both Patrol Corvettes:** the published TL15 G/carrier exceeds the parent TL12 ceiling. That equipment is preserved with visible errors for review. Core's current armour and reactor-fuel rounding leave 33 tons cargo and require 125 tons fuel.
- **Gazelles:** the J5 drive has J3 internal fuel; drop-tank mounts alone do not load extra fuel. Configure loaded/jettisoned operation explicitly. HG's source tonnage and price sums do not reconcile.
- **Equipment power:** the existing engine omits the basic loading belt's 1 Power and the Yacht training facilities' published 1 Power. Safari's two environment compartments round separately to 2 Power rather than HG's grouped 1 Power.

Independent native checks reconcile all 28 new presets' cargo, construction price, purchase price and fuel, as well as the principal source inputs. Browser checks load and export every new dropdown entry. Original publications and private source files are not distributed.

## Architecture and saved designs

- `engine/index.mjs`: public pure construction service.
- `engine/workbook-model.mjs`, controls, catalogue, spills and formula runtime: source calculations and live choices.
- `engine/workbook-engine.mjs`: versioned design, documented corrections, validation and final results.
- `engine/operations.mjs`, workbook operations, LSS and quirks: operating facts and costs.
- `js/api.mjs`: draft management, application actions, saves, import/export and presentation data.
- `js/app.mjs`: rendering and interaction through the API only.
- `js/worksheet-layout.mjs` and `js/worksheet.mjs`: source-row layout and direct editing of existing API controls, with the API’s allocation results beside them.
- `js/option-references.mjs` and `js/reference-view.mjs`: static source reference index and read-only option browsing. Regenerate the index with `node tools/ship-builder/scripts/generate-option-references.mjs` when the source model changes.

The separate browser store is `traveller.ship-builder.designs.v1`. Its store envelope remains version 1 while its design payloads use schema 2. Existing schema-1 ship drafts migrate in memory; opening a save does not overwrite it. Unrepresentable overflow rows remain explicit migration records instead of being discarded.

Saves are explicit. Web Locks, a prior-byte check and write readback protect against stale tabs. Storage errors preserve editing and JSON export. Corrupt and future-version data are not reset. Import accepts recognized literal inputs, never supplied calculated totals or executable formulas. Export a JSON backup before changing browsers or clearing website data.

## Verification

Run the native suite from the repository root:

```sh
node --test tools/ship-builder/verification/*.test.mjs
```

It covers formula behavior and spill ownership, complete control/table routing, live action eligibility, independent construction fixtures, direct-book regressions, migration, accommodation and staffing, support budgets, LSS, quirks, and application storage. Presentation tests check that every worksheet input and ledger allocation is retained once, and that references use the option’s exact validation domain. Tests include invalid drafts and removal restoring the original allocation.

GitHub Actions installs pinned Playwright in a temporary directory and exercises the exact candidate commit. It checks browser editing, saves and recovery, JSON transfer, responsive widths, and a structured print PDF with synthetic data. Browser execution and visual review remain separate release gates; the existence of a test script is not passing evidence.

## Follow-on work

Further catalogue expansion, search, and compatible insertion of modules into existing designs are separate follow-ups. Templates retain published component advantages, disadvantages and explicitly listed quirks, with book/edition/page provenance and visible reconciliation notes.

The wider agreed book list includes **Core Rulebook, Adventure Class Ships, Traders and Gunboats, and the new Aliens of Charted Space book**; the latter's exact edition must be verified before its catalogue is prepared. The current release adds the separately approved Core/High Guard tonnage ranges only. Other ranges, books and insertable modules remain follow-ups.

Full source-book coverage is not yet complete. The corrected Ruguelka’s 63-ton cargo allocation was expressly accepted; its published reference and current-rule changes remain documented. General engine limitations identified while reviewing presets require focused corrections and their own validation.

Ship deckplan work and the independent ship-design source copy remain separate from this engine and interface.

## Release and rollback

The route is isolated under `tools/ship-builder/`. Reverting it removes its homepage link and code without changing another tool or its stored designs. The isolated ship store can remain intact so exported and browser-saved work is retained. The application does not edit source workbooks or rulebooks.

Independent, non-commercial Traveller fan tool. The site’s copyright and usage notice applies.
