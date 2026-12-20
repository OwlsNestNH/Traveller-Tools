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
| Power | Jump sizing includes **full basic systems by default**. Reduced basic systems is an explicit emergency policy with a warning (**High Guard, pp17–18**). Normal and jump demand remain separate; the larger controls sizing. Automatic reactor sizing resolves loads that depend on reactor fuel volume, and reports failure if it cannot converge. Solar availability requires review. |
| Scoops | A streamlined hull retains its inherent fuel scoops without a separate purchase (**High Guard, p49**). |
| Computers | `/bis` adds five processing points for **Jump Control only**; it does not increase general, Hop or Skip processing. `/fib` and `/bis` each add 50% to price. Installed Jump/Hop/Skip drives require matching software and sufficient processing on the selected computer; additional programs have their own price and computer assignment (**Core Update 2022, p181; High Guard, pp20,78**). |
| Staffing | Fractional requirements round upward, except officers explicitly specified per full crew group. Fixed mounts need gunners; large bays use four operators before applicable military treatment. Commercial medics include passengers. Engineering and maintenance use the relevant carried-craft and external-hull facts (**High Guard, pp22–23,28; Core, p183**). |
| Support | Installed accommodation overhead and actual-person consumables are calculated separately, replacing the worksheet’s assigned-person-only support total (**Core, p154; High Guard, pp50–51**). |
| Maintenance | The parent ship’s price basis excludes carried craft, with the same design-price adjustment applied to that exclusion. The base period charge is this basis divided by 12,000, then applicable source modifiers and quirks are applied. Ownership and ship shares do not reduce maintenance (**Core, pp154,183; High Guard, p25**). |

## People, recommendations and payroll

One canonical complement is derived from actual crew and passenger entries in `Main!B347:B368`, with dynamic role and accommodation labels. Frozen watch and low-berth passengers count once. Additional duties attach to an existing person; migration overflow preserves actual people and pay once. Installed rooms and assigned occupants remain separate facts.

Recommendations never create people, salaries or bunks. Uncovered recommended duties produce a readiness review, and small ships can assign multiple duties to the same person. Commercial, military and station recommendations use their appropriate tables (**High Guard, pp22–23,65**). Species-specific roles and other source profiles retain their source provenance and review notices.

Payroll starts from the actual assignments in `Main!L369`, plus preserved migration rows. Construction-table medic and gunner rates are used (**High Guard, p23; Core, p182**); the differing summary rates on Core p154 are not substituted. Skill-1 pay is the base and each higher level adds 50% (**High Guard, p22**). The worksheet’s half-rate treatment of skill 0 remains a source convention.

Virtual Crew and Virtual Gunner affect recommendations, not actual payroll (**High Guard, p75**). The worksheet’s sensor/pilot/gunner allocation priority and military replacement interpretation are documented in recommendation metadata. Other automation applies the source factor to eligible corrected requirements, rounded upward. The worksheet cites **Traveller Companion, p178** for those factors; that book rule has not been independently audited here. Unadjusted book recommendations and source recommendations remain available for comparison.

## Support expense and physical LSS

The budget has configurable **accounting days**, **rate-period days** and **LSS unit price**. Both day fields default to 30 as an explicit accounting assumption; a 28-day rate period can represent four-week accounting. Recurring estimates scale by accounting days divided by rate-period days. These estimates do not post campaign payments.

| Support component | Base-period treatment |
| --- | --- |
| Standard / high / luxury stateroom | Cr1,000 / Cr3,000 / Cr5,000 per installed room, including empty rooms. |
| Barracks / cabin space / brig | Cr500 per ton / Cr250 per ton / Cr1,000 per brig unit. |
| Core consumables mode | Cr1,000 per awake person and Cr100 per frozen occupant. |
| LSS consumables mode | Actual daily LSS consumption × accounting days × unit price. This **replaces** Core person charges; accommodation overhead remains. |

These generic rates follow **Core p154 and High Guard pp50–51**. Four standard rooms with three awake people therefore cost **Cr7,000** per base period; four empty rooms still cost Cr4,000. Six awake people sharing three standard rooms cost Cr9,000.

**Cluster Truck, p14** supplies the separate physical-store rules: internal capacity is four LSS per hull ton; awake people consume one per day and frozen people one tenth. Additional supplies occupy one cargo ton per 100 LSS. The default unit price is Cr150 and is editable. Carried units, endurance, overflow tonnage and stock value are shown separately. Stock value is neither construction price nor an automatic initial-fill/refill expense. Core and LSS consumables are never both charged.

Some integrations need explicit interpretation:

- **Biosphere:** High Guard p59 provides capacity for two passengers per installed ton. The adapter credits covered awake passengers’ consumables while retaining cabin overhead. Allocating that discount between the Core budget and Cluster Truck supplies is an integration assumption and produces a review notice. Physical LSS consumption is unchanged; the rule is not treated as automatic stock generation.
- **Stations:** High Guard p66 permits a 25–50% support reduction; the source chooses 50%. Core mode discounts the total support budget. LSS mode discounts overhead only, retaining measured supply consumption and unit price. This allocation is identified for review.
- **Alien and residential accommodation:** Source-specific rates are retained rather than omitted or replaced with fabricated human rates. Converting per-person alien rates into installed-unit overhead uses source capacity; assigned variants retain their rates and spare capacity uses the named default variant. Residential rates come from the source rate vector, not its sorted display rows. These conversions and their combination with personal consumables are labeled assumptions, with per-room provenance and review diagnostics. Missing required rates leave the budget unresolved.

## Finance, quirks and remaining source limits

Mortgage principal follows the selected purchase-price adjustment, ownership percentage and Cr1m-per-share deductions, floored at zero; payment is principal divided by 240 (**Core, p149**). The source’s fuel and revenue estimates remain estimates: port charges, reactor-fuel purchases and campaign transactions are not a complete operating ledger. Negative remaining construction volume stays visible as an error; additional physical LSS consumes cargo space.

All Core spacecraft quirk outcomes are represented by 23 distinct selections (**Core, p188**). Numerical effects apply once and reverse on removal; narrative effects remain visible. Equipment-dependent quirks request a refit decision. No age discount is implied. Combining the two Hull-damage quirks uses percentage damage before the flat reduction and requests review of that unspecified stacking convention.

The selected worksheet itself lists unfinished work: additional modules/subcraft from SCC; direct reaction-fuel entry; Hhkar/Aurolee weapons; drop-tank organization and possible alternate types; alien-option validation; multiple bridges; and automatic cargo-capacity switching with jump range. Catalogue coverage does not fill those source TODOs or supply unrecorded rules. Applicable source restrictions, uncertain inputs, custom components and unresolved formula paths remain visible for review.

## Persistence, diagnostics and verification

Saved designs use **schema 2** with source-addressed inputs. Schema-1 migration preserves representable settings and overflow records. Import checks recognized fields and record types; correctable invalid numeric drafts are retained for diagnostics instead of being silently clamped.

`checked` means the evaluated design has no current diagnostic. `review` retains an operating assumption, source limitation or referee decision; `invalid` identifies unresolved calculations or violated constraints. None certifies every referenced supplement or every possible combination.

Native verification covers formula evaluation and spills, catalogue coverage and eligibility, migration, independent arithmetic fixtures, direct-book regressions, crew/support integration, physical LSS and quirks. Run it with:

```sh
node --test tools/ship-builder/verification/*.test.mjs
```

Browser/API verification and release review are separate gates. This source note describes the implementation and its evidence; it does not assert that the latest candidate has passed those gates.
