# Traveller Ship Builder — Alpha 0.1.0

Open `index.html` through a local web server or the Traveller Tools site. This is a new ship construction worksheet based on the alternate robot interface. It does not replace Ship Operations, Ship Combat or the ship log.

## Sources

Construction follows **MGT2 High Guard Worksheet v1.30.05**, the original revision last modified **November 28, 2026**, selected by the project owner. Individual rules cite the inspected tab and cells. The source workbook remains read-only and is not distributed here.

**Cluster Truck, p. 14** supplies the physical Life Support Supplies model. **Traveller Core Rulebook Update 2022, p. 188** supplies selectable spacecraft quirks; p. 181 supplies the `/bis` jump-processing clarification. Mechanical facts and original concise descriptions are used, without distributing source books or private campaign designs. See [source scope and verification](README-source.md).

## Included

- Ordinary human ships from 100 to 2,000 displacement tons, with a TL8–15 ceiling.
- Seven hull configurations, reinforcement and armour; standard manoeuvre and jump drives.
- Fusion plants, automatic or manual power sizing, jump/reactor fuel, scoops and processing.
- Bridge, ship computer and `/fib` or `/bis`, jump software and six sensor choices.
- Fixed mounts and turrets, weapon capacity and hardpoint checks, plus explicit ammunition limitations.
- Crew assignments and commercial recommendations, cabins, low berths, common areas and selected fittings.
- Construction costs, price adjustments, ownership, ship shares, mortgage and the source worksheet's operating budget.
- Manual custom components, visibly marked for rules review.
- Named browser saves, save a copy, JSON import/export, examples, construction ledger and a printable final ship sheet.

The catalogue exposes what is implemented. `checked` means the selected design passes the implemented checks. It does not mean every High Guard rule or every possible design is supported. Invalid drafts retain their entered values and can be saved for correction.

## Life support stores

The default **Full internal stores** load carries four LSS units per hull displacement ton. **Manual load** records the total supplies carried. Internal stores fill first; overflow consumes 0.01 cargo dTons per LSS and reduces available cargo. Loaded supplies are separate from the construction price.

Each awake person consumes one LSS per day. Each person actually assigned to a low berth consumes 0.1. Assigned crew are counted automatically; the two passenger fields add people beyond the crew. Additional passengers affect this physical calculation only: their cabins, service costs and other requirements need separate allocation and are flagged for review. No occupants yields no computed endurance, not an infinite-duration promise.

The final sheet shows carried LSS, internal capacity and occupancy, cargo overflow, daily consumption, and endurance. Stock value uses the book's single-unit retail price, Cr150/LSS; it is a reference value, not a purchase transaction or a second monthly charge. No campaign tariffs, rationing procedures or elapsed-time inventory tracking are imported from Ship Operations.

## Spacecraft quirks

The dropdown contains 23 distinct choices covering all 33 ship-type/2D outcomes on Core p. 188. Add a quirk explicitly and remove it individually. No random age, age discount or quirk is assigned automatically.

Definite Hull, maintenance, sensor, Pilot, repair, Broker and Steward effects are recorded. Removing a quirk recalculates from the unmodified design. Conditional refits require choosing their actual hardware; narrative and radiation effects remain visible for play. Quirks do not bypass TL, tonnage, hardpoint or other installation limits.

For both Hull damage quirks together, the displayed convention applies the percentage to constructed Hull before subtracting one; the source leaves stacking order and rounding unspecified, so the result is flagged for review. Fractional Hull is retained rather than silently rounded. Duplicate copies of the same distinct quirk are not supported in this alpha.

## Architecture and persistence

- `engine/`: pure catalogue, schema validation, construction rules, LSS and quirks. No DOM, storage or network access.
- `js/api.mjs`: the application service. It owns the current draft, calls the engine and provides presentation data, named saves and portable import/export.
- `js/app.mjs`: rendering and interaction only. It imports the API, not the engine. Choices and eligibility come from catalogue metadata.
- `verification/`: source fixtures, engine boundaries, application/persistence cases and isolated browser workflows.

No server-side account is needed. The browser store is `traveller.ship-builder.designs.v1`, separate from other tools. Saves are explicit. Web Locks, a prior-byte check and write readback prevent stale tabs from silently overwriting newer saves. Storage failures leave editing and JSON export available. Corrupt or future-version stores are not reset. Import opens a detached draft after strict versioned validation and never trusts supplied calculated totals.

Keep a JSON backup before changing browsers or clearing website data. This initial format has schema version 1; it does not import the original Google workbook or another tool's ship format.

## Coverage boundaries

Small craft, ships above 2,000 tons, alien/military hull construction, modules, stations, non-gravity variants, high-tech advantages, reaction/exotic drives, bays, barbettes, spinal mounts, screens, ammunition magazines, subcraft, external loads and detailed combat are outside the implemented construction path. Manual custom entries do not implement their missing rules.

The operating budget follows the source's selected lines. Fuel budgeting covers jump fuel; it does not add reactor-fuel purchases or port fees. Support costs describe assigned crew, not a complete passenger-service bill. Revenue, profitability, elapsed-time expenses and campaign accounting are not automated.

## Verification

Run the focused deterministic suite:

```sh
node --test tools/ship-builder/verification/*.test.mjs
```

The independent source fixtures cover the empty workbook baseline, synthetic merchant and planetoid designs, armour and power branches, bridge bands, common-area rounding, `/bis`, price adjustments, mortgage and maintenance. The synthetic figures are independently calculated from inspected source cells; they are not represented as cached results from an externally modified workbook.

The GitHub Actions workflow installs Playwright 1.58.2 in a temporary directory and tests an isolated browser against the candidate checkout. It checks editing, saved-design recovery, JSON backups/import, LSS, quirks, print content and responsive widths. Browser fixtures contain synthetic designs only. Passing checks establish the tested scope, not exhaustive High Guard certification.

## Release and rollback

The new route is isolated under `tools/ship-builder/`. Reverting this change removes its homepage link and code without changing another tool or its saved data. The isolated ship store can be left intact so users retain their exported or browser-saved designs. Source workbooks and books are never edited by the application.

Independent, non-commercial Traveller fan tool. The site's copyright and usage notice applies.
