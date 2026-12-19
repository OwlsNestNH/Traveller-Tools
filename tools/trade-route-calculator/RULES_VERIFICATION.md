# Traveller Ship Operations — Rules Verification

**Overall status: source/data gate complete; initial application 0.1.0 automated checks passed. Campaign playtesting remains open.**

This is the public status and evidence record for the calculator. It tracks the verification required by [REQUIREMENTS.md](REQUIREMENTS.md#rules-verification-before-implementation) and [ARCHITECTURE.md](ARCHITECTURE.md#rules-verification-gate). A planning decision or a checked box without supporting evidence is not rules verification.

## Baseline and deliverables

- Intended rulebook: Traveller Core Rulebook Update 2022.
- Examined source: Core Rulebook Update 2022, copyright 2024; August 2024 publisher FAQ reviewed. See [source baseline](RULES_REVIEW.md#source-baseline).
- Verified source/data version: 0.1.0; [data, source coverage and checks](rules/README.md).
- Source references: [RULES_REVIEW.md](RULES_REVIEW.md) and [dataset provenance](rules/README.md).
- Independently calculated expectations: [worked results](RULES_REVIEW.md#worked-expected-results), compared in the source/data and application suites.
- Source/data baseline commit: [fc29eeaf10a90c929dfde974246ab693d9034b58](https://github.com/OwlsNestNH/Traveller-Tools/commit/fc29eeaf10a90c929dfde974246ab693d9034b58).
- App implementation: [README.md](README.md); reproducible checks and evidence below.

Keep the rules data, concise source references, examples, and results in GitHub. Do not upload PDFs, add private source links, or make the app depend on the user's files/accounts or design chat. The existing `tools/spec-trade/` implementation is buggy/untrusted and cannot establish correctness.

## Core Rulebook verification checklist

Source findings and resolved interpretations are recorded in [RULES_REVIEW.md](RULES_REVIEW.md). In progress means evidence gathering has begun; it does not mean the complete area has passed.

| ID | Area | Status | Evidence needed |
| --- | --- | --- | --- |
| RV-01 | Edition and errata | Verified (source/data) | Exact source identity and applicable errata recorded |
| RV-02 | UWP parsing and trade-code derivation | Verified (source/data) | Rule references, boundary values, and expected codes |
| RV-03 | Commodity availability and tonnage | Verified (source/data) | Verified data, availability conditions, rolls, and quantity examples |
| RV-04 | Purchase and sale pricing | Verified (source/data) | Base prices, percentage tables, lookup boundaries, worked examples |
| RV-05 | DMs and combination rules | Verified (source/data) | Each modifier's source, signs, selection/stacking behavior, combined examples |
| RV-06 | Local brokers and fees | Verified (source/data) | Eligibility, skills/DMs, fee bases, and purchase/sale examples |
| RV-07 | Illegal goods | Verified (source/data) | Applicable availability, pricing, and legality rules with examples |
| RV-08 | Freight | Verified (source/data) | Availability, DMs, rolls, tonnage, payment and delivery rules |
| RV-09 | Mail | Verified (source/data) | Eligibility, availability, payment and delivery rules |
| RV-10 | Travel and dates | Verified (source/data) | Jump capability, fuel-availability inputs, elapsed-time rules and examples |

## App and house-rule checks

These policies come from the agreed project requirements. They must be checked against that specification, not labeled as Core Rulebook rules.

| ID | Policy | Status | Required example or check |
| --- | --- | --- | --- |
| PV-01 | Per-lot profit modes | Initial coverage passed; see limits below | RAW Cr101 profit becomes Cr75 in Reduced; losses/zero unchanged; RAW/Custom modes |
| PV-02 | Separate profitable and losing lots | Initial coverage passed; see limits below | Cr100 profit plus Cr100 loss becomes a combined Cr25 loss in Reduced |
| PV-03 | Bank, fees and cost basis | Initial coverage passed; see limits below | Acquisition debited once; partial-sale basis and fee remainders reconcile |
| PV-04 | Rounding and fractional cargo | Initial coverage passed; see limits below | Whole-Credit round-down without discarding decimal tons |
| PV-05 | Freight/mail exclusion | Initial coverage passed; see limits below | Contract payments unaffected by speculative profit settings |
| PV-06 | Fewest-jumps routing | Initial coverage passed; see limits below | Mandatory stop order, jump/fuel checks, tie-breaking and failed connections |
| PV-07 | Browsing versus COMMIT JUMP | Initial coverage passed; see limits below | Browsing changes no actual location/date or delivery state |
| PV-08 | Per-offer expiration | Initial coverage passed; see limits below | One expired offer leaves others active; reactivation/bulk action and undo |
| PV-09 | Historical evidence and recovery | Initial coverage passed; see limits below | Snapshot inputs and rules version survive reload/import; undo reconciles state |
| PV-10 | Mid-campaign setup | Initial coverage passed; see limits below | Opening cargo does not debit the opening bank; separate lots/bases remain intact |
| PV-11 | Referee corrections | Initial coverage passed; see limits below | Reasons and before/after values preserved; basis changes and undo reconcile |
| PV-12 | Backup/import/reset | Initial coverage passed; see limits below | Backup offered before replacement; confirmation/cancel and failure handling preserve data |
| PV-13 | Concurrent tabs | Initial coverage passed; see limits below | One writer; stale previews rejected; transfer reloads latest revision without lost updates |

Source/data assertions and implementation tests are separate suites; the results below identify each.

## Evidence record for a completed check

For each ID, add a section with:

- Status: Pending, In progress, Verified, or Needs correction.
- Source: exact edition and page/table, or a link to the applicable project requirement for app/house rules.
- Checked rules-data version and GitHub file/commit links.
- Inputs, calculation steps, independently derived expected result, and comparison outcome.
- Verification date, reviewer, and any unresolved discrepancy.
- Implementation test link/result when available, clearly distinguished from manual data verification.

Mark an area Verified only when its source, data, and worked examples have actually been compared and discrepancies resolved. Return affected checks to Needs correction when relevant data or interpretations change, retaining prior evidence for older versions.

## Completion criteria

The pre-implementation rules gate is complete when RV-01 through RV-10 have verified evidence, the versioned dataset and source references are checked in, and the required worked examples (including applicable accounting/house-rule examples) have been independently checked. UI, persistence, and other implementation checks remain pending until implemented and tested.

Record the verified dataset version and immutable commit here when that gate is met. The source/data gate for 0.1.0 is complete; initial application testing is recorded below. Source review and worked expectations must not be presented as a tested app.

## Optional first-edition verification

Insurance and taxation were added as independently optional V1 features on 2026-10-03. [OPTIONAL_RULES.md](OPTIONAL_RULES.md) records the source supplied by the owner, approved interpretations and remaining questions. Approval of an interpretation does not verify a source table.

| ID | Area | Status | Required evidence |
| --- | --- | --- | --- |
| OV-01 | Merchant Prince source | Verified (source/data) | First-edition Book 7 identity and printed references supplied by owner: insurance p. 83; taxes p. 86. INT-022 fixes the supplied tables as the baseline; later errata require a new reviewed version |
| OV-02 | Insurance | Verified (source/data) | Complete rates; approved distance/risk/value rules; premium and claims examples; partial-loss handling |
| OV-03 | Taxation | Verified (source/data) | Complete rates; INT-007/009; benchmark mapping, aggregation, allocation and boundary examples |
| OV-04 | Tax and profit modes | Verified (source/data) | INT-008; independently verify the Cr80000 example and loss/zero/off cases against the data and implementation |
| OV-05 | Persistence and transactions | Initial coverage passed; see limits below | Default-off switches, frozen audits, policy/claim/tax exports, duplicate prevention and atomic undo |

Optional calculations must not be implemented before the relevant source/data and interpretation checks pass; lifecycle and persistence checks require later implementation. The source/data gate and optional-module source checks are complete for 0.1.0; initial lifecycle and application results are recorded below.

## Completed source/data review — 2026-10-03

Reviewer: Codex. Version: **0.1.0**. Evidence: [data/source record](rules/README.md), [core data](rules/core-2022.json), [optional data](rules/merchant-prince-1e.json), [reproducible check script](verification/check_rules.py). Latest run: **198 assertions passed**.

The source comparisons and independent expected-value checks cover:

- RV-01: exact examined Core source and the previously reviewed August 2024 FAQ.
- RV-02: Core code-table field conditions, Map transport field order/eHex, boundary cases and unknown/malformed UWP behavior.
- RV-03: all D66 commodity rows, availability fields, population quantity DMs and zero quantities; INT-003 resolves black-market stock.
- RV-04/05: all price percentages/endpoints, source modifier signs, greatest-absolute-magnitude per-column selection (INT-024) and negative-only matches.
- RV-06: local broker skill rounding, +2 modifier, gross-value fees and partial-lot acquisition basis.
- RV-07: illegal commodity rows and higher-of-local/universal sale modifier; local item ban thresholds remain explicit referee inputs, not inferred solely from commodity names.
- RV-08/09: source freight/mail tables and values, combined endpoint/search/type DMs, mail eligibility, cargo size, delivery payment and late freight.
- RV-10: source jump-hour bounds and fuel facilities, with explicit accessible-water inputs rather than assuming every fluid ocean is usable fuel.
- OV-01/02/03/04: the supplied Merchant Prince tables, fixed baseline INT-022, insurance examples and agreed corrections, taxable-versus-actual profit, tax allocation and Reduced-profit ordering.
- Required accounting expectations: RAW/Reduced/Custom, loss/zero, separate winning/losing lots, decimal quantities, proportional cost/fee allocation, remainder reconciliation, insurance premiums and claims, and freight/mail exclusions.

INT-010 through INT-022 are approved on 2026-10-03. Merchant Prince's exact printing is not inferred; the owner explicitly selected the supplied tables as the fixed source baseline. This closes that source ambiguity without asserting that unidentified errata were checked.

Passing reference-data checks does not by itself test browser behavior. The following separate implementation checks have now run; continue to raise newly discovered ambiguities.


## Initial application verification — 2026-10-03

Reviewer: Codex. Application/rules version: **0.1.0**. These results establish initial automated coverage, not exhaustive verification of every possible campaign or browser.

- **198 source/data assertions passed:** [check_rules.py](verification/check_rules.py), as described above.
- **28 Node tests passed:** [app.test.mjs](verification/app.test.mjs). Exact decimals, allocation, UWP parsing/codes, negative DMs, brokers, price bounds, market generation, per-lot profit, partial cost basis, tax benchmark/order/brackets/allocation/exemption, insurance premiums/partial claims/coverage, transaction validation, freight/mail, delivery, corrections, undo, import validation and deterministic routes.
- **Browser integration passed in installed Microsoft Edge:** [browser.test.mjs](verification/browser.test.mjs). Supplier search, individual offer expiration/reactivation, fractional purchase, sale/undo, view-world browsing, route/jump, insured purchase/partial claim, late freight delivery, two-tab editing transfer, stale-preview rejection, 15 cargo lots, narrow-screen layout, export/import/reset cancellation, invalid imports, storage-quota failure, corrupt-save recovery and Rules & Notes. Traveller Map responses in this suite are deterministic fixtures.
- **Separate live browser API test passed:** [live-map.test.mjs](verification/live-map.test.mjs). Real Traveller Map CORS response included Regina, Ruie, Hefry and Jenghe; campaign setup and nearby-world map rendered using live data.

### Coverage and remaining limits

PV-01–05 are covered by exact-money, accounting and contract unit tests; PV-06 by route tests; PV-07–09 by browser and state tests; PV-10–11 by opening-cargo/correction/undo tests; PV-12–13 by browser recovery and concurrency tests. OV-05 has purchase/claim/sale/undo and campaign round-trip coverage. Test names, fixed inputs and expected assertions are in the linked scripts.

These are initial checks, not a claim that every listed acceptance case has its own automated assertion. Bulk-expiration combinations, all policy-amendment sequences, every possible manual override, long-running storage growth and alternate browsers need further playtesting. Browser layout coverage includes 15 cargo lots and generated market rows, not every possible list length or assistive technology.

Route search is bounded to loaded areas; calendar display uses the chosen starting label plus elapsed time. Referee inputs remain required for exotics, item-specific local bans, unsupported tax governments, premiums beyond six parsecs and policy amendments. No new rule interpretation is implied by an incomplete test case.

## Navigation UI checks — 2026-10-03

The searchable world selectors, Recent Worlds and numbered hex overlay change navigation presentation, not trade rules. [world-picker.test.mjs](verification/world-picker.test.mjs) passed in Microsoft Edge with deterministic API fixtures: derived hex, parent-selection clearing, stale-response protection, retry, empty sectors, unchanged campaign state while browsing, actual route origin, stop reorder/removal, route persistence, recent-world persistence/deduplication/ten-entry cap, grid alignment/toggle/world clicking, and narrow-screen width.

The existing browser integration suite and all 28 application unit tests also passed. The live-map suite now verifies real sector/subsector/world list loading and a Jenghe selection with its automatic hex, while the actual ship stays at Regina. This does not change the existing rules-source verification scope.

## Zoom, starting-world and era/calendar checks — 2026-10-03

The world-picker browser suite also covers wheel/button zoom without page scrolling or campaign mutation, a maximum 61-cell neighborhood grid, cancellation/confirmation/undo of the explicit starting-world change, preserved bank/cargo/time/contracts, and deduplication of a sector returned for four eras. All map requests now pin M1105; inspection of the live API confirmed Trojan Reach was previously returned for M1105/M1120/M1201/M1248.

The two [calendar tests](verification/calendar.test.mjs) passed, covering hour/day/year rollover, multiple years, invalid inputs and compatibility with custom saved labels. Calendar display is separate from fixed map-era selection; it uses the existing elapsed-hours accounting. The 365-day Imperial date convention is described in the linked [calendar reference](https://mail.freelancetraveller.com/features/culture/reference/calend.html); no additional trade rules or monthly-search conventions were changed.

Automatic-neighborhood regression checks passed: changing to a distant world loads and displays a previously unknown neighbor; a simulated failed lookup preserves the old campaign until retry; reopening a save loads missing nearby data. Requests use radius 12, and zooming out to 20% displays all 469 hexes in that radius without overlapping hex-number labels. These assertions are included in the world-picker browser suite.

## Trade table UI verification — 2026-10-04

Implemented the purchase-offer, cargo-sale and freight table requirements without changing rules data or pricing formulas. Validation: 30 Node application/calendar tests and 198 source/data checks passed. The Edge browser suite passed purchase/sale/undo, contract delivery, persistence and mobile layout checks, plus assertions for exact table headings, header/cell geometry, numeric alignment, expired-offer Buy disabling and audit access, cargo description edits, sale quote display/audit stability, independent lot cost bases, and freight offer edit/audit/accept/undo. Browser map responses use deterministic fixtures; this change does not reverify the live Traveller Map service.


## Ship expense verification — 2026-10-04

Checked the supplied Core Rulebook Update 2022: running costs p. 154; starport rates p. 257; weekly billing, one roll per starport, and fuel prices p. 258. Life support and salary amounts are entered by the user; monthly periods are manually selected, not automatically accrued.

All 35 application/calendar/expense tests passed. Expense cases cover every starport class, saved-rate reuse, effective class changes, decimal fuel quantities, nonstandard supplier confirmation, monthly multiplication, insufficient funds, zero-cost berthing, persistence and atomic undo. The Edge browser integration suite passed, including expense access, saved rolls, live fuel totals, cancel, monthly defaults, payment, readable ledger audits and undo. Existing trading, insurance, contract, recovery and mobile-layout checks remain passing.


## Map pan and expanded browsing checks — 2026-10-04

All 37 application/calendar/expense/viewport unit tests passed. The viewport tests cover visible-hex coverage across coordinate parity and zoom, two-request concurrency, superseded queues, failed-request retry and the 32-area cache bound. The Edge world-picker suite covers drag starting on a world without accidental selection, shared-layer movement, reset, click after cancellation, pan persistence during redraw, and fetching a previously unknown world 32 parsecs from the starting world. Browsing leaves the saved campaign unchanged and does not copy exploration areas into it. At 20% zoom ordinary world labels and hexes are hidden. Existing navigation and application browser suites passed using deterministic map API fixtures. No trade or route-finding rules changed.

### Fuel source clarification — 2026-10-04

User ruling: wherever refined fuel is available, unrefined is also available. Usable natural water supplies free unrefined fuel regardless of starport class, including E/X; otherwise establish a source through roleplay. Purchased fuel retains Core prices (Cr500 refined / Cr100 unrefined per ton). Core pp. 156–157 support natural collection; the A/B availability interpretation and free-water handling are explicitly identified as campaign rulings in audits. Hydrographics with exotic atmospheres require confirmation rather than assuming fluid is water.

Validation: 45 application, expense, accommodation and rounding tests passed. Fuel cases cover A/B unrefined purchases, free collection at A–X, dry/exotic/unknown worlds, referee confirmation, effective UWP overrides, zero-cost persistence and undo. The isolated Edge browser suite passed, including selecting free collection, previewing and confirming Cr0, unchanged bank and undo.

### TXT user report — 2026-10-04

Added a read-only user summary alongside JSON campaign saving/restoration. Cargo reports separate original purchase prices/discounts and charges from remaining quantity and cost basis. Completed sales retain their actual historical results; newly recorded sales also preserve commodity and profit mode. Missing old fields are labeled rather than inferred. Banking, realized trading profit and operating expenses are distinguished; free fuel records remain Cr0.

Validation: 48 application, expense, accommodation, rounding and report tests passed. Report tests cover partial sales, historical 75% versus current 100% mode, missing old metadata, very large integer Credits, markup versus discount, empty campaigns and no export mutation. The isolated Edge browser suite passed TXT download/content and unchanged campaign checks, JSON save/load and existing trading/insurance/expenses workflows.

### Readable ledger details — 2026-10-04

Accounts Details now renders labeled facts and explanatory text for purchases, sales, broker fees, taxes, profit adjustments, insurance payments/premiums/amendments, delivery income, opening funds, manual expenses and bank corrections. Trade calculations reuse the readable price-roll/DM tables and rule footnotes. No ledger type falls back to raw JSON. New purchase ledger entries retain immutable purchase price, quantity and audit facts after the cargo is sold; older missing facts are identified explicitly.

Validation: all 48 application/expense/accommodation/rounding/report tests passed. The Edge browser suite exercised every recorded ledger entry after a profitable sale with fees/tax and after insurance/claim transactions, checking that there is no code block, no missing-value rendering and no campaign mutation. Purchase details remain readable after the lot is fully sold. Sale details were also visually inspected.

### Readable contract and History audits — 2026-10-04

Removed the last generic JSON detail renderer. Contract offers, accepted/delivered contracts, and History entries now display labeled summaries and relevant saved calculations. Freight/mail rolls and modifiers, edits, jump duration overrides, searches, cargo corrections and rounding records remain accessible. Newly recorded contract searches also preserve the skill and characteristic separately; older records are not guessed or rewritten. JSON campaign backup remains unchanged.

Validation: syntax check and full isolated Edge browser suite passed, including every available History detail in the test campaign, edited freight offer calculations, mail search details, delivered-contract payment, no raw pre/code blocks, no invalid-value text, unchanged campaign data and continued JSON/TXT exports. Freight offer and jump History dialogs were visually inspected.

### Accommodation rate correction — 2026-10-04

User clarification: Cr100/Cr1,000/Cr3,000 monthly rates apply to low/middle/high staterooms, including empty rooms. Every passenger and crew member adds Cr1,000/month. A middle stateroom can upgrade to Cr3,000 service; custom rates replace the room rate. These are campaign-agreed settings, not a new claim of published-rule verification. Weekly billing remains one quarter of monthly cost. Legacy unclassified stateroom totals default to middle for review; historical payments remain immutable.


## Combined cabins and service costs — 2026-10-04

Supersedes the earlier campaign cabin-rate agreement for future expenses: installed middle and high cabins both cost Cr1,000/month, including empty cabins. Middle-service people cost Cr1,000/month; high-service people cost Cr3,000/month, including people in middle cabins upgraded to high service. Crew and passengers share cabin totals and headcounts. High-service people are a subset of the total, not additional people. Historical ledger entries are retained. Existing custom cabin rates remain explicit overrides. Low-service costs remain the earlier campaign convention.

Verified against the user's Core Rulebook Update 2022 (copyright 2024), pp. 154, 158 and 238, and High Guard Update 2022, p. 51: RAW high passage reserves 1 cargo ton per passenger; middle passage allows 100 kg. The user's campaign instead reserves luggage only for high-service people at an editable allowance, default 1 ton each; middle service adds none. The combined reservation reduces usable cargo space and follows existing whole-ton rounding. Cabin construction tonnage is outside this tool's scope. Older explicit luggage reservations remain until settings are reviewed and saved.

RAW High Guard lists Cr3,000 life support for a high stateroom. The new Cr1,000 cabin / Cr3,000 high-service person split is the user's campaign rule, not RAW. Applying installed-room costs while empty is the interpretation of Core's per-stateroom charge together with High Guard's replacement rate. RAW low berths use Cr100 per occupied berth and their occupants are excluded from the additional ordinary person charge; the retained Low cabin option is explicitly a campaign setting. Source PDFs are not included or required by the website.

Validation: combined-cabins browser checks and accommodation/expense/report unit tests cover combined totals, empty high cabins, person upgrades, saved luggage, and unchanged historical payments.


## Life support inventory — 2026-10-04

User approved tracking capacity and remaining days, with a visible Refill life support button buying only missing supplies. Default capacity is 28 days; both capacity and actual remaining stock are editable to whole-hour precision. Old campaigns show stock as unrecorded until configured. Setup does not invent paid supplies. Positive campaign-time advances consume stock and stop at zero; moving time backward does not create supplies. Undo restores the actual prior stock and bank balance. Supply exhaustion is displayed, with survival effects left to the referee.

Refill charges current cabin and person monthly costs multiplied by missing hours / 672, then applies the campaign Credit rounding setting once. Full stock cannot be charged twice; unaffordable refills do not partially apply. The user confirms supplies are available at the current world. Changing complement requires review of remaining days; this simple days model does not simulate individual food/air stocks. Historical expenses remain payment records; manual Ship Expenses charges do not refill inventory, so the interface directs users to avoid paying twice for the same refill. Tests cover partial refill, full stock, exhaustion, time correction, Undo, imports and insufficient funds.


## Additive people fields — 2026-10-05

Ship setup/settings now asks for separate middle-service and high-service counts and adds them for total people. Four middle plus two high is six people, Cr10,000 monthly person costs and two default luggage tons. This replaces the confusing total-plus-subset form; saved counts are read without adding the high group twice. Cabin counts and historical records are unchanged.


## Passenger labels and luggage correction — 2026-10-05

The form explicitly asks how many Middle passengers and how many High passengers. Crew remain included in these combined counts, as requested. Automatic luggage is exactly High count × 1 ton; the previous ambiguous saved per-person multiplier no longer controls combined-count campaigns. A separate opt-in total-tonnage override is editable, including zero. The summary shows the multiplication or marks an override. This restores the user's specified two-High-passenger reservation to two cargo tons. Historical payments remain unchanged.

RAW comparison: Core Update 2022 p. 154 charges Cr1,000 per ordinary stateroom plus Cr1,000 for each person outside low berths, with Cr100 per occupied low berth. High Guard Update 2022 p. 51 gives high staterooms a Cr3,000 life-support rate. Core pp. 158 and 238 provide 1 ton luggage for High and 100 kg for Middle. The campaign instead charges high cabins Cr1,000, High people Cr3,000, empty Low cabins Cr100, and no automatic Middle luggage. A high-passage ticket is not the same thing as the High Guard high stateroom option. Tracked supply days and the 28-day top-up model are campaign bookkeeping.

### Daily controls and whole-day supplies - 2026-10-05

Added -1/+1 day controls next to Campaign time. Forward time consumes accumulated whole days; backward corrections restore neither supplies nor transactions. History and Undo use the existing atomic state transition. Refill rounds a partially consumed day up and resets its counter without advancing campaign time. These are user-requested campaign accounting conventions, not new rulebook claims.

### Jump fuel tracking - 2026-10-05

Verified against Core Rulebook Update 2022: p. 157 consumes 10% of hull tonnage per actual parsec, with jumps shorter than one parsec counted as Jump-1; p. 154 gives refined Cr500/ton and unrefined Cr100/ton. Page 180 separates jump tankage from power-plant fuel. User scope excludes power-plant tracking. Whole-ton rounding and free water collection retain existing campaign conventions. Added bank/tank purchase audits, insufficient-fuel and overfill rejection, committed-jump consumption, optional legacy configuration and undo coverage.

### Zero-fuel expense selection - 2026-10-05

Selected fuel with exactly zero tons is omitted from expense previews and payment batches. Other selected expenses remain payable; fuel alone shows Nothing to pay. No fuel ledger entry or tank change is created. Positive-quantity free water collection still creates a zero-Credit fuel record. Invalid and over-capacity quantities remain rejected.

Refuel opens a fuel-only form and confirmation. Accounts supports manual deposits with a positive rounded Credit amount, required description, preview, ledger entry and undo. Browser checks cover deposit cancellation, persistence and undo, and isolated fuel purchase.

Unavailable fuel displays an accessible alert beside the source selector with valid alternatives and supplier-confirmation instructions. Availability checks share the same function as fuel pricing. Expense preview blockers use a prominent warning.

The summary labels total occupancy as Hold space used and separately lists owned trade goods, accepted freight/mail and passenger luggage. Delivered contracts do not occupy the hold. The goods table and its empty state explicitly distinguish owned goods from other hold occupancy.

Campaign fuel override: unconfirmed world fuel and insufficient tank fuel warn but do not block route planning or jump commitment. Jump range still applies. Commit consumes available tank fuel down to zero and records required fuel, consumed fuel and shortfall in the jump audit; undo restores the original tank.

Empty-space stops: select an empty hex with Build route (hex grid visible); confirm no world at the selected coordinates using Traveller Map. Saved empty stops have no market or starport services. Fuel bladders accept capacity directly in whole tons; legacy full-drive-range jump counts retain their equivalent tonnage using the saved hull and jump rating. Actual consumption still uses each leg distance. Campaign correction agreed 2026-10-06: only fuel above the base tank capacity uses cargo space. Empty bladders use zero cargo space; hardware is handled by ship specifications. The single-stock model fills base tanks first and consumes bladder fuel first. No installation charge is invented.


## Dedicated Mail controls (2026-10-08)

Scope: a compact Mail card and independent Check for mail on the existing Contracts → Freight & mail screen. Freight traffic and mail-band DMs are derived automatically; optional manual availability/container totals are separate; Settings remain the source for armed/rank/SOC. New endpoint audits preserve population, port, TL and zone components. Existing records remain readable without reconstructing missing components or live offers. Rules, rates and lifecycle semantics remain unchanged.

Validation on the feature tree, based on `edfd7ed221731f25d15741bf6df73ab4bb8f6f40`:
- `verification/mail.test.mjs`: 16 native tests passed. Covers every traffic-band edge, 11/12 availability threshold, origin TL boundary, armed/rank/SOC, independent manual/automatic rolls and invalid inputs, zero/long-distance mail, unchanged freight table limits, legacy schema-1 round trips, complete capacity reservations, origin/destination validation, single payout, release, Undo and profit/tax exclusions.
- `verification/mail-ui.test.mjs`: 21/21 passed. Application-function integration checks use the actual app source, real rules/state and mocked DOM/storage boundaries. Coverage includes standalone/combined checks, result and capacity states, read-only controls, manual-input audits, referee edits, explicit acceptance/delivery, session reset/reload, Cancel, replacement dialogs, stale previews, lock loss, duplicate submits and search/edit Undo. These are native control-flow checks, not browser verification.
- Existing map-overview, map-territory and map-viewport suites: 21/21 passed. Repository tool-visit test: passed. Rules source/data script: 198 assertions passed. Application/rules syntax and `git diff --check`: passed.
- Final native aggregate: 142/144 passed, including all 37 new mail checks. Two existing routing assertions in `verification/app.test.mjs` (lines 39 and 89) also fail at unchanged baseline `edfd7ed`; the mail change does not touch route code. They remain open.
- Browser/visual QA is **not completed**: the cloud Chromium process fails before loading the app with `socket() failed: Operation not permitted`. This blocks real layout, keyboard, focus, mobile and browser-storage verification here; the simulated DOM does not substitute for those checks. No deployment or live-site verification is claimed.


### Mail browser CI follow-up (2026-10-08)

The owner approved adding a GitHub Actions browser check to draft PR #4. `.github/workflows/mail-browser.yml` runs only on affected pull requests with read-only repository permissions, no secrets and no deployment steps. Official actions are pinned by commit; Playwright is pinned to 1.58.2. The runner checks out the exact PR head, runs the focused native/source-data checks, serves the app on loopback and runs `verification/mail-browser.test.mjs` in actual Chromium. Synthetic campaign fixtures and intercepted map responses isolate tests from user data and live API availability.

Screenshots, Playwright traces, a JSON case summary, logs and the tested revision are uploaded even after a test failure. Workflow execution and results must be verified for the exact head before claiming browser coverage. This addition does not turn the earlier local browser block into a pass and does not suppress or modify the pre-existing aggregate routing failures.


The first real Chromium run [37859944437](https://github.com/OwlsNestNH/Traveller-Tools/actions/runs/37859944437) passed all six Mail scenarios on head `c0a9ae6d149ef9d5cdd62e953ee285aceb7cafab`, with 37 focused native and 198 source/data checks also passing. Subsequent screenshot inspection caught narrow audit-label columns at 390px despite the existing no-overflow assertion. The Mail card now gives mobile labels and values bounded equal-width columns, and the browser suite explicitly checks readable label widths. Verify the updated head’s workflow before treating that visual correction as passed.


## Visible Mail rolls and explicit Audit (2026-10-08)

Follow-up scope: the saved availability dice/total + combined mail DM = final result against 12+ is visible without expanding details; the container roll is shown when recorded. Saved mail contract rows retain the same summary after reload. An explicit read-only Audit button exposes every recorded modifier, zero components, both endpoint inputs, distance/search Effect, freight-band mapping and rule sources. New mail checks snapshot search/world inputs; existing missing values remain labeled not recorded. No rule, price, acceptance or delivery behavior changes.

Focused native and real Chromium coverage is extended to verify visible collapsed summaries, automatic/manual/negative rolls, accepted historical rows, old/missing audits, the Audit button, saved-input stability and mobile audit readability. Browser evidence must be associated with this follow-up’s exact PR head; PR #4’s earlier passing run does not verify these new controls. The existing two aggregate routing failures remain separate and unchanged.

Local verification before publishing the follow-up: 46/46 focused Mail tests passed (17 rules/lifecycle plus 29 actual-app simulated-DOM tests), 151/153 aggregate native tests passed with only the two established routing failures, 198 rules checks passed, and changed JavaScript syntax / whitespace checks passed. The six real-browser scenarios are extended, but must run against the new PR head before browser success is claimed.


### Follow-up action row and collapsible shipment details (2026-10-09)

The visible-roll/Audit head `7407f9015609a64b6c6ee72be09bbd053c5759ad` passed all six real Chromium scenarios in [run 37862985427](https://github.com/OwlsNestNH/Traveller-Tools/actions/runs/37862985427). The owner then requested Check for mail beside Manual contract, matching light-blue button styles, and a collapsible accepted-Mail section. The supplied screenshot was inspected before these targeted layout changes.

The action row now contains one Check for mail button immediately after Manual contract. Accepted/delivered shipment details use a native expandable section; the outcome, route, recorded roll and Audit remain available while collapsed. Its open/closed preference is session-only and makes no campaign changes. Desktop/mobile placement, matching colors, collapse/reopen, tab-render retention and unchanged financial state are checked in the updated tests. The newest head must pass the workflow before these extra layout changes are treated as browser-verified.

Before the updated layout push: 47/47 focused Mail tests passed, 152/154 aggregate native tests passed (the two unchanged baseline routing failures), and 198 source/data assertions passed. The browser suite now has seven scenarios, including the new toolbar/disclosure flow; its result must be checked on the updated head.


### Political territory default (2026-10-09)

The seven-scenario Mail layout workflow [37864016591](https://github.com/OwlsNestNH/Traveller-Tools/actions/runs/37864016591) passed on `655fd2dd32dd0bc265aa24d96c05fc2922ebdea6`; the accepted/collapsed desktop and 390px screenshots were inspected. The owner then requested political territory on by default. New/unset browser preferences now default on, while an explicit off choice is saved separately from campaign JSON and survives redraws, reloads and campaign imports. Storage failure does not prevent using the toggle. Map geometry, route calculations and campaign data remain unchanged.

Local checks for this update: 71/71 focused Mail/map tests passed, 155/157 aggregate native tests passed with the same two baseline routing failures, 198 source/data checks passed, and changed JavaScript syntax/whitespace checks passed. CI now runs an eighth real-browser scenario covering the new default, off/on persistence and actual JSON import, plus the existing full map-overview browser regression. Those browser results must be verified against the updated PR head.

Run 37865638946 passed all eight Mail/map scenarios, including default-on and persistence/import checks. The additional map-overview regression stopped while its SVG was replaced during element screenshot capture. Capture now uses the page rather than a retained SVG handle; map assertions are unchanged. The full workflow is rerun on the correction’s exact head.


## Foundation reliability cleanup (2026-10-09)

Baseline `4ec6d71f91cd7428f85e7d760e85c82bb90dbecd` reproduced 155/157 native checks. Both failures were stale routing assertions from before commit `11b9e1926ef292f72ba5e2516880edb035906f35`, which deliberately replaced fuel blocking with the approved campaign warning. Existing fuel tests, UI warnings and the recorded campaign decision agree. The algorithm, fuel prices, financial rules and user defaults are unchanged. Updated assertions plus new cases cover unavailable supply at origin/intermediate/destination, empty mandatory stops, stable-ID ties, drive range, missing stops, the world cap and unchanged inputs.

Persistence regressions cover repeated takeover, cancellation while queued, latest-state handoff, stale previews, rejected locks, failing callbacks, no-lock browsers, rejected malformed imports without saved-byte changes, and populated/legacy schema-1 round trips with working Undo. The production changes are confined to these ownership/import boundaries and cache-busting their modules.

Local verification: 170/170 native tests and 198 source/data checks passed; JavaScript syntax, shared tool-visit tests and whitespace checks passed. Browser validation uses GitHub Actions because local Chromium is blocked in this environment. `.github/workflows/mail-browser.yml` now independently gates the entire native/rules suite and seven deterministic Chromium scripts (general app, modal lifecycle, click routing, fuel, empty space, Mail and map overview), without suppressing failures. Exact-head results and artifacts must be checked on the pull request; this local record is not a claim that browser checks have run or that the app has been deployed. Other browser scripts and live API availability remain outside this bounded gate.

## Pre-jump Mail cancellation (2026-10-09)

Based on published main `3256eaf21ca0751675855a944b250cbc769299a0`. This is an approved campaign convenience: cancel one accepted Mail consignment before its first committed jump, release its full reservation, and permit a new check without income or penalty. Core availability, freight, payments, visible-roll/Audit behavior and map defaults are unchanged. Cancellation retains the contract and audit and uses the established Undo/revision/writer boundaries.

Native coverage checks first-departure persistence, zero-hour and return trips, time/route corrections, new/manual Mail, whole-hold release/restoration, fresh acceptance, delivered/duplicate rejection, conservative legacy reconstruction, contradictory/incomplete/import-seam history, invalid lifecycle imports, and read-only/stale saves. Actual-app simulated-DOM coverage additionally checks modal dismiss/replacement/repeated submits and saved rows/cards. These are not browser evidence.

Before posting the draft PR, all 195 native checks, 198 source/data checks, the shared tool-visit suite, JavaScript syntax and whitespace checks passed. Local Chromium remains blocked by the execution environment; the seven-suite read-only exact-head GitHub Actions gate must run and its screenshots be inspected before browser verification is claimed. No deployment is authorized by this feature's draft PR.


## Whole Mail panel dropdown (2026-10-09)

Based on published main `9a70f3be827c7d4f3eb715319cdf814d151258f9`. The owner requested that the entire Mail panel collapse to save page space; the supplied screenshot was inspected. This is a presentation-only change. The native disclosure starts closed and keeps a compact status/tons/payment summary visible, including capacity/origin acceptance blockers. User-selected open/closed state survives ordinary renders, tab changes and new checks for this visit. The existing inner shipment-details disclosure and all pre-jump cancellation guards are unchanged.

Native actual-app tests cover initially collapsed/unchecked, available and unavailable results, current override terms, acceptance/cancellation/delivery summaries, stale inactive results, independent inner/outer toggles, ignored detached events, read-only audits, session-only state and unchanged saved campaign/dice. Existing snapshot, modal, financial and lifecycle tests remain in the full regression gate. Before draft posting, all 198 native tests, 198 rules-data checks, shared tool-visit checks, JavaScript syntax and whitespace checks passed. These simulated-DOM tests are not visual/browser evidence. The seven independent exact-head Chromium suites must pass in GitHub Actions, and the new desktop/mobile collapsed/expanded screenshots must be inspected before browser verification is claimed. The draft PR does not deploy the app.

## Mail history cleanup and compact ledger (2026-10-09)

Based on published main `e49016e` (whole Mail panel collapse). Approved scope: remove cancelled Mail rows from the main contract list while retaining History/Audit/Undo, replace the visible result when Mail is checked again and mark prior checks superseded without rewriting their rolls, and reduce Bank-ledger row height with Details beside the Entry label. Existing accepted/delivered contracts, freight, payments, map defaults and whole-panel disclosure behavior are preserved.

Native checks cover immutable supersession links, latest-reference Undo branches, legacy/current imports, malformed references, stale session offers, cancelled-record archive fallback, capacity restoration and unchanged accounting. Real Chromium coverage adds repeated checks, saved read-only results, main-list row absence, archive audits, two-tab updates, and compact ledger geometry, keyboard actions and desktop/mobile screenshots. Exact-head CI and screenshot inspection are required before reporting browser verification; local Chromium remains blocked by the known environment socket restriction. The previously observed map SVG screenshot race is not claimed fixed by this UI change.

Before the draft PR: 225/225 native checks, 198 source/data checks, the shared tool-visit suite, JavaScript syntax and whitespace checks pass locally. Review caught and fixed hidden-tab and same-reference import offer reuse: all external/acquire/replacement updates invalidate session drafts before reconstructing read-only results, while this tab's own commits preserve ordinary freight drafts. Ledger Details is first, then the Entry text. Browser results remain pending the exact-head workflow.


## Pre-GUI metadata and map preparation (2026-10-09)

Based on PR #9 merge `ee77f6d7a95928bb02da59cf76faf73ebbc35b56`. This changes presentation-helper metadata, stale explanatory rounding copy and shared map geometry only. Financial engines, campaign schema/storage, saved action labels, modal/Undo lifecycle, browser preferences and current map size/extent remain unchanged. `GUI_PARITY.md` records future control homes; it is not evidence that the future GUI has been implemented.

Before draft posting: 234 native tests and 198 source/data checks pass. Added native cases cover renamed unit labels/input names and modal titles, explicit optional-rule flags, Cr1/Cr100/refunds/zero/blank/disabled entries, fractional claim exemption, unchanged Cr101 × 75% = Cr76 and 1% × Cr1,001 = Cr11 examples, exact visible-load bounds and 18 pre-preparation SVG projection/clipping snapshots. The seven existing exact-head Chromium suites remain the browser gate. Their new assertions cover a real renamed-label/review-title deposit cancel/commit/Undo, insurance audit wording, all map levels and unchanged desktop/mobile map geometry. Local Chromium cannot launch due to the execution environment's socket restriction; remote browser results and screenshots must be checked before claiming browser verification. This draft does not authorize merge or deployment.


## Passenger contracts and legacy baggage compatibility (2026-10-09)

Based on released .26 merge `946c131f9907d9090dd59510ef24560078956cf0`. Core Rulebook Update 2022 printed pp. 158, 238–239 were independently inspected, including the passenger fare and traffic tables; p.154 supplies the occupied Low-berth rate. Checked-in passenger data retains a separate `passengers-1` data revision. Passenger traffic uses its own table and population/zone modifiers, not freight's; no TL modifier applies.

App conventions: generated bookings are restricted to one reachable jump; payment occurs once on explicit destination completion. Preserve existing High sharing/Cr7,000 example, Middle baggage override, standard cabin/person costs and whole-ship luggage overrides. New Low bookings use physical berth occupancy and Cr100/month; existing baseline frozen billing remains unchanged. No freight penalties, speculative tax/profit changes, automated mortality or lottery fees are added.

The compatibility fix preserves legacy explicit zero/custom luggage totals lacking `luggageMode` when saving unrelated Settings; modern automatic behavior remains unchanged. This is covered by actual-source Settings tests and the new browser script.

Final pre-PR local verification: all 491 native tests and 227 source/data assertions passed, together with shared tool integration, syntax and whitespace checks. Independent arithmetic/state/lifecycle review found no remaining blocker; its delivery luggage-override clarity request is fixed and tested. Additional browser scenarios are implemented but have not yet run. The complete exact-head browser workflow, including `passengers-browser`, and screenshot inspection remain release requirements. This entry is not a claim of publication, deployment or completed browser verification.

Exact-head first CI pass (`7d4dd265`): native/rules checks, the passenger browser suite, 24 other browser suites and all six five-trip campaign stress jobs passed. Cargo Hold caught a presentation regression: a zero Basic-accommodation row altered the legacy no-booking breakdown. That empty row is now omitted; nonzero passenger space remains displayed and counted once. Screenshot review also caught long unbroken destination names crossing offer-card boundaries; they now wrap within each card, with a browser geometry assertion. The updated local gate passes 492 native tests and 227 rules assertions. Final-head full browser results are still required after these presentation fixes.

## Approved code-audit repairs (UI 2026.10.09.28)

This update addresses the nine remaining findings from the .26 source audit and preserves the passenger/luggage compatibility work introduced in .27. It does not recalculate saved transaction audits or rewrite campaign data on load.

- Optional insurance premiums and related supplied numeric fields are checked before import replacement. Saved quantity-roll DMs, dice, multipliers and tons must have their recorded numeric types. Missing legacy optional policy fields remain supported. Monetary and quantity-audit renderers encode values independently of validation.
- Offer repricing uses the submitted illegal flag on the first save. Sale local-ban legality consistently controls the price-cap exemption, normal-value benchmark, buyer eligibility and audit while retaining an explicit manual price and the original dice.
- Historical fractional cargo can sell its exact remaining amount. Other newly entered quantities keep the whole-ton roundup rule. Full and partial sales, reload and Undo are covered for 0.5- and 1.5-ton lots.
- Build route reserves each selection before map lookup, preserving click order across reversed responses and already-known worlds. Auto plot retains the newest destination. Failed selections can be retried or removed; pending lookups block saving, and cancel/import/revision/ownership changes invalidate stale responses. Keyboard Enter and Space use the same visible asynchronous-error path as mouse activation.
- Traveller Map U/Unabsorbed and F/Forbidden normalize to Amber and Red, matching published symbols and the freight, mail-derived traffic and insurance calculations. Explicit saved referee overrides and historical transaction audits are preserved. Sources: [Second Survey travel zones](https://travellermap.com/doc/secondsurvey#travel-zone) and [Traveller Map World.cs](https://github.com/inexorabletash/travellermap/blob/main/server/World.cs#L257-L258), checked 9 October 2026.
- Cargo corrections after policy arrival proportionally reduce remaining policy tracking; full removal closes the ended policy. Original terms, premiums and claims are unchanged, no insurance payout is invented, and Undo restores the cargo and policy state while retaining the existing permanent closure of the previous jump mulligan. Active or amendment-required policies still require explicit close/amend before direct corrections.
- New freight delivery ledger entries retain the actual late-penalty die. Older entries use a matching delivered-contract fallback, otherwise show “Not recorded” for a late payment and “Not required” for an on-time payment. All six die faces and the exact-deadline boundary are covered. A zero-credit freight settlement remains visible in Accounts so its 100% penalty can be audited.
- The shared dialog is named by its visible heading with `aria-labelledby="modal-title"`.

Local integration gate: **552 native tests and 227 rules-data/expected-result checks passed**, plus the shared tool-visit test. A separate read-only review of the audit repair implementations independently passed 134 focused tests before passenger integration. Added browser suites `route-selection-browser` and `trade-audit-browser` are included in the 28-suite Chromium matrix; the existing insurance browser suite also tests invalid numeric imports, ended-policy corrections, late-freight detail dialogs and accessible names.

Final exact-head Chromium, stress and post-integration independent review are release gates and must be checked on the PR before merging. Local Chromium could not launch in the cloud sandbox, so authored/syntax-checked browser tests are not counted as browser passes here. Regression inputs are disposable synthetic data, plain invalid types and inert punctuation. No browser exploit, runtime security proof or full screen-reader/assistive-technology pass is claimed.

First exact-head CI (`b2f8590051974f024bd6dcc7961671fe2c3efb5a`) passed the native/rules job, 25 of 28 Chromium suites and all six five-trip campaign stress jobs. The new insurance check caught a zero-credit freight settlement hidden by the ledger filter; that row now retains its Details control, with an explicit negative control for unrelated zero charges. Its Undo assertion now respects the existing append-only jump-mulligan closure. The route trace passed ten checks before a background map repaint replaced the focused SVG; setup now waits for the finite startup fixtures and keyboard events target the current hex. All behavioral assertions remain. The world-screen trace showed the measured map below the live viewport while the full-page image and DOM coordinates fit; the harness now brings it into view before measuring and records raw vertical bounds on success or failure, without changing any tolerance. The failing getBBox result was not recorded, so the offscreen/stale-geometry explanation remains a hypothesis pending the rerun. Updated exact-head browser results are required before merge.

## Global planet-name search (2026-10-10; UI 2026.10.10.29)

This is a browse-only navigation extension; no trade, travel, payment or campaign rules change. The base includes the merged test-only world-label lifecycle repair at `9218b510ceea99f77cf25bd3e5c24de6d02ce7fb`.

API source verification: [Traveller Map API](https://travellermap.com/doc/api), [SearchHandler](https://github.com/inexorabletash/travellermap/blob/main/server/api/SearchHandler.cs) and [SearchEngine](https://github.com/inexorabletash/travellermap/blob/main/server/search/SearchEngine.cs). Search uses `types=worlds`, `q`, and explicit `milieu=M1105`; results have sector and hex coordinates, so subsector names are joined from metadata requested by sector coordinates. The server cap is 160 with no pagination; returned count is not a total-match count.

Live read-only calls on 2026-10-10 verified Regina → Regina / Spinward Marches / 1910, plus prefix matches Reginald and Reginante. `exact:Terra` returned three distinct locations: Maria / Iphigenaia / 1221, Terra / Outer Reaches / 2627, and Sol / Solomani Rim / 1827. These are live API checks, separate from deterministic fixtures.

Native `global-search.test.mjs` covers coordinate identity, duplicate names, four-digit hexes/subsector boundaries, M1105/world-only URLs, authoritative names, four-request metadata concurrency and caching, failed/unnamed metadata, search caps, malformed/empty responses, aborts, debounce/explicit search, late success/failure, duplicate clicks, edits during exact/nearby loads, close/reopen invalidation, mixed global/legacy control ownership, stale legacy errors and retries. Independent source review caught and corrected overview-scale browsing so the selected planet is highlighted, plus shared-modal races so the newest selection wins across all three Find World actions. Legacy browsing now waits for nearby loading before changing the view.

`global-search-browser.test.mjs` is included in the read-only exact-head Chromium matrix. It checks keyboard input/result selection, duplicate names, state-byte invariants with a nonempty campaign, query/selection races, dismiss/reopen paths, failures and retries, Current system, preserved existing selectors, and 1440/390/320px long-name screenshots. Exact-head browser and full regression results must be checked before release; a local Chromium launch is unavailable in the current executor.

The first exact-head Chromium run on `24d165e` passed 43 global-search/state checks before finding that Escape in Chromium’s native search input cleared the query instead of closing the dialog. The search input now explicitly delegates Escape to the existing modal dismissal path. The original browser assertion is retained, with an added native key-handler regression. Remaining browser scenarios and the complete replacement-head gate must pass before release.


## Approved campaign controls (2026-10-10; UI 2026.10.10.30)

- Saved insurance OFF hides new purchase and held-cargo coverage controls and rejects both new-coverage model entry points before mutation. It does not re-enable itself. Existing policies, claims, amendments, closed-policy History and Undo remain available. Uninsured purchase previews omit the inapplicable premium row.
- Bladder capacity is entered in tons, independently of drive rating; old jump-count saves are read without changing their retained Undo patches. Two legacy extra jumps on a 200 t Jump-2 hull remain 80 t; new input 2 is 2 t. New capacity, actual fuel occupancy, loaded cargo and shrinking/removing equipment have specific validation. Empty equipment consumes no cargo. Compact Overview labels distinguish Aboard, base Tank and Bladder capacities while preserving aligned bars.
- Contact penalties follow the approved Home Rule / campaign interpretation: one grouped 28-day period per planet, anchored by its first committed search's start. All prior supplier/buyer attempts count across methods and counterparties; the complete group resets at the period end. Preview/cancel creates no attempt. Core's wording remains “same month”; it is not asserted to explicitly specify this 28-day grouping. Historical results are not recalculated, and the independent rejection cooldown remains 720 hours.
- Cargo Hold uses the same Overview MFD button class as the other services, including selected/focus/disabled presentation. No broader GUI or information-marker framework is introduced.

Local evidence: all native tests, rule-data checks, shared tool integration and module syntax were run. Exact counts and final tested revision belong to the release record. Browser regressions cover insurance OFF and preserved policy lifecycle, bladder migration/settings/Undo and compact readout at 320/390/1100/1440 px, contact period boundaries/import/Undo, and Cargo Hold button parity. Local Chromium execution is unavailable because the cloud shell blocks required local sockets; the exact-head GitHub Actions browser matrix is required before publication and is not represented here as passed.

Integrated on merged global-search main `a953ae5d40a1b6a7d6444c9ff20f6b687c56c945`, preserving the latest-intent and Escape-dismissal fixes. Both global-search and contact-search modules participate in the .30 cache-token check.

## Stage 1 display and form-value extraction (2026-10-10; UI 2026.10.10.31)

This behavior-preserving cleanup moves shared text escaping, explicit Credit
display variants, and metadata-driven amount normalization into `display.mjs`
and `form-values.mjs`. Feature markup and the existing HTML/text sink contracts
remain unchanged. No pricing, campaign-write timing, trade-session ownership,
saved schema, passenger, map or search behavior is redesigned.

The release baseline is merged PR #31, commit
`0c1413ae03e4bed79d6bc6693063f2a03820f91c`, tree
`2dd2d5feee94271f38bdf259a38da437bc4adddf`, after the global-search release.
It preserves the final controls correction that supplies full ship context to
legacy refuel forecasts and its native/browser regressions.
Fifteen focused characterization tests passed before extraction. The same
display/value assertions now use ordinary module imports; additional direct
tests cover blank/disabled inputs, repeat normalization, sequential partial
failure and retry, Settings annotation ownership, exact 0.5/1.5-ton remainders,
malformed text, nulls and Credit strings beyond safe floating-point precision.

Local verification passed **619 native tests across 50 suites**, **227 rules/data
checks**, shared tool integration, module syntax and whitespace checks. Release
checks include both new modules, their dependency cache tokens and the complete
static module graph under the GitHub Pages project subdirectory.

The existing `modal-lifecycle` Chromium suite now loads the new helper assets
through the running release URLs and checks inert HTML text, exact large Credit
strings, Cr1/Cr100 native input validity, disabled/empty fields, fractional
remainders and repeat normalization without changing campaign state. Existing
deposit commit/cancel/Undo, fractional full/partial sales with reload/Undo,
service, passenger, responsive and global-search browser gates remain required.
No local Chromium launch was attempted because required sockets are blocked in
this executor. Final exact-head Actions results and deployment verification are
still release gates; this entry does not claim they have passed.

## Expanded Overview map (2026-10-10; UI 2026.10.10.32)

Based on released Stage 1 merge `b656454c498e0061545ed505aa969aacc76c7947`.
The entire navigation unit can span the Overview, with a wider and taller
measured viewport. Zoom, world spacing, camera center/pan, browsing selection,
actual ship location and route are retained. Restore returns the normal panel
layout. Service draft cancellation remains explicit; receipts are restored
without repeating or reversing payment. This is view state, not a rules change.

Native source-executed tests cover repeated toggles, unchanged campaign/camera/
route draft, unpaid confirmation/cancellation, saving guards, receipt identity
and reload preference, restored panel destinations, and expanded map bounds.
`expanded-map-browser` is included in the exact-head read-only Chromium matrix
and verifies desktop/mobile geometry and interrupted navigation. Local browser
launch is unavailable because this executor blocks required sockets; browser
results and actual screenshot review remain release gates until CI completes.

Local verification passed **628 native tests across 51 suites**, **227 rules/data checks**, shared tool integration, every application module syntax check, and whitespace validation. Independent source review approved the implementation after the expanded view’s Ship services accessibility targets were corrected. Browser results remain pending the draft PR gate.

## Contextual rule references — UI 2026.10.10.33

Display-only change based on the expanded-map release candidate. The 29-entry
reference catalogue has an independent source/content review against the
examined Core Rulebook Update 2022 revision, selected Cluster Truck physical
LSS mechanics and the complete Book 7: Merchant Prince (First Edition, 2010)
source. This is a provenance/description check, not a new transcription or an
exhaustive recheck of every commodity/table cell.

Correct source distinctions retained:
- Core pp.241–243 supplies “same month” search wording; the grouped per-planet
  28-day committed-search clock is a campaign interpretation.
- Core pp.184–185 describes bladder hardware; the app's direct-ton capacity and
  unified fuel bookkeeping are its approved campaign model.
- Merchant Prince insurance spans pp.82–83. Tax discussion is p.86 and the
  table p.87. The printed Cr75,001–76,000 gap is covered by approved INT-009;
  no publisher-erratum claim is made.
- Cluster Truck (Mongoose Publishing, ©2026) p.14 supplies selected physical
  consumption and storage figures. Campaign support prices remain separate.
- Broker rounding is INT-001; local illegality's source mechanism is Core p.243.
  INT-003 concerns black-market stock. INT-024 retains the largest absolute
  commodity DM's sign, with its approved positive tie-break.

The implementation preserves dice, modifiers, amounts, resource consumption,
search periods, booking terms, schedules, campaign schema, storage and Undo.
No private source locations, scans, PDFs or copied source passages are shipped.
Markers add no event-specific information beyond the audit they accompany.
Future shared-viewer authorization remains outside this local UI pass.

Native reference/controller tests cover catalogue completeness and provenance,
read-only markup, replacement-opener focus, isolation from a transaction,
activation timing and repeated-click guarding. The normal aggregate native,
rules-data and repository integration checks apply. The new
`rule-references-browser.test.mjs` is included in the exact-head CI matrix and
covers 1440/1100/390/320px screenshots, all 29 references, native dialog focus,
keyboard/touch, dirty-input blur, read-only handoff, saved/legacy audits and
expanded-map coexistence. Actual browser and visual verification must pass on
the final release head before publication; the presence of this record alone
is not that result.

## Individual World Changes history — local implementation, 2026-10-10

Based on the source tree deployed by merge `29a36939d3c2d7fa34021302d26d0cbd25c8262d`
(UI .39). This is a campaign editing/audit feature, with no new published-rule
interpretation. World Changes is readable in existing read-only tabs. New
versioned audits permit guarded restoration of one field, including one UWP
digit, without rewriting later unrelated values or historical economics and
travel. Old incomplete entries retain their evidence and have no inferred
selective restore. Existing jump protection remains enforced; an attempted
protected History Undo now explains its refusal.

The focused native suite covers all eight UWP components, other editable world
fields, source/action/Undo linkage, legacy and unknown extra history, import
revision rebasing, stale previews, writer handoff, cancellation, duplicate
confirmation and classified/unclassified persistence faults. Independent review
identified an import-linkage gap; summary pairing and replayed Undo suffix
validation were added to reject swapped links and missing/mislabeled summaries.
The final native aggregate and exact-head CI results must be recorded against
the release candidate before publication.

The new `world-change-history-browser` CI job covers actual History filtering,
individual restoration, unchanged later world fields and transactions,
cancel/repeated clicks/reload/Undo, protected-jump refusal, read-only takeover,
legacy notices and 1440/390/320px evidence. Existing jump/fuel browser assertions
now exercise the warning rather than expecting only a disabled History button.
Local Chromium cannot launch in the current restricted executor (`socket()` is
not permitted); no local browser or visual pass is claimed. Browser CI and
independent screenshot review remain required.

Local .40 release-candidate checks: 901/901 native tests, 227/227 rules/data
checks, the shared tool-visit check, JavaScript syntax and whitespace checks
passed. Independent source review reported no remaining blocker after the
source/action linkage correction. Browser and visual gates remain pending;
this record does not claim deployment or live runtime verification.

## Dashboard .41 verification scope

Dashboard adds presentation and a saved reporting boundary, not a new Traveller rule or accounting transaction. The common recorded-operating-result helper retains the TXT report's existing formula and exclusions. Local verification covers exact cash reconciliation, opening/current boundaries, category totals beyond individual input width, visit attribution, missing profit audits, Undo, writer ownership, failure/publication retry and unchanged economic/history fixtures. The source/data check remains 227 checks. Real Chromium evidence for the exact release candidate is produced by the `dashboard-browser` matrix job; local cloud Chromium launch was blocked by its socket environment, so source/native results alone do not claim browser verification. Merge and deployment remain gated on actual browser results and screenshot review.

## Jump save-completion .42 verification scope

This is a UI save-boundary migration, not a rules change. The controller and
state calculation layer retain their existing synchronous behavior, prepared
roll persistence/reuse, jump audit and one-mulligan policy. Native and actual
Chromium cases cover delayed preparation and commit, exact fuel/LSS/cargo/mail/
insurance state, revision and editor loss, repeat activation, typed elapsed
hours, known unsaved versus saved/unknown failures, partial display failure and
reload. The existing full native/rules and campaign browser gates still apply.
Actual exact-head browser results and independent screenshot review are required
before release; this scope record alone is not a verification result.

## Undo save-completion .43 verification scope

This caller migration changes no Traveller rules, state inverse, audit retention,
world-field correction linkage, fixed Dashboard starting point or one-mulligan
policy. Its tests must cover immediate and delayed generic Undo/Undo Jump, exact
restored campaign values, known-unsaved retry, saved/unknown failures, repeated
activation, same-revision foreign publication, editor loss, pending display
failure, cleanup failure and reload. Generic Undo remains immediate, and campaign
replacement is excluded. Full native/rules/browser gates and independent source
and exact-head screenshot review are required; this scope is not a pass claim.


## Replacement save-completion .44 verification scope

Import/reset must preserve exact incoming economic/history/Undo data while
Store rebases revision and retains or establishes its existing Dashboard
baseline. The new native and actual-browser suites cover confirmation/cancel,
backup acknowledgement, synchronous and delayed completion, publication before
fulfillment, known-unsaved retry, saved/unknown failure and reload, duplicate or
detached submission, foreign same-revision publication, editor loss/reacquisition,
newer dialogs and out-of-order file reads. Provenance tests cover wrong/replayed/
retired tokens and normal/recovery Store paths. No Traveller rules change.
Full native/rules gates, exact-head browser CI and independent source and actual
screenshot review remain required; this scope is not a pass claim.


## Settings save-completion .45 verification scope

This is an inline/modal Settings save-boundary change, not a Traveller rules
change. Retain the original settings mutator, exact fuel/LSS correction and
complement behavior, mortgage/maintenance audits, rounding, bank/ledger/cargo/
contract/policy/route/time values, one revision and Undo record, fixed Dashboard
baseline and existing later-change mulligan closure. Native tests cover the
production modal/controller/Store boundary and preparation notification; actual
Chromium must prove inline form suspension/remount, disclosure retention,
pre-Revert usability after stale completion, controls and focus. The native DOM
double does not certify those inline browser behaviors.

Focused coverage includes synchronous/delayed save, publication before
settlement, repeated or detached handlers, known rejection and input correction,
foreign same-revision publication, lost/reacquired editor, dirty inline draft
plus legacy dialog, missing/wrong publication, contradictory provider errors,
render/focus/close/partial-pending-screen faults, reload and Undo. Full native,
rules, existing browser regressions and independent source/actual screenshot
review remain required. This scope entry is not a pass or deployment claim.


## Setup/location save-completion .46 verification scope

This caller migration changes no Traveller economic or travel rules. Compare
synchronous and delayed setup/location candidates, including normalized money,
rounding, existing life-support anchoring, opening Dashboard baseline, correction
audit, insurance route amendment and consumed-mulligan behavior. Setup creates
one opening bank ledger entry/revision/Undo record; Undo then fresh setup retains
the existing baseline replacement rule. Location does not advance time, travel,
consume fuel or pay contracts, and a same-world refresh remains zero-write.

Cover lookup/validation cancellation and retry, actual picker failure/retry,
pending provider success/failure, publication before fulfillment, duplicate and
detached actions, stale disk, foreign same-revision state, lost/reacquired editor,
wrong/missing provenance and contradictory result classifications. Partial-dialog,
cleanup and reporting faults must not navigate or allow replay. Post-save setup
nearby failure is ancillary, never another setup opportunity. Native tests use
production callbacks/controller/Store; real desktop/mobile Chromium must check
field retention, gestures, native locks, reload/Undo, visible warnings and layout.
Full native/rules/catalog gates, existing browser regressions and independent
source plus actual screenshot review are required. This scope is not a pass claim.


## Map publication completion .47 verification scope

No economic, travel, campaign schema or persistence behavior changes. Native
truth-table tests execute the actual map-paint boundary for pending/deferred,
settled, invalidated and absent Undo/replacement owners. Exact-head Chromium
must preserve the immediately-prewrite DOM, SVG identity, loading status and
campaign-specific map semantics through actual cache and ResizeObserver/rAF
callbacks in the four reproduced Undo Jump/import cases, then show coherent
settlement, one write and durable reload. Keep the remaining Settings/no-map
controls and all existing completion/failure/ownership suites.

Baseline diagnostic evidence came from PR49 head
`b30ec23579d1befcf0aa22642181d6c6b41e2151`: 14 valid probes, four candidate-DOM
exposures, zero probe errors, 34 independently inspected screenshots. A green
diagnostic result established valid probes, not product safety. Original Cargo
pointer-input race evidence and its unchanged-head rerun outcome remain part of
the release record. This scope entry is not a candidate pass/deployment claim.


## Time/day completion .48 verification scope

This caller-only change preserves both existing time mutation bodies and all
controller, persistence, state, calendar, life-support and economic logic.
Native cases compare synchronous and delayed candidates through the actual
app/controller/Store, including exact rational stock depletion, backward/date-only
changes, boundary validation, inverse Undo and jump-mulligan permanence.

Cover separate write/publication/settlement, known failure/retry, saved and
unknown outcomes, callback and token faults, repeated/pre-yield clicks, stale
campaign/editor/modal ownership, frozen correction fields and terminal reload
protection after cleanup/reporting faults. Desktop/mobile Chromium must verify
actual native locks, retained presentation, correction forms, reload, Undo,
visible errors and layout. Screenshots preserve caret styles and strict prewrite
DOM assertions. Full native/rules/catalog checks, all existing browser jobs and
independent source plus actual screenshot review remain release requirements.
This scope entry does not claim candidate browser success or deployment.


## Sale-commit completion .49 verification scope

A native diagnostic on the released .48 source reproduced the discarded save
completion: while one provider result was pending with zero durable writes,
Confirm sale had already closed and selected cargo was empty. This concerns the
delayed-provider contract; production local Store saves remain synchronous.

Compare synchronous and delayed sales through the production app/controller/
Store, preserving exact bank/ledger, partial and full lot basis/goods values,
policy reductions, fees, taxes, profit adjustments, History and Undo. Cover
fractional and multiple lots, manual pricing/tax, criminal buyers, local-ban
repricing, retained rounding and large exact Credit values. Quote and tax-dice
call counts must preserve existing edit/cancel/reopen/retry eligibility.

Test separate write/publication/settlement, retained review/selection, normal
render versus genuinely newer selection, duplicate/pre-yield/detached actions,
known failure/retry, committed/unknown and contradictory outcomes, wrong/missing
provenance, foreign same-revision state, editor loss/reacquisition and newer modal
intent. UI/control/report/close faults must not turn a saved sale into another
retry opportunity. Successful fresh, corrected and retried saves leave their
owned error state clear. Existing Mail/time and all other regression gates stay
unchanged. Desktop/mobile Chromium must use actual version-tagged Store/native
locks and provide bounded, independently inspected screenshots. Full exact-head
CI and subsequent release checks remain required; this entry is scope, not a
candidate browser pass or deployment claim.


## Expense-panel completion .50 verification scope

Read-only probes on .49 reproduced accepted receipts after editor loss/regain or
same-revision foreign replacement, a fresh die on known-unwritten rate retry,
and an injected initial control fault leaving a zero-write busy panel. Actual
app/controller/Store diagnostics also exercise the separated write/publication/
settlement boundary and pre-completion display reconciliation. These are delayed
provider and injected-fault checks; production local Store remains synchronous.

Compare all four dedicated payment kinds and saved berthing rates against exact
native outcomes, including fixed-cost rounding exemptions, salary rounding,
zero-rate berthing, huge Credits/installment counts, recorded location/date,
receipt recovery, History and Undo. Retain actual economic mutation functions.
Test prepared rate retry then payment, detached old rate actions, queued clicks,
entry/control/report/render/navigation faults, one-use provenance, missing/wrong
publication, unknown/contradictory outcomes, foreign same/new/disk-only state,
editing loss/regain and newer reentrant UI intent.

Real Chromium must use the version-tagged Store/native Web Locks and real cache/
ResizeObserver-to-animation-frame map callbacks. Assert callback execution and
strict retained map DOM/SVG/status during an owned held publication, then correct
settlement/authoritative repaint. Inspect desktop/mobile overview plus visible
warning/footer, receipt, success and large-money detail screenshots; use safe
caret capture and bounded artifacts. Existing native/rules/catalog and all browser
regressions remain mandatory. This entry records scope, not a browser or live
deployment pass.


## Shared-modal entry containment .51 verification scope

Independent actual-callback probes on the released .50 tree reproduced one-shot
initial control-setter faults leaving Deposit, Campaign time, Reset, legacy
Settings, setup and location busy with zero writes/notifications and unchanged
saved bytes. Setup/location performed no new picker or nearby calls; Deposit and
Reset also rejected Close. These are injected DOM faults, not reports of ordinary
storage failures.

Cover partial initial synchronization through submit/Cancel/Close disabled
setters and Jump hours.readOnly, zero callback/provider/lookup work, retained
review/inputs/rounding and explicit retry/dismissal after the transient fault.
Exercise current completed modal callers plus generic/read-only guards,
reentrant submit, foreign/editor invalidation and native-close/newer-dialog
replacement. Successful native/delayed retry must record exactly once with the
same intended inputs/dice and normal Undo. Preserve existing Sale entry and all
caller-specific committed/unknown terminal assertions.

Ordinary normalization/FormData recovery and persistent cleanup faults are
characterizations of existing behavior, not broader repair claims. Actual
Chromium must use version-tagged production runtime/native locks and bounded
synthetic fixtures, with desktop/mobile readable error, retry/dismiss and success
frames. Full native/rules/catalog, all existing browser jobs and independent
source plus actual pixel review remain required. This entry records scope only;
it does not claim candidate browser success or deployment.


## Purchase confirmation completion .52 verification scope

Read-only native probes against the released .51 tree reproduced synthetic delayed-
provider gaps: a pending purchase could be dismissed before its later bank debit,
an unknown rejection re-enabled COMMIT PURCHASE without a reload guard, and an
owned publication refreshed the bank before settlement. These are injected
provider cases, not reports of ordinary live synchronous failure.

Compare native immediate and delayed purchase outcomes using the existing atomic
`S.buy`, both uninsured and optionally insured. Preserve supplier offer/complication
and manual-price audits, fee/no-fee, Cr1/Cr100 rounding, huge Credit strings, partial/
full offer depletion, separate lots, goods value versus cost basis, premium/ledger
entries, exact reload and real Undo. Preview/cancel and entry validation cannot
save or reroll; a deliberate known-unwritten retry retains the accepted terms.
The reproduced Cr1,050 review versus Cr2,100 in-memory changed offer must reject
with unchanged bank and no provider entry, including same-revision changes.

Test duplicate/Enter/detached/queued actions, pending publication/render/map
ownership, foreign/editor/modal/world/offer changes, disk-only same-revision and
unreadable durable baselines, missing/wrong/consumed provenance, contradictory
outcomes, and control/cleanup/close/render/reporting faults. Unknown or saved
outcomes must block repeat accounting before any fallible warning callback.
Control-restoration, error-report and final-sync callback reentry after an
unwritten failure must remain nonwriting; retry requires a later deliberate action.

Actual Chromium must use version-tagged production runtime, native Web Locks and
bounded synthetic fixtures. Review desktop/mobile target-framed warning/control,
rounding and saved-accounting evidence with safe caret capture, source/commit
provenance and image geometry/hash checks. Existing Sale, Expense, shared-entry,
insurance and other full regressions remain required. This records scope rather
than a final browser/deployment result; coverage axes must be reported accurately.


### Purchase .52 completed evidence

Final native aggregate passed 2,001 tests plus 227 rules checks and catalog/syntax
checks. Exact-head Trade and campaign workflows passed all 55 and 6 jobs. The
focused Purchase run passed 59 cases with 109 images; independent review audited
all frame/target records and inspected 41 originals, including all 28 mobile.
The initial 56/59 result and its original images remain retained. Only the browser
observer bootstrap and observable pre-submit map-loading boundary were corrected;
no strict pending semantic/node/mutation/economic assertion or runtime was changed.
Exact merge/tree, Pages, 90 permitted live URL variants and duplicate CI passed.
Ten existing proxy-denied variants remain unverified, not a full 100-URL pass.

## Held-cargo insurance completion .53 verification scope

Actual-function probes on the released .52 tree reproduced delayed-save gaps for
held coverage, claims, amendment and closure: pending controls/publication and
unknown-outcome repeat-save safety. These are synthetic provider/fault cases,
not a report of ordinary live synchronous storage failure.

Compare native immediate and delayed outcomes with unchanged `S.insureLot`,
`S.claim` and amendment bodies. Include table/manual/zero premium, Cr1/Cr100
rounding, huge Credit strings, partial/fractional/full losses, payout and basis
remainders, route amendment, negative premium refunds and zero-adjustment closure,
optional imported amendment history, original policy audit, exact reload and Undo.
Accepted term/context drift must reject without new consent or changed accounting.

Cover duplicate/queued/detached actions, separate write/publication/settlement,
known-unwritten deliberate retry, stale/unreadable durable baselines, wrong/missing/
consumed provenance, saved/unknown/contradictory outcomes, editor/foreign/new-modal
retirement and construction/recovery callback reentry. Pending render/map/status
must retain their exact presentation through actual cache/ResizeObserver callbacks.
Construction must preserve a newer working handler, not only its visible text.

Actual Chromium uses cache-tagged production code, native Web Locks, disposable
synthetic campaigns and bounded desktop/mobile evidence. Verify callback ordering
before baselines, real pending callbacks, economic records, readable confirmation/
warning/footer and saved-accounting detail, source/commit provenance and image
geometry/hashes. Existing insurance, Purchase, Sale, Expense, shared-entry and all
other regression jobs remain required. This records candidate scope, not a final
browser, deployment or group-completion claim.


### Held-insurance .53 completed evidence

Final native aggregate passed 2,481 tests (480 focused) plus 227 rules checks,
catalog and syntax/fixture gates. Exact-head Trade and campaign CI passed 56 and
6 jobs. The focused browser passed 94 cases with 187 images; independent review
matched every producer digest and geometry record, scanned all images and opened
71 originals including all 45 mobile frames. Twenty full original/candidate
campaign outcomes match after UUID normalization, and amendment economics remain
byte-identical. Exact merge/Pages, 90 permitted live URLs and all duplicate CI
passed; ten known restricted variants stay unverified.

## Contact-search completion .54 verification scope

Actual-production baseline probes reproduce supplier presentation moving ahead
of a delayed save and selected successful buyers opening Sale/rolling a quote
before any write. Preserve these failures as regressions. Test supplier/buyer
success and failure, selected/no-selected cargo, ordinary/online/black-market and
local broker input, referee overrides, exact search-period boundary penalties,
prepared market/offers/audits, elapsed hours/life support and exact reload/Undo.

Compare complete original/candidate state with unchanged S.commitContactSearch.
Known-unsaved deliberate retry must reuse the accepted snapshot and generated
dice rather than create another market or attempt. Preserve initial preview/
cancel/reopen generation policy and existing Sale price/cache policy. No Stage 3
quote-lifecycle redesign or independent Sale recovery audit is included.

Exercise native SYNC, separated write/publication/settlement, repeats/queued
controls, accepted-context drift, disk-only/unreadable storage, authentic and
wrong/missing/consumed provenance, saved/unknown/contradictory outcomes, editor/
foreign/modal retirement and construction/recovery callback reentry. Pending
DOM/map/status must remain unchanged through observed real cache/observer work.
Buyer handoff only follows the owned durable completion and must not allow old
cleanup to overwrite a newer dialog or repeat elapsed time.

Use cache-tagged production runtime and native Web Locks in exact-head Chromium,
with synthetic data, source/commit provenance and per-image producer hashes.
Inspect mobile warnings/footer, retained terms and saved search/time/accounting
alongside desktop scenarios. Prior insurance, Purchase, Sale, grouped-search,
life-support and all other regressions remain required. Completed .54 evidence
follows; this scope did not expand into independent Sale recovery or Stage 3.


### Contact-search .54 completed evidence

Final 2,815 native tests (334 focused), 227 rules checks and 63 exact-head CI jobs
passed. The final browser report passed 98 cases (80 desktop, 18 mobile) with all
196 images. Independent review checked every producer digest/layout, scanned all
frames and opened 84 originals, including all 48 mobile images. Twenty-six actual-
function ownership probes and 96 complete baseline/candidate outcomes match.
Strict browser records prove genuine Store bootstraps, actual map callbacks with
zero pending DOM mutations, real newer Notes handlers and zero-provider partial
construction failures. Mobile Sale handoff frames cover title/cargo in its
existing scrollable layout, not every Sale scroll region.

The initial 60/98 browser report and 158 images are retained: all 38 failures
looked for the Overview-only clock while the successful UI was on Trade. A test-
only sequence correction kept the Trade/handoff/dice/replay assertions, navigated
Overview with unchanged bytes/provider/dice, then asserted/captured exact time.
Runtime and all 98 case IDs/196 frame requirements were unchanged. Exact merge,
Pages, all 90 permitted live URL variants and all duplicate CI jobs passed;
ten known restricted variants remain unverified.

## Freight/mail offer completion .55 verification scope (completed)

Reproduce actual contractSearch and editDraft publication before delayed save
completion. Compare complete original/candidate campaign and ephemeral draft/
mail-check outcomes with generated IDs normalized only. Preserve automatic and
manual dice/sequence consumption, freight/mail audits, available/no-mail outcomes,
mail-only retained freight, direct distances, table limits/manual terms, referee
deadlines, existing recordMailCheck/event data, unchanged bank/time and Undo.

Cover immediate native and split write/publication/settlement; deliberate retry
of immutable accepted generation/edit, changed accepted inputs, repeated/queued
controls, durable same-revision drift/unreadability, provenance and saved/unknown
outcomes, editor/foreign/newer modal ownership and construction/recovery callback
reentry. Offer/check/editor publication must wait for owned completion. Reload,
Undo and History cannot reconstruct actionable offers. Acceptance/cancellation/
delivery/payment completed separately in .56 below.

Actual exact-head Chromium must prove real tagged Store/Web Locks, completed
bootstrap/cache callbacks before baselines, retained pending DOM/map/status and
zero transient mutation through actual cache/ResizeObserver work, exact saved
and retry/error guidance, readable mobile footer/warnings/success, unchanged
state/dice on navigation, and exact producer hashes/layouts. Retain every existing
regression job and assertion. This scope completed with 3,267 native tests across
75 test files (438 focused), 227 rules checks, 64 exact-head CI jobs and 102 focused
browser cases. The first actual candidate browser run passed all cases and 225
frames. Independent review verified all producer hashes/layouts, scanned every
image and individually opened 105 originals, including all 68 mobile frames.
Forty-two actual-function ownership probes and 36 complete UUID-normalized
baseline/candidate outcomes passed. Five strict map cases covered 38 callback
edges; eight real synchronous Notes-handler cases retained newer ownership.
Exact merge/tree, Pages and all 90 permitted live URLs matched; 64 duplicate CI
jobs passed. Ten known restricted variants remain excluded and unverified.

Visual qualification: candidate desktop rows at synthetic Cr 9,007,199,254,740,993
overlap rate/revenue/due text. Unchanged renderer/formatting/CSS supports existing
behavior, without separately observed baseline browser pixels. Mobile horizontal
scrolling exposes description/tons and right-edge actions in separate captures,
not every middle column simultaneously. Neither is a completion-specific blocker;
this evidence does not claim every extreme numeric column is readable.


## Freight/mail lifecycle completion .56 verification scope (completed)

Reproduce delayed completion in manualContract, accept, cancelMail and deliver.
Compare complete original/candidate campaign, ledger, audit, ephemeral drafts and
Undo outcomes after generated UUID normalization only. Acceptance reserves full
rounded capacity and pays nothing; preserve manual freight deadlines and mail's
null deadline, actual origin and duplicate offer rejection. Cancellation retains
recorded/legacy departure proof and no income/penalty, including zero-hour jump
and fail-closed cases. Delivery pays once at the destination, including zero-value
ledger entries; preserve strict hours > dueHours lateness, all six dice, Cr1/Cr100
rounding and huge Credits. Both bypass speculative tax/profit adjustment; mail
ignores lateness. Test capacity
including bladder fuel, life support and passenger luggage, and permanent jump
mulligan closure despite later Undo.

Require immediate native equivalence, split write/publication/settlement, retained
accepted terms/delivery die on deliberate known-unsaved retry, changed-form/context
rejection, equal readable durable baseline, genuine one-use provenance and terminal
saved/unknown retirement. Cover repeated/queued actions, stale/foreign/editor/newer
modal intent, construction/cleanup/reporting and control-recovery callbacks. Only
generated acceptance removes its selected draft after owned completion; unrelated
drafts and normal mail reconciliation remain correct. Reload/History cannot
recreate actionable offers. Real desktop/mobile browser evidence must prove
pending map/status retention, actual cache/ResizeObserver callbacks, real newer
Notes handlers, correct warning/footer controls and saved contract/ledger outcomes.
Keep every earlier regression. Completed evidence follows; passenger workflows
remain their own group and Stage 3 has not started.

Final 4,189 native tests across 76 files (922 focused), 227 rules checks and all
65 exact-head CI jobs passed. The first actual browser run passed 98 cases (76
desktop, 22 mobile), with 276 frames. Independent review verified all producer
hashes/layouts, scanned all frames and individually inspected 127 originals,
including all 84 mobile and 43 desktop frames. The eight added delivery-term
frames were all inspected. Independent probes passed 51 cases; 104 complete
original/candidate economic and ephemeral outcomes matched after UUID-only
normalization. Five strict map cases observed 70 real callbacks with zero
pending paint mutations. Native CI matched the exact 4,189-case local multiset.

The initial focused 889/898 and full 4,181/4,189 failures are retained. Reviewed
fixture corrections fixed malformed expectations and seven live-only location
prerequisites that left the independent durable campaign at another world,
plus one obsolete warning assertion. All economic/save/replay assertions remain;
runtime did not change for those corrections. A separate ad hoc native command
mistakenly included a browser script: executable lookup failed before Chromium
started. No local browser install/retry/escalation followed, and that invocation
is not counted as a passing aggregate. Actual browser evidence is exact-head CI.

Exact merge/tree, Pages and all 90 permitted live variants matched; ten prior
proxy-restricted variants remain excluded. All 65 ready-event duplicate jobs
passed before merge. Future release gates wait for these duplicates as well.
Preserve the unchanged extreme-number table overlap qualification without
claiming separately observed baseline pixels. Mobile terms/status/actions use
separate horizontal positions; Notes captures show its upper region, not the
whole document. Browser economics are representative, while native comparisons
cover every late die; no exhaustive browser cross-product is claimed.

## Passenger setup/search .57 verification scope (completed)

Reproduce the two actual discarded-completion paths in passenger-ui setup/search.
Preserve complete original/candidate saved/live state, drafts/search identity,
allocation, all four generated classes, IDs/audits, manual/fallback dice order,
fares, bank/time/LSS/luggage, Undo and existing eligibility. Normalize generated
UUIDs only. Do not substitute live state for independent readable durable state.

Require immediate SYNC, delayed/split publication, validation before provider,
immutable deliberate known-unsaved retry, unknown/saved/missing-provenance
terminal behavior, duplicate/queued/reentrant input, stale editor/campaign/world/
form/drafts, construction and cleanup/reporting failures, actual newer handlers,
reload and History Undo. Pending map/status must survive real callbacks until
owned settlement. Actual tagged Store/native Web Locks, observed bootstrap/cache
completion, zero pending DOM mutations, desktop/mobile warning/footer/results/
allocation/audit frames and exact source/image provenance are required. Keep
boarding/delivery and all earlier regressions unchanged; those two remaining
passenger save callers are a later subbatch. Completed evidence follows.

Final 4,629 native tests across 77 files (440 focused), 227 rules checks and all
66 exact-head jobs passed. Forty-four complete original/candidate outcomes match
with UUID-only normalization. Corrected actual Chromium passed 110 cases and 310
frames. Independent review audited all hashes/layouts and scanned all frames;
142 original files were individually opened (86 mobile, 56 desktop; 90 distinct
hashes). Quality-30 full-viewport originals remain readable. Image bytes total
17,175,965, final extracted artifact 21,429,066, below unchanged 20/24 MiB limits;
the report's earlier in-process artifact snapshot is 20,226,903 bytes.

The first actual browser run's 97/110 result is retained. Two mobile target-range
framing failures and ten image-budget failures were corrected only in capture
code; all strict behavioral predicates remained. An unchanged boarding/delivery
control exposed long-unbroken-name overflow in the Jump success message. Its
source matches .56, supporting inherited behavior without baseline browser pixels;
only that control now uses an ordinary name. Migrated setup/search retain the
long-name stress. The corrected full run also exposed the known Cargo keyboard
selection race: the trace observes map-only SVG replacement during Enter, but
actual keydown target and callback origin remain inferred. One unchanged-head
Cargo-only rerun passed all eight cases; the failure and trace remain retained.
Only Cargo re-executed; 59 other job timestamps were copied under new attempt IDs.

Exact merge/tree, Pages and all 90 permitted live URL variants matched; ten prior
proxy-restricted variants remain excluded. All 66 ready-event duplicate jobs
passed before merge. Existing mobile booking-table horizontal scrolling and
representative economic screenshot coverage remain qualified. Stage 3 has not
started; the passenger group remains open for boarding/delivery.

## Passenger boarding/delivery .58 candidate verification scope

Reproduce the two remaining production save boundaries and first boarding
entry/preview/handoff ownership. Compare complete original/candidate live/durable
state, session drafts, audit, ledger, dice/IDs, results, reload and Undo after
UUID-only normalization. Keep preview zero-write and preserve distinct preview
IDs. Test partial/exhausted availability, shared cabins, fitted Basic space,
baseline/booked Low occupancy, exact fares and saved rounding, aggregate/explicit/
legacy-zero luggage, legacy LSS anchoring and physical stock, actual-origin
boarding and actual-destination payment, one receipt and permanent mulligan
closure. Delivery must not replenish the original search pool.

Require immediate native behavior, delayed before-write and split genuine
publication/settlement, retained immutable known-unsaved retry, malformed/missing/
replayed provenance and saved/unknown retirement, repeated/queued/reentrant input,
stale first/final form, campaign/editor/view/terms/durable state, original-owner
drift after provider entry but before publication, and construction,
normalization, controls, close/render/report failures preserving newer real Notes.
Observe actual nearby, map-cache and ResizeObserver callbacks without pending
DOM/SVG/status mutation; preserve legitimate unrelated catalog enrichment and
reject relevant endpoint drift. Reload/History cannot recreate offers. Preserve
all earlier regressions and independently review narrow fixture prerequisites.
Actual desktop/mobile evidence must show both boarding forms, warning/footer
controls, accepted terms, occupancy/luggage/LSS, delivery receipts/audits, Credits,
reload and Undo at the exact reviewed candidate. Final counts/results are pending.


The first .58 actual Chromium run is retained as 131/139 passed, with 250 of
260 planned frames. Three failures were screenshot-helper bookkeeping after a
genuine uninstrumented reload; two expected obsolete warning text after the
reviewed saved-provenance guard. A helper-local Playwright handle now retains and
restores scroll references without reinstalling save instrumentation, and the
stale-saved cases assert the exact reviewed saved/do-not-repeat warning. Neither
change weakens economic, ownership, reload, Undo, geometry or evidence budgets.

Three mobile first-boarding cases observed 316 px of horizontal overflow in the
long unbroken destination paragraph. The original paragraph/CSS match .57 by
source comparison; baseline browser pixels were not separately observed. The
bounded fix adds one dedicated paragraph class and its overflow-wrap:anywhere
rule. Long-name fixtures, complete target ranges and strict overflow assertions
remain. Corrected exact-head native/browser/pixel gates are required before merge.
The separate unchanged Setup/location suite initially passed 159/160, with one
final network-idle timeout after completed save/rounding/reload/History Undo
assertions. Its original report and artifacts are retained. Empty recorded error
arrays do not establish the missing final idle/pending checks; precise network
cause is not established without a request timeline. No Setup assertion was
relaxed. Final release evidence must disclose the result of subsequent checks.


### Passenger .58 final release evidence

PR60 merged as `81011e305aef7e8561b4b2f9f9417f4059676b44`, exact reviewed
head `342acab7ef6ac6d862af6ff30755d799975c29fd`, tree
`3ce9475096d364f337569d833ab862a658418ba4`. The final native aggregate passed
5,306 tests across 78 files, 227 rules checks and shared catalog integration.
Focused passenger Chromium passed 139 cases, with all 260 screenshots/layouts
and 329 complete evidence targets audited. Ninety-nine original frames were
individually reviewed (64 mobile, 35 desktop, 81 distinct image hashes); the
final Setup-diagnostic-only commit kept all 260 reviewed image bytes identical.

A second unchanged Setup suite again passed 159/160 with the same final idle
failure. The two original reports remain retained. Minimal passive request/
lifecycle observation preserves all 510 original awaits, 160 scenarios,
assertions, the 15-second timeout and artifact limits. It observed two clean
160/160 runs, each with no pending request or fixture at final idle entry or
context close. Earlier timeout causes remain unknown; observer overhead could
change timing. This is a bounded observation, not a demonstrated Setup repair.

The final-head original Cargo job failed keyboard selection after an observed
SVG/focus-marker replacement. Exact keydown target/callback cause remain inferred.
A single authorized unchanged-head Cargo-only rerun passed all eight cases/four
widths. Only Cargo re-executed; the other 60 job timings were copied to attempt 2.
Trade run 38134216603 and Campaign run 38134216672 passed. All ready-event
duplicates then passed without retries: Trade 38135364812 (61 jobs) and Campaign
38135364815 (6 jobs), including clean Setup, Cargo and passenger checks.

Pages 38136148626 passed all three jobs; all 90 permitted live URL variants
matched the reviewed bytes. Ten previously proxy-restricted variants remain
excluded. Mobile booking tables scroll horizontally; extreme long-destination/
large-number desktop ledger rows overlap, inherited by source comparison rather
than separate baseline pixels. The dedicated new boarding paragraph wraps
without overflow. No broader layout or map-focus repair is claimed.

### Legacy Accounts .59 candidate verification scope

Characterize the exact .58 original app, controller and Store before comparing
the four remaining legacy Accounts writes: atomic expense bundle, inline saved
berthing rate, manual expense and signed referee bank correction. Preserve full
state, ledger/audit/Undo, stock/time, exact amounts, installment rules and retained
form values; normalize only generated UUID identity and explicit report-version
labels in the oracle. The optional fuel-only branch remains compatibility-only.

Exercise synchronous equivalence, independent durable reads, genuine publication
and delayed settlement, frozen accepted quotes/fields, normalization, repeated/
queued/reentrant actions, one retained die on safe rate retry, terminal saved or
unknown outcomes, ownership loss and newer real dialogs. Rate success must hand
its exact retained form to fresh authority while still locked; old cleanup may
not rebase or unlock a newer payment. Observe real nearby/map callbacks and
strict pending presentation equality, reload and genuine History Undo. Existing
Expense/Fuel/LSS and all released suites remain controls. Full desktop/mobile
first-form, total, warning, footer, success/Details and balance evidence must pass
fixed budgets and independent source/pixel review. Candidate results are pending.


The initial complete local .59 prepublication gate passed 5,765 native tests across
80 discovered files, 227 rules checks and one shared catalog test. This includes
350 focused completion/fixture cases, 80 complete-original economic comparisons,
two integrity/canonicalization checks and 27 additional actual Accounts painter
truth-table cases. All 5,306 released native case names remain present. The
original whole app and imports were pinned to released .58; committed seeds and
compact full-outcome hashes preserve every live/durable, report, audit, inverse,
stock and reload field. Only new explicit generated identity/reference fields
and the report's exact release-version line are canonicalized; seeded identities
and UUID/version-shaped reasons remain exact.

An interrupted first aggregate had no terminal result and is not counted. The
next complete aggregate reported 4,817 cases, 97 failures: a historical test
splice removed the new Accounts helper and prevented 922 contract cases from
registering, while older extracted tests lacked the new real guard or faithful
form membership APIs. Seven narrow fixture-only corrections restored every
original assertion/name and historical source check, reused the faithful Accounts
DOM for two expense controls, and added the 27 genuine map cases. The corrected
full run then passed all 5,765. No production change was made for these fixture
corrections.

Actual browser testing then caught a real candidate runtime defect: the dialog's
X button is inside the production form, but the native fixture placed it outside.
The new Accounts guard treated its legitimate busy-lock disabled state as changed
economic terms, rejecting all four branches before provider entry. Original
browser failures and a faithful-shell native red run (41/383 passed) are retained.
The narrow correction excludes shared X chrome from mutable economic terms while
preserving its exact control identity, shape and containment. The native shell now
reads the selected original/candidate index markup. All 350 prior focused cases
are preserved, with 33 additional shell, genuine-handler and chrome-ownership
regressions. The corrected focused gate passes 465/465, including the 82 economic
checks. A fresh faithful-shell run of all 80 complete original outcomes matches
every unchanged committed expectation. Full corrected native and exact-head
browser gates remain required; no existing browser assertion is relaxed.

The corrected browser run then completed all 222 Accounts cases: 212 passed and
10 failed. Eight failures were an overly specific screenshot-caption expectation
after genuine Undo and full inverse-state assertions had passed; the test now
requires the exact existing "Latest action undone." text. A construction-reentry
case targeted first-form submit normalization, where blocking Notes is correct,
rather than fresh confirmation construction. Its corrected trigger proves both
the first boundary's block and the second boundary's actual title/handler change.
Neither correction changes application Undo or the save/ownership assertions.

Two further real candidate runtime issues remain separately recorded. The existing
two-tab browser control exposed editing-loss guidance being overwritten by a
later foreign publication; the fix preserves global reload and explicit saved
guidance before selecting the specific editing-tenure warning. An injected one-
time control-restoration exception left terminal Close disabled after a saved
write. Accounts now independently restores only its exact owned dismissal chrome,
keeps Save/reload protection latched, and cannot modify a newer dialog. Faithful
native red runs reproduce both failures; persistent faults retain best-effort
limits. No provider, accounting, browser timeout or image ceiling changes apply.
An additional four-branch regression found that a persistently broken Cancel
setter could still block the intact X during redundant close-time synchronization.
Explicit dismissal now retires only its captured already-terminal Accounts owner
without repeating that notification. Publication-driven guidance, exact owner/
generation guards and the global reload/write lock remain intact.

Four delayed original callers reproduce the pre-migration pending-save gap.
Additional independent stale/provenance/form and native Cancel/X/Escape plus Undo
probes pass. Fourteen independent immediate/next-microtask comparisons preserve
original synchronous writes/announcements and the existing close continuation.
The first mixed-timing economic comparison log was overwritten; that limitation
is recorded, and independent exact-source traces reproduce the timing finding
and verify its correction. Individual native failure logs remain preserved.
A mistakenly selected historical browser runner in a local test list failed at
its missing executable before context/page startup; it supplied no browser
verification and was not retried. Subsequent native selections are source-checked.

The new Chromium gate declares 222 desktop/mobile cases (197/25), with 108
representative image cases and 114 duplicate-surface cases retaining all semantic
and geometry assertions. Its 245 planned frame groups can expand for complete
full-height form walks. Original resolution, readable encoding, full target
ranges and fixed 24 MiB total / 20 MiB image ceilings remain required. Fixture-only
mode exits before browser import; actual execution is restricted to GitHub CI.
Actual exact-head browser results, image-byte budgets and pixel review remain
pending, so this is not a merge or deployment approval.


### Final .59 Accounts release evidence

Final candidate `18a4a1dcfb547f93762b9dbf9b5199810250a168` passed all 5,862
native cases, 227 rules checks, the shared catalog check and all 68 exact-head
CI jobs. Accounts completed 222/222 cases (197 desktop, 25 mobile) with no
recorded errors in 452 seconds. Independent review verified all 255 frames /
177 distinct hashes, 528 target extents and 14 gap-free vertical walks. It viewed
all nine changed/new originals, with exact-byte reuse yielding 106 individually
reviewed distinct final images, including all 67 mobile and 39 desktop images.
Actual artifact size 21,047,545 bytes and image size 15,735,769 bytes remain below
the fixed ceilings. The original 80 complete economic expectations are unchanged.

[Trade checks](https://github.com/OwlsNestNH/Traveller-Tools/actions/runs/38143383560)
and [Campaign checks](https://github.com/OwlsNestNH/Traveller-Tools/actions/runs/38143383572)
passed; all 68 ready-event duplicate jobs passed before merge. Duplicate Accounts
again completed 222/222 with no errors. Earlier failed runs and distinctions
between runtime defects and test-boundary corrections above remain valid.
Mobile horizontal-scroller columns beyond the declared targets are not proved
by vertical walks. Extreme ledger overlap is source-qualified as inherited,
without separate baseline pixels or a layout fix.

Merged as `ae68a384318581131f6575c38c147e34411bf120`, exact tree
`9cf138a71ef02d8f9fea9cad95750efa826d6bdf`. Pages run 38145808980 succeeded.
All 90 permitted live URL variants matched at 2026-10-11 14:09 UTC. Ten prior
proxy-restricted variants remained excluded, with no new live failures.

## Clear Planned Route save completion (.60 candidate)

Scope is one caller and its necessary pending presentation/lookup guards. Verify
real controller/Store publication and independent durable state before success
or draft cleanup. Preserve the exact route mutator, monetary/cargo/insurance/time
state, original native save timing, complete audit/inverse and genuine reload/
Undo. Cover stale/foreign/editor ownership, duplicate/queued/reentrant actions,
known-unsaved retry, saved/unknown reload protection, newer draft/dialog safety,
and real held lookup/map callback DOM/SVG equality. Production modal chrome must
match index.html, including Close inside modal-form. Existing native and browser
suites remain required; current candidate results are pending.


### Local candidate verification and retained findings

The initial complete .60 local gate passed 6,009 native cases across 82 files,
227 rules checks, the shared catalog check, documented browser-free fixtures,
syntax and whitespace checks. All 5,862 released case names remain, with 116
Clear completion cases, five full released-source observations and 26 genuine
map-predicate branches added. The first full gate detected a concurrent final
browser-only timing assertion edit; that source-drift run is diagnostic, with a
fresh frozen-source final gate required before publication.

The independent original oracle uses complete retained .59 app/Store/controller/
helper sources, fixed original app hash and seeds. It compares full saved,
reloaded and undone campaign state, full rendered-output hashes, synchronous
write/announcement and first-microtask close observations. Original-callback
only overlays are supplementary, not a substitute for that full-source evidence.
Five older extracted suites now include the actual Clear predicates and absent
owner bindings; no original case name or assertion was removed.

The first focused native run passed 76/85. One real saved-close reporting defect
was corrected while its strict assertion remained. The other eight failures
were guidance-observer or reentry/construction-harness errors. That first failed
log survives, but an exact contemporaneous runtime snapshot was not captured.
Later source snapshots and hashes are explicit, never substituted for that
missing artifact. Two native-discovery attempts stopped before test execution
while the new browser file was incomplete/unclassified; these supplied no test
result and never launched a browser. A diagnostic full allowlist run then passed
5,958/5,978; the 20 failures were independently classified as extracted-harness
dependencies or newly added painter expectations, and were corrected without
weakening old assertions. Expanded focused checks passed 716/716 with exact
source snapshots and no drift. Independent review verified that owned success
painting resumes only synchronously after authenticated publication and durable
checks, while review, pending publication and recovery remain frozen.

The browser gate declares 82 cases (63 desktop, 19 mobile), 39 representative
image cases and 87 planned frame groups, with complete native-resolution target
walks and fixed 14-minute/24-MiB/20-MiB limits. Its final source additionally checks
first-microtask closure without changing the same-stack saved assertions.

The first exact-head GitHub run at `c9134cb7dbd4704f46d18acf7cb63ece02b82b46`
passed all 68 existing jobs, while the new Clear browser gate passed 66/82.
All 16 failures and 81 original screenshots are retained. Twelve mobile cases
showed genuine clipped long unbroken current-world names (490 px internal
content overflow despite the dialog itself fitting). The released paragraph and
CSS are identical by source; inheritance is source-qualified, without baseline
browser pixels. One desktop case exposed a genuine terminal recovery defect:
a consumed one-shot Cancel disabled-setter failure in the read-only role callback
left both dismissal controls disabled. Reload protection and the single durable
write remained intact, but the physical Close assertion correctly failed.

The other three desktop failures were independently traced to test models:
wrong-candidate preserved authentic commit provenance and needed saved/display-
failed guidance; native-close had retired its caller-local reporting ownership,
so the old message must remain unchanged while the global reload banner applies;
and the queued-action setup synchronously replaced the accepted dialog before
submission, correctly causing zero writes instead of reaching a pending save.
Correct those exact boundaries while retaining full state, provenance, economics,
Undo, reload, no-repeat and ownership assertions. Keep every original case, strict
mobile long-name geometry and physical dismissal. The bounded runtime correction
is caller-owned independent dismissal restoration plus one dedicated Clear
confirmation wrapping class. Fresh frozen native, exact-head browser, original-
resolution image review, duplicate CI and deployment gates remain required.


The corrected browser plan retains all 82 original case identifiers and adds five:
mobile Cancel restoration, desktop/mobile X restoration, and desktop/mobile
preclaim replacement with zero provider calls/writes. It declares 65 scenarios,
87 cases (22 mobile), 43 representative image cases and 97 planned frame groups.
Duration and artifact/image byte limits are unchanged. Every open terminal review
now asserts genuinely enabled Cancel/X, disabled Save and successful physical
dismissal before genuine reload/Undo; native-close preserves its exact prior
message and closed state. Actual revised-head results remain pending.


Eighteen additional native regressions exercise throwing-before-assignment
Cancel/X setters with native and delayed providers, each real dismissal choice,
persistent faults, reentrant newer dialog/chrome and retired owners. All original
116 Clear tests and five full released-source observations remain. The first new
run passed 15/18; one CSS selector expectation and two observations counting
legitimate current-role synchronization as old-owner repair were independently
corrected. The subsequent focused run passed 139/139 with an exact no-drift source
snapshot. Additional explicit newer-title/body/enabled-control assertions were
then strengthened; a fresh complete aggregate is required for final publication.


## .60 final release verification

PR #62 final head `ace8e2063567b591b1bca463aa65e8928a0025c1` passed 6,027
native tests, 227 rules checks, all 69 required exact-head jobs and 87 focused
browser cases. Trade workflow 38150795055 and campaign workflow 38150795052
passed, followed by ready-event workflows 38152089047 and 38152089018. All 82
original focused cases remain; five new cases prove Cancel/X repair and preclaim
replacement. Independent original-resolution review covered 52 unique images;
45 duplicate frames matched those exact bytes, reconciling all 97 frames and all
46 mobile frames. All 156 layout checks had no overflow; 206 target checks,
two complete mobile form walks and 27 physical terminal dismissals passed.
Original failed runs and their qualified diagnoses above remain part of evidence.

Merge `dc9006ad649aff7973be1d24276b7a64946ae982` matched reviewed tree
`3ea07e318412343f9cc986b096a6066dd195b16f`. Pages run 38153048723 succeeded;
all 90 permitted live variants matched. Ten previously proxy-denied variants,
including both style.css URLs, remain excluded/unverified. No retry or alternate
route was used for them; candidate CSS source/CI/pixel verification is separate
from live-byte verification.

## Planned-route completion candidate — UI 2026.10.11.61

The candidate is based on exact released .60. Before editing, all 309 repository
files matched Git blob hashes and the full released native aggregate passed
6,027/6,027. Map save and Plot save original mutation closures are preserved.
Twelve full .60 observations use four wholly synthetic campaigns for Build,
Auto and Plot, the complete released helper family and real Store/controller.
Only generated UUIDs are normalized; complete state, audits, ledger, timing,
rendered panels, saved bytes, reload and Undo outcomes remain strict.

Preserved native diagnostics distinguish actual ownership gaps from fixture
corrections. Initial 136/273 failures were dominated by a DOM double that did not
mark attached dynamic form nodes connected, plus the approved path-class markup
delta and an incorrect known-unwritten candidate-alias model. Correcting those
boundaries without runtime changes yielded 273/273. New red lookup cases then
reproduced detached picker host/row and foreign currentTarget gaps; original
records are retained alongside the repaired DOM topology self-check. The narrow
runtime correction binds actual picker/control identities and row order, rejects
foreign first-submit targets before normalization, and retires partial entry
without touching newer dialogs. A 298/298 focused run passed before subsequent
strict early-construction and suspended-Settings cleanup cases were added.

One dedicated paragraph wrapping class applies only to these planned-route
origin/path/fuel paragraphs. Fuel-notice overflow was predicted from source, not
claimed observed baseline pixels. All final source/native/rules/catalog/fixture
controls, exact-head browser execution and actual screenshots remain release
gates. Browser scripts are executed locally only in their documented non-browser
fixture modes; actual Chromium evidence comes from GitHub CI. Existing prior
Setup-idle/Cargo-focus qualifications and ten live URL exclusions remain intact.


The initial .61 candidate head `920b8b11c4457b8927ca7980d2f1fb924eeb0b24`
passed all 69 pre-existing exact-head CI jobs. The new focused suite executed
all 157 cases: all 129 desktop cases passed, while all 28 mobile cases failed
its unchanged no-horizontal-page-overflow assertion. Every mobile measurement
reported 187px document overflow; open dialogs remained bounded at 19–371px
with zero internal overflow. The original artifact has 128 images; each file's
hash, size, head/source/gate provenance and original resolution were checked.
Trade run 38159270019 and its failed focused job 114528580551, the successful
campaign run 38159270033, original logs and artifact remain preserved.

Independent source review points to the underlying Overview fuel-warning
paragraph: this fixture deliberately makes the 77-character unbroken current
world name fuel-unavailable. That pre-existing mapPanel warning lacked wrapping,
while current-dialog paragraphs fit. Its renderer/shared generator/relevant CSS
match .60, but no separate baseline browser pixels establish inherited behavior;
the original report also did not identify the overflowing element's rectangles.
Direct inspection of the original Plot cancelled-review mobile image confirms
that this warning's long current-world name extends past the 390px right edge
while its background ends at 369px. This is observed candidate overflow, not
separately observed .60 behavior or a measured node-attribution diagnostic.
The approved bounded correction applies the existing dedicated paragraph class
only at mapPanel's fuel-warning call site. Shared fuel text/logic, calculations,
other panels and CSS rules are unchanged. The new diagnostic records actual
warning and long-name text-fragment bounds before page assertions and adds full
mobile saved/cancelled warning captures. All 157 cases, original targets, fixture
stress, page-overflow assertions and budgets remain. The corrected exact-head
browser result must verify containment before this is called fixed.


## Bounded diagnostics update (.62)

The corrected .61 route-save candidate f94eab8d7f52f22f2edb9e5b64edc8c2d0812f86
passed all 157 focused browser cases, all 70 original and duplicate CI jobs and
independent original-resolution image review. Its exact merge
085c63bf6aaa4388e78573d84bfd598452304753 deployed successfully; 90 permitted live
URL variants matched, with the established ten proxy-denied exclusions retained.
The initial mobile failure above remains part of the verification record.

The revised scope first ran 18 finite cargo-addition/correction/rounding checks
against unchanged .61 app/controller/Store source. All passed. The initial 17/18
result expected disabled Apply for invalid rounding capacity; independent source
review established that the existing UI hides Apply and supplies no submit
callback instead. Correcting only that diagnostic expectation retained all
no-write, input, capacity and unchanged-state assertions. No runtime migration
was justified. These are native integration observations, not browser evidence.

This update adds session-only diagnostic capture at existing error handlers,
nonthrowing optional expense/acquisition observers, fixed release/action/screen
metadata and recognized save outcomes. Explicit primary failure occurrences stay
separate across retries; wrapper/fallback reporting deduplicates the same error.
Authoritative committed metadata may upgrade a previously reported occurrence.
No economic mutation, save protocol, ownership, retry or Undo behavior is changed.

The error-only serializer is an explicit safe metadata projection, not redaction
of the full report. Raw messages/stacks/causes, dynamic labels, user inputs,
campaign identifiers and snapshots are omitted. Existing full report/link/export
contents remain available with a visible data-sharing disclosure. No new network
transmission or persistent storage is introduced. Fatal-startup and saved-data
recovery screens expose the safe copy action; clipboard denial offers focused,
selectable text.

Release gates retain all prior native/browser controls. Focused checks cover
capture/deduplication, bounded retention/clear, typed outcomes, hostile-text
privacy, unchanged save behavior and nonthrowing observers. Eight targeted Dev
Tools scenarios run at desktop and mobile widths as a second command in the
existing browser CI job; no additional CI job or broad save fault matrix is added.
Exact-head browser execution, independent original-image review, ready-event
duplicates and exact merge/Pages/permitted-live verification remain required.
Further world/offer/expiry consistency work is deferred; Stage 3 remains a
separate approved focused review to start only after this bounded Stage 2 release.

### .64 candidate: bounded freight/mail review, passenger controls and fuel advice

Base: released .63 merge `49a7126b7c8ad539c396f0e4574f101d3618704a`.
Source review on 2026-10-11 used extracted text of the actual Mongoose Traveller
Core Rulebook Update 2022, examined copyright 2024 revision, pp.239–241 and
257–258. This review did not visually render the rulebook pages. No private
source files, links or campaign data are distributed.

The freight endpoint, distance, search Effect, class, traffic bands, lot sizes,
payments and late penalty match the verified source. No arithmetic correction
was warranted. Mail's traffic bands, threshold, container count, capacity and
payment also match. The source does not explicitly resolve the lot class feeding
mail, inclusion of search Effect or the endpoint for its low-TL modifier. Existing
INT-004 revision 2 now uses endpoint and distance DMs only for new mail checks; existing audits are unchanged. INT-002 (origin TL) remains unchanged. Signed search Effect still applies to freight lots. Freight beyond
six parsecs still requires manual terms. Audit labels expose the raw modified
freight score and clearly distinguish the shared DM converted for mail.

Fuel guidance cites the Starport Facilities table on printed p.257. Page 258
provides retail context. A/B unrefined is labelled referee discretion/local
policy, not a published entitlement. E/X None refers to starport retail, not a
prohibition on wilderness fuel or separately arranged sources. The advisory is
display-only; existing prices and referee-confirmed purchase behavior are retained.

Focused native and CI browser evidence must be recorded against the final
candidate head before release. No local Chromium, live-site validation, deployment
or merge is performed by this candidate work. Established live URL exclusions
remain in force; the parent owns mark-ready, duplicate CI, merge and deployment.


## Fuel and Life Support MFD candidate (.65)

Fuel and Life Support occupy the right-hand screen beside a one-third-width map on desktop. Confirmed services remain visible with updated inventory, saved feedback and Audit; another purchase requires an explicit fresh draft. Fuel uses 1-ton controls and separate tank/bladder capacity metrics. Life Support exposes reserve days beyond the existing standard refill target, comfort spending with its own required note, actual awake/frozen complement, internal stores and cargo overflow. Comfort changes money only. Ship Expenses retain their existing screen and behavior.

User-approved home rule: when occupied frozen Low berths are present, round the combined new physical LSS purchase up once to whole 1-LSS lots (ten 0.1-LSS portions). Zero need stays zero; retain surplus aboard and show actual endurance. Consumption remains 0.1 LSS per frozen berth/day; existing period-based charges and Cr100 extra-reserve rounding remain unchanged. This purchase rounding is not attributed to the Core rules. Core baseline and campaign High pricing remain distinguished; Cr3,000 is the total High person charge replacing ordinary Cr1,000.

Focused native and browser verification covers saved-screen persistence, retired confirmation tokens, clean repeated purchases, standard-target-plus-reserve semantics, Low rounding boundaries, comfort separation, save failures and Undo. Original released economic fixtures and .64 source hashes remain retained; separate .65 source identities cover physical rounding and audit fields. Browser screenshots and required release gates run in GitHub CI; no local Chromium or live deployed-site verification is part of candidate creation. Results are recorded against the exact candidate revision in its draft PR.


## Static service MFD correction (.66)

World, Fuel and Life Support retain the same existing MFD and map dimensions. Contents scroll internally; explicit map expansion and responsive viewport changes retain their existing behavior. Audit remains visible in draft and saved views.

Life Support starts with current supplies. Top off prepares at least 28 days without removing surplus; Add days prepares additional days with 1-day buttons and direct entry. Confirmation alone records the purchase. When buying supplies, round the resulting total aboard up once to a whole LSS: 12.1 to 13 adds 0.9. No purchase and comfort-only spending retain fractional stock. Exact hourly consumption, stored quantities and historical records are unchanged. Storage remains 4 LSS/hull ton with overflow at 100 LSS/cargo ton; cargo checks include rounding surplus.

Physical selected adoption: Cluster Truck p.14, one LSS/awake person/day and 0.1/occupied frozen Low berth/day. Cabins have monetary costs, with no physical consumption. Core Update 2022 p.154 supplies the cabin/person cost basis; campaign quality, reserve pricing and stock-total rounding are separate. The basic person rate is Cr1,000/28 days; cabin, High quality and comfort charges are cost only. Existing configured-target tariff boundaries and monetary rounding are retained, so equivalent purchases have equivalent prices. Top off 28 does not alter the saved standard target.

Focused regression evidence and exact-head browser screenshots are recorded in the candidate PR. Only necessary local tests run; the unchanged existing repository workflows still run all required native/rules/browser/campaign gates. No new CI matrix, policy change, inventory-unit migration, local Chromium or live excluded-path probing is part of this correction.

## Route editor and current-world correction candidate (.67)

The entire active map-route editor is now below Route Preview and above the map. Its stops, Remove stop, Save planned route, Remove last stop and Cancel planning remain one group, with a small Planning active label. Route calculations and the route save workflow are unchanged.

Make current world at the bottom of navigation reuses the existing guarded Set Location save and audit flow. Its target is bound to the highlighted world; stale and read-only activation are rejected. Confirmation names the target, warns that the planned route will be cleared and requires a reason. Cancel has no campaign effect. There is no time or fuel charge, and cash, cargo, contracts and prior history remain intact. Existing active policies become amendment-required. History Undo restores the prior location, route and insurance state while retaining audit events and closed jump attempts.

Focused native cases cover route-editor order, stale/read-only activation, Cancel, correction save, route/location/policy Undo and preserved mulligan policy. Deterministic browser coverage at desktop and mobile widths captures actual candidate screenshots and checks keyboard planning, add/remove/save/cancel, correction confirmation/reason/save/Undo/reload, fixed MFD geometry and explicit map expand/restore. Exact test results are recorded in the candidate PR; all existing release workflows remain required before merge. No excluded live-site paths are accessed.

Reference-image comparison remains unavailable on this Windows consumer: current Library preparation returned authorized transfers, but its unmodified materialization helper failed because Windows Python lacks os.setxattr. No reference pixels were available for comparison. Candidate screenshots are captured separately from the local test workflow.

## Approved focused Overview UI batch (.68 candidate, 2026-10-12)

Based on main `4784bf3852b4b35b94641be9407404b153b2f793` (.67 / PR69).
Map/controls now precede Route Preview and the route editor. Integrated stop
buttons retain route-remove and include sector/hex/UWP plus Remove stop. Clear
Route beside Make current world delegates to the unchanged guarded clear route
confirmation. Removed the entire duplicate bottom cargo table; retained Cargo
Hold MFD and main Trade/Cargo tabs, with Open Trade also available in the MFD.
Overview and active navigation toggles dismiss unconfirmed MFD drafts. Fuel/LSS
saved receipts remain open with committed inventory, Saved feedback and explicit
completed-audit wording; expense receipts explicitly show Saved. No economic,
persistence, token retirement or Undo code changed.

Local checks: 464 focused service/expense/clear/save guard cases passed; 52 route
selection/frame and historical economic/save observation cases passed; 227
rules-data assertions and shared tool counter checks passed. Focused route editor
checks pass at 1440/390/320 px, including new Clear Route cancel/save/Undo. Service
receipt checks pass, and service navigation passes at 1440/1100/390/320 px. GUI
parity passes 12/30-stop fixtures across desktop/mobile widths. Desktop/mobile
route and saved-service screenshots inspected; independent working-diff and
image review found no blocking defect. Local browser: Playwright 1.58.2 with
system Chromium; CI uses its pinned installed Chromium.

Initial all-native run exposed old presentation expectations. Updated frame and
lookup labels. Historical .59/.60 source fixtures remain unchanged; their main
HTML hash is excluded from candidate comparison because this approved batch
removes/reorders that content. All campaign, write, modal/control and non-main
UI observations remain compared. New layout has real browser assertions.
Final local Node 22 run passed all 6,384 native tests. The expense browser
suite passed on a follow-up run; its initial drag timeout remains recorded.
Route-frame browser checks passed 0/1/5/12/30 stops at 1440/1100/390/320 px.
The first CI candidate failed only the Dev Tools build assertion (.67 versus
.68) among jobs completed at that checkpoint; the assertion is corrected in
the follow-up candidate. Required final CI results are recorded in the PR.
Live Pages and app assets were not requested: prior access denials remain in
force. No merge/deployment performed.


## UI .86 Sell candidate — 2026-10-14

One editable sale review retains the existing atomic batch engine and save owner.
Maximum held defaults support partial and exact fractional remainder sales. The
selected-only preview shows basis/profit, fees, tax provenance, net/bank and cargo
before/after; unknown purchase history remains unknown. Accepted retries retain
terms, while stale or uncertain outcomes fail closed.

Owner-approved clarifications: the GM tax field stays visible/default-zero with
automatic tax off and can apply a reasoned manual percentage per sale. Automatic
criminal exemption stays a house rule. Legal automatic tax uses the existing
Merchant Prince government/bracket table, with missing dice resolved explicitly.
Criminal-market contacts widen enabled configured purchase/sale limits by minus10
and plus10 percentage points respectively. Commodity illegality, base-retail caps
and profit-retention arithmetic remain separate; disabled limits remain uncapped.

Local native checkpoint: 6,462 tests passed. Focused review browsers passed twelve
desktop/mobile tax-mode cases including zero-roll edits, explicit missing dice,
manual-off tax, exemption, invalid quantities, failed save/retry and double-click.
Exact final commit, full browser CI and independent source/pixel review remain
pending and must be checked in the candidate PR before release. No deployment is
claimed by this entry.
