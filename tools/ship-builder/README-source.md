# Ship builder: calculation sources and limits

## Source baseline

The primary source is **MGT2 High Guard Worksheet v1.30.05**, the original shared workbook selected by the user, last modified **2026-11-28**. Its internal changelog identifies v1.30.05. The implementation records tab and cell references in the calculation ledger and control descriptors.

The original workbook is read-only. The repository does not contain its export, private Drive identifiers, campaign ship data or access tokens. The workbook contains book/page references but no explicit author or licence statement in its inspected cells; the user's attribution is Technetium. This code implements a bounded calculation path rather than redistributing the complete workbook.

The exported workbook has 22 tabs and four custom named functions. Many Google Sheets array formulas become `DUMMYFUNCTION` wrappers or cached spill values on export. Those cached values are not a formula engine. This implementation transcribes the supported numerical rules into a pure JavaScript engine and compares them with separately calculated source fixtures.

## Implemented scope

This first release covers ordinary human ships from **100 to 2,000 displacement tons**, at **TL8–15**, with artificial gravity and standard technology. The source's broader alien, small-craft, military-hull, station, exotic-drive and high-technology paths are not inferred from the ordinary calculations.

| Area | Source locations | Implemented treatment |
| --- | --- | --- |
| Hull | `Main!4:14`, `Hull!3:58`, `Data!7:28` | Seven configurations, natural planetoid armour, three added armour materials, light/reinforced ordinary hulls. |
| Drives | `Drives!29:39`, `Drives!162:168` | Standard M1–M9 and J1–J6 with TL gates. Zero means no drive; the source's installed Thrust-0 drive is outside this release. |
| Power | `Power!6:8`, `Main!L426` | Fusion TL8/12/15, automatic or manual output, separate normal and jump power requirements. |
| Fuel | `Fuel!C12`, `Fuel!B28:E50`, `Fuel!55:60` | Standard jump fuel, four-week reactor fuel blocks, extra tank volume, scoops and processors. |
| Control | `Control!3:7`, `Control!29:34`, `Computer!3:10`, `Computer!52:57` | Standard/small bridges, computers, additive /fib and /bis prices, required Jump Control software. |
| Sensors and weapons | `Sensors!3:8`, `Weapons!201:224`, `Data!45:51` | Core sensor suites, fixed and turret mounts, listed High Guard turret weapons, hardpoints, weapon slots and power. Ammunition is an explicit review item. |
| Crew and living space | `Crew!3:17`, `Accommodation!3:7`, `Accommodation!U3:V12`, `Commons!C3` | Commercial recommendations, manually assigned crew, skill-scaled payroll, room capacities, occupied-person support costs and common areas. |
| Fittings | `Commons!14:24`, `Main!397:404` | Listed human common-area fittings. Custom components use explicit per-unit values and always require review. |
| Price and operation | `Finalisation!4:6`, `Finalisation!45:54`, `Main!426:439` | Construction/purchase price, ownership and ship-share principal reduction, mortgage, maintenance, crew support and jump-fuel budget. |

**Computer /bis:** the workbook prices /fib and /bis at an additional 50% each. The jump-only +5 processing rule is independently confirmed in **Core Rulebook Update 2022, p181**. It is not treated as general extra bandwidth.

**Life-support stores:** **Cluster Truck, p14** supplies the physical-stock rule. Internal capacity is four LSS units per hull ton. Each awake person consumes one unit per day, each person in a low berth consumes one tenth. Additional units occupy 0.01 cargo tons each. The Cr150 retail stock value is shown separately; it is not added to construction price or automatically charged again as monthly life support. Extra passengers entered in the LSS controls affect physical consumption only and trigger a reminder to allocate their other costs and accommodation.

**Ship quirks:** **Core Rulebook Update 2022, p188** supplies all 33 type/roll outcomes, represented by 23 distinct selectable entries. Known Hull, maintenance and check modifiers apply once to the unmodified design and reverse when removed. Narrative conditions remain visible. Quirks requiring an equipment choice flag a refit for review instead of inventing a component. No age discount is implied by selecting a quirk. Selecting both Hull-damage quirks uses percentage damage on constructed Hull followed by the flat reduction, and displays a review warning because the source does not specify stacking order or rounding.

## Calculation decisions that matter

- **Planetoid power stays separate.** Basic demand is rounded up from external tonnage, and the reserved-hull reduction is rounded toward zero separately. The source's jump branch uses half the original basic demand before that reduction.
- **Common area rounds up.** Automatic allocation is 25% of long-duration accommodation volume, rounded up to whole displacement tons. Low berths do not enlarge that allocation.
- **Fuel rounding is per four-week block.** Standard fusion fuel is the reactor volume multiplied by 10%, rounded up, for each four weeks carried.
- **Used tonnage excludes spare cargo space.** `usedTons` is the construction allocation; `remainingTons` is signed spare volume. `cargoTons` is its nonnegative display value. An oversized design retains negative remaining volume and an error. Extra LSS beyond internal capacity consumes spare cargo volume.
- **Equity does not reduce maintenance.** Financed principal is the purchase price after ownership percentage, less Cr1m per ship share, floored at zero. Mortgage is principal divided by 240; maintenance starts at purchase price divided by 12,000. Selected maintenance quirks then modify maintenance only.
- **Fuel expense follows the workbook's limited budget.** The monthly fuel line prices fuel for the rated jump distance times the selected jumps per month. Reactor-fuel purchases, port fees and campaign transactions are not included. The interface identifies this limitation.
- **Room installation and occupancy are independent.** Spare rooms can be carried. Life-support cost uses assigned people and their selected accommodation; it is not a charge for every empty room.
- **Cargo revenue is not forecast.** Spare displacement is displayed without claiming passenger baggage, external loads, revenue utilisation or freight profitability have been modelled.

## Validation and persistence boundary

The engine contains no DOM, browser storage or network access. It exports the catalogue, design factories, immutable selection updates, evaluation and strict JSON import/export. The browser API owns persistence and presentation.

Saved documents use schema version 1. Unknown fields, enum values, quirk IDs, malformed records, nonfinite values and unsupported versions are rejected. Correctable numeric drafts remain intact: the evaluator reports out-of-range values, missing equipment, capacity problems or other review conditions rather than silently clamping or clearing selections.

`checked` means no unresolved diagnostic within the implemented scope. It is not a certification of the whole High Guard design sequence. `review` retains issues requiring an explicit referee decision; `invalid` identifies inputs or construction constraints that need correction.

## Independent reference cases

The source workbook starts as an unfinished 100-ton standard hull. Its baseline is **Cr5,000,000**, 100 tons remaining, 20 basic power and 40 Hull. Matching these values does not make the empty hull flight-ready.

The first usable example is a synthetic 200-ton reference merchant: standard hull, M1/J1, Fusion TL8 producing 60 power, standard bridge, Computer/5 and Jump Control/1, Basic sensors, four standard staterooms and four tons of commons. Independent tab-by-tab arithmetic gives **69 tons installed**, **131 tons available**, **Cr35,530,000** and **80 Hull**. Three assigned crew have Cr15,000 monthly payroll and Cr3,000 monthly occupied-person support. Full internal stores carry 800 LSS units separately from those monthly costs.

The independent suite also checks a 300-ton planetoid with Jump-4, ownership and ship shares, bridge thresholds, non-round planetoid power, common-area rounding, armour and /bis. These are arithmetic fixtures derived independently from source expressions, not a claim that the original live Google Sheet was edited or recalculated.

Run the focused tests with:

```sh
node --test tools/ship-builder/verification/*.test.mjs
```
