# Ship builder: sources, corrections and calculation boundaries

## Source and attribution

**Based on Technetium’s MGT2 High Guard Worksheet v1.30.05**, the original shared workbook selected by the user, last modified **28 November 2026**. Its changelog identifies the same revision. Technetium deserves credit for the worksheet’s catalogue, formulas and source references. Traveller Tools maintains this web adaptation and is responsible for its corrections and integration choices.

The original workbook remains read-only. Private Drive identifiers, the original export, rulebook PDFs, campaign records and credentials are not included in this repository. Attribution does not imply a redistribution licence for the worksheet or the publications it references.

There are two different kinds of evidence here: faithful implementation of the selected worksheet, and individual rules checked directly against owned primary books. Full worksheet coverage does **not** mean every supplement-specific rule has received an independent book audit. Book references below use printed page numbers; no rulebook text is reproduced.

## Full worksheet engine

The model contains **97 source tables** and the control manifest accounts for **927 input anchors** across 18 construction stages. The supported design envelope is **5–2,000 displacement tons and TL5–30**, subject to each component’s live eligibility. This includes the worksheet’s small-craft, alien, station, advanced-technology and alternate-system options where applicable.

`engine/index.mjs` exposes the construction service. `workbook-model.mjs` holds source data and formulas; `formula-runtime.mjs` evaluates them through a restricted formula parser, named-function implementations and reconstructed array spills. Google export wrappers and cached spill placeholders are not used as calculation answers. The runtime does not execute spreadsheet scripts, `eval`, `Function` or network requests. Formula failures remain visible errors rather than falling back to stale values.

`workbook-catalogue.mjs` derives selectors and automatic defaults from the evaluated model. All source input anchors are accounted for in controls or finite installation slots. Manual overrides can return to automatic calculation. Incompatible saved selections remain visible with diagnostics; changing TL or another prerequisite does not silently erase a design. Source slots are finite, and reserved inputs without established behavior are identified for review.

## Implemented corrections

The source model is retained separately from the adaptation’s correction layer. These are targeted changes, not a claim to replace all worksheet conventions.

| Area | Adapted behavior and evidence |
| --- | --- |
| Source defects | `Options!A509` has a stable **Standard Craft Docking System** identity instead of a self-dependent label. `Main!L341` and `M341` use the correct second alien-options table for power and price. These are worksheet-reference repairs. |
| Hull | Base Hull uses completed tonnage units: an ordinary 101-ton hull starts with 40 Hull, not 40.4 (**High Guard Update 2022, p10**). Base rounding precedes profile, configuration and reinforcement modifiers. Source additive modifier conventions remain; relevant stacking and fractional final results request referee review rather than inventing a final rounding rule. |
| Power | Jump sizing includes **full basic systems by default**. Reduced basic systems is an explicit emergency policy with a warning (**High Guard, pp17–18**). Normal and jump demand remain separate; the larger controls automatic sizing. A manually sized plant that meets full basic demand but cannot run all selected loads requires an operating-allocation review; it is not enlarged silently. Generation below full basic demand and automatic-sizing failures remain errors. Automatic sizing resolves loads that depend on reactor fuel volume; solar availability requires review. |
| Scoops | A streamlined hull retains its inherent fuel scoops without a separate purchase (**High Guard, p49**). |
| Computers | `/bis` adds five processing points for **Jump Control only**; it does not increase general, Hop or Skip processing. `/fib` and `/bis` each add 50% to price. Installed Jump/Hop/Skip drives require matching software and sufficient processing on the selected computer; additional programs have their own price and computer assignment (**Core Update 2022, p181; High Guard, pp20,78**). |
| Staffing | Fractional requirements round upward, except officers explicitly specified per full crew group. Fixed mounts need gunners; large bays use four operators before applicable military treatment. Commercial medics include passengers. Engineering and maintenance use the relevant carried-craft and external-hull facts (**High Guard, pp22–23,28; Core, p183**). |
| Support | Installed accommodation overhead and actual-person consumables are calculated separately, replacing the worksheet’s assigned-person-only support total (**Core, p154; High Guard, pp50–51**). |
| Maintenance | The parent ship’s price basis excludes carried craft, with the same design-price adjustment applied to that exclusion. The base period charge is this basis divided by 12,000, then applicable source modifiers and quirks are applied. Ownership and ship shares do not reduce maintenance (**Core, pp154,183; High Guard, p25**). |

## Referee option: additional advantages

**Allow additional advantages** is an optional checkbox, off by default. The normal Advanced / Very Advanced / High Technology tiers allow 1 / 2 / 3 advantage points, with TL increases of 1 / 2 / 3 and price increases of 10% / 25% / 50% (**High Guard, pp70–71**). Some effects consume two points; repeated effects require referee discretion and their modifiers add.

The checkbox relaxes only the positive advantage-point allowance in the existing three component selectors. Tier and component TL eligibility, category exclusions, disadvantage limits and construction formulas still apply. Automatic effect selections retain their ordinary defaults; enabling the checkbox does not automatically add improvements. The selected source tier’s TL and price rules remain in use, with no invented fourth-tier surcharge or TL increase. Each excess displays its weighted points and ordinary allowance as a referee-review item. Unchecking preserves the choices and restores normal validation. This is an explicit override, not ordinary rules-as-written legality.

## People, recommendations and payroll

One canonical complement is derived from actual crew and passenger entries in `Main!B347:B368`, with dynamic role and accommodation labels. Frozen watch and low-berth passengers count once. Additional duties attach to an existing person; migration overflow preserves actual people and pay once. Installed rooms and assigned occupants remain separate facts.

Recommendations never create people, salaries or bunks. Uncovered recommended duties produce a readiness review, and small ships can assign multiple duties to the same person. Commercial, military and station recommendations use their appropriate tables (**High Guard, pp22–23,65**). Species-specific roles and other source profiles retain their source provenance and review notices.

Payroll starts from the actual assignments in `Main!L369`, plus preserved migration rows. Construction-table medic and gunner rates are used (**High Guard, p23; Core, p182**); the differing summary rates on Core p154 are not substituted. Skill-1 pay is the base and each higher level adds 50% (**High Guard, p22**). The worksheet’s half-rate treatment of skill 0 remains a source convention.

Virtual Crew and Virtual Gunner affect recommendations, not actual payroll (**High Guard, p75**). The worksheet’s sensor/pilot/gunner allocation priority and military replacement interpretation are documented in recommendation metadata. Other automation applies the source factor to eligible corrected requirements, rounded upward. The worksheet cites **Traveller Companion, p178** for those factors; that book rule has not been independently audited here. Unadjusted book recommendations and source recommendations remain available for comparison.

## Support expense and physical LSS

The LSS checkbox selects LSS consumables accounting; unchecked uses Core person charges. The modes are mutually exclusive and retain accommodation overhead once. Physical stock draw, including biosphere support, is calculated in both modes. The budget has configurable **accounting days**, **rate-period days** and **LSS unit price**. New designs default both day fields to **28**, the agreed operating-month convention for this builder. Existing explicit periods, including 30-day saves, remain unchanged; schema-1 migration retains the previous 30-day convention. Periodic cash rates are prorated by accounting days divided by rate-period days, while physical LSS demand uses elapsed days. These estimates do not post campaign payments.

| Support component | Base-period treatment |
| --- | --- |
| Standard / high / luxury stateroom | Cr1,000 / Cr3,000 / Cr5,000 per installed room, including empty rooms. |
| Barracks / cabin space / brig | Cr500 per ton / Cr250 per ton / Cr1,000 per brig unit. |
| Core consumables mode | Cr1,000 per awake person and Cr100 per frozen occupant. |
| LSS consumables mode | Actual daily LSS consumption × accounting days × unit price. This **replaces** Core person charges; accommodation overhead remains. |

These generic rates follow **Core p154 and High Guard pp50–51**. Four standard rooms with three awake people therefore cost **Cr7,000** per base period; four empty rooms still cost Cr4,000. Six awake people sharing three standard rooms cost Cr9,000.

**Cluster Truck, p14** supplies the separate physical-store rules: internal capacity is four LSS per hull ton; awake people require one per day and frozen people one tenth. Additional supplies occupy one cargo ton per 100 LSS. **Cr150 is the single-unit retail reference**, retained as the editable default. The same page permits negotiated reductions of 5% per positive Effect on an Average (8+) Persuade or applicable Broker check; it does not specify a fixed bulk LSS price. Enter the actual agreed price rather than assuming a bulk discount. Carried units, net stock draw, endurance, overflow tonnage and stock value are shown separately. Stock value is neither construction price nor an automatic initial-fill/refill expense. Core and LSS consumables are never both charged.

Some integrations need explicit interpretation:

- **Biosphere:** High Guard p59 provides support for two passengers per installed ton. The agreed integration explicitly broadens this to **two awake sophonts per ton, including crew and passengers**. An operating ton offsets up to **two LSS per day, or 56 LSS over the default 28-day month**, capped at actual awake consumption. This physical reduction applies in both accounting modes. Core mode removes Cr1,000 per covered awake person per rate period, prorated by days; LSS mode charges net units drawn × selected unit price, with the benefit counted once. Frozen occupants retain their normal demand. Unused capacity creates no inventory, and cabin overhead, carried stock and storage capacity are unchanged. Output is independent of unit price, including a zero price. The broader sophont eligibility and physical LSS equivalent are explicit agreed integration choices, not additional wording from the printed passenger rule.
- **Stations:** High Guard p66 permits a 25–50% support reduction; the source chooses 50%. Core mode discounts the total support budget. LSS mode discounts overhead only, retaining measured supply consumption and unit price. This allocation is identified for review.
- **Alien and residential accommodation:** Source-specific rates are retained rather than omitted or replaced with fabricated human rates. Converting per-person alien rates into installed-unit overhead uses source capacity; assigned variants retain their rates and spare capacity uses the named default variant. Residential rates come from the source rate vector, not its sorted display rows. These conversions and their combination with personal consumables are labeled assumptions, with per-room provenance and review diagnostics. Missing required rates leave the budget unresolved.

## Finance, quirks and remaining source limits

Mortgage principal follows the selected purchase-price adjustment, ownership percentage and Cr1m-per-share deductions, floored at zero; payment is principal divided by 240 (**Core, p149**). The source’s fuel and revenue estimates remain estimates: port charges, reactor-fuel purchases and campaign transactions are not a complete operating ledger. Negative remaining construction volume stays visible as an error; additional physical LSS consumes cargo space.

All Core spacecraft quirk outcomes are represented by 23 distinct selections (**Core, p188**). Numerical effects apply once and reverse on removal; narrative effects remain visible. Equipment-dependent quirks request a refit decision. No age discount is implied. Combining the two Hull-damage quirks uses percentage damage before the flat reduction and requests review of that unspecified stacking convention.

The selected worksheet itself lists unfinished work: additional modules/subcraft from SCC; direct reaction-fuel entry; Hhkar/Aurolee weapons; drop-tank organization and possible alternate types; alien-option validation; multiple bridges; and automatic cargo-capacity switching with jump range. Catalogue coverage does not fill those source TODOs or supply unrecorded rules. Applicable source restrictions, uncertain inputs, custom components and unresolved formula paths remain visible for review.

## Named source examples

Two editable examples are implemented; a comprehensive published-ship selector remains deferred. **Harrier — HG2022 adaptation** uses *The Pirates of Drinax, Book 2: The Trojan Reach (Updated)*, pp8–12. **Ruguelka Corsair — corrected HG2022 build** uses the **original *Aliens of Charted Space Volume 1* (2020), p236**. These are documented reconstructions under the current engine, with no hidden balancing components.

| Calculated property | Harrier | Corrected Ruguelka |
| --- | ---: | ---: |
| Hull displacement / TL | 200 tons / TL15 | 400 tons / TL12 |
| Hull points | 88 | 160 |
| Thrust / Jump | 6 / 2 | 5 / 2 |
| Mothership cargo | 29.42 tons | 63 tons |
| Price under the example’s stated basis | MCr361.206 | MCr195.240 |
| Manual generation / full selected normal load | 260 / 287 Power | 390 / 313 Power |
| Assigned complement | 11 | 19 |
| Example LSS load / daily consumption | 800 / 11 | 1,600 / 19 |

### Harrier

The published jump drive combines Early Jump, Size Reduction and Stealth Jump: three effects costing **four points**, so the example enables the referee override. Its M-drive’s three Size Reductions and barbette’s Accurate plus High Yield fit the ordinary three-point allowance. The example retains the as-built Hull 88 and 260-power plant. The publication explicitly describes power-allocation limits; the 287-Power simultaneous normal load remains a review item. The damaged campaign Hull 72 and Power 195 are not applied.

The principal construction differences are visible:

| Component | Published p10 | Current HG2022 calculation |
| --- | ---: | ---: |
| Armour | 6 tons; MCr2.6 | 7.68 tons; MCr3.84 |
| Manoeuvre drive | MCr25.2 | MCr36 |
| Jump drive | MCr3.0375 | MCr33.75 |
| Particle barbette | MCr7.5 | MCr12 |
| Armoury | MCr0.3 | MCr0.25 |

The printed table also has internal discrepancies: listed installed volume leaves 31.1 tons, while cargo is printed as 29.7; listed prices total MCr354.1375, whose 10%-discounted value is MCr318.72375 rather than the printed MCr318.94875. The example’s 10% Standardised discount and mapping of the older Superior Stealth to current Advanced stealth are explicit adaptation assumptions. Neither the printed total nor cargo figure is forced through an unexplained adjustment.

### Ruguelka

The corrected example keeps the approved **400-ton hull and 63-ton cargo allocation**, retaining its other capabilities: Armour 6, M5/J2, six pulse lasers and six missile racks in four triple turrets, modular cutter, ten staterooms, six low berths and the 19-person complement. The source’s listed components plus 72 tons of cargo exceed the hull by three tons; current streamlined-armour rules add another six tons. Reducing cargo by nine tons resolves that discrepancy without reducing the listed systems. The nine-ton common area remains a visible reduction from the worksheet’s suggested allocation.

The printed component prices sum to **MCr195.437**, compared with the stated **MCr189.4**. The example calculates **MCr195.240** using current component construction prices, including an **undiscounted MCr11.93 cutter** and current computer pricing. Construction cost versus a separately purchased craft’s quoted price is an explicit price-basis ambiguity; the example does not silently substitute the publication’s MCr10.287 cutter price or force its ship total.

### Crew and supply assumptions

The examples load the published role counts. Harrier berthing is illustrative: captain, pilot, astrogator and engineer each have a single room; the other seven people share four rooms. Ruguelka’s captain has one room and the other eighteen people share nine. No unprinted combined duties are assigned, so uncovered recommendations remain visible. Low berths are empty. Full internal LSS is an example load under **Cluster Truck p14**, not a published initial inventory. Both examples retain `review` status for their stated operating or allocation decisions.

## Persistence, diagnostics and verification

Saved designs use **schema 2** with source-addressed inputs. Schema-1 migration preserves representable settings and overflow records. Import checks recognized fields and record types; correctable invalid numeric drafts are retained for diagnostics instead of being silently clamped.

`checked` means the evaluated design has no current diagnostic. `review` retains an operating assumption, source limitation or referee decision; `invalid` identifies unresolved calculations or violated constraints. None certifies every referenced supplement or every possible combination.

Native verification covers formula evaluation and spills, catalogue coverage and eligibility, migration, independent arithmetic fixtures, direct-book regressions, crew/support integration, physical LSS, quirks, the scoped advantage override and named-example reconciliations. Run it with:

```sh
node --test tools/ship-builder/verification/*.test.mjs
```

Browser/API verification and release review are separate gates. This source note describes the implementation and its evidence; it does not assert that the latest candidate has passed those gates.
