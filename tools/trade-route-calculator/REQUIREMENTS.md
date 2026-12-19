# Traveller Ship Operations — V1 Requirements

[Rules verification status and evidence](RULES_VERIFICATION.md)

Status: initial implementation 0.1.0 is available. Source/data checks and initial automated application tests passed; campaign playtesting remains open. Continue to ask the owner when new rules ambiguities arise.

## Authority and scope

This document captures the authoritative product decisions from the design process and project request. Implementation must use the checked-in GitHub documents; it must not require access to that chat or the user's personal references. Implement Traveller rules against the Core Rulebook, with the reduced-profit setting explicitly identified as a house rule.

The existing `tools/spec-trade/` tool is buggy and untrusted. It must not serve as rules authority. Any reused code or data must be independently verified against the Core Rulebook. Record the edition and rule references during implementation; do not invent missing tables or formulas.

V1 is a free-only static web app in this repository. All app code, verified rules data, and supporting documentation must be checked into GitHub. The deployed tool must not access, embed, link to, or require the actual rulebook PDFs, the user's private files/accounts, or the design conversation. Rulebook verification is a development activity; record concise rule provenance in GitHub without bundling PDFs or personal reference links. Passengers and the deferred features in [BACKLOG.md](BACKLOG.md) are excluded.

## Rules verification before implementation

The intended V1 baseline is Traveller Core Rulebook Update 2022. During the verification step, confirm the source's title, edition/update, and any applicable errata before marking rules data verified. Do not mix editions or supplement rules implicitly.

Before implementing the trading engine, check in a versioned structured rules dataset, a rules-source document with edition/page or table references, and worked examples with expected results. Cover UWP-derived trade codes, commodity availability/tonnage, purchase/sale tables, applicable DMs and their combination rules, brokers/fees, illegal goods, freight/mail, and travel/date handling. Include decimal cargo quantities, rounding boundaries, and partial-lot cost allocation in the examples.

Record unresolved rules as unresolved; do not substitute the old spec-trade implementation or guessed formulas. Version 0.1.0 has completed the recorded source/data gate; see [verification evidence](RULES_VERIFICATION.md). Ask the project owner to resolve ambiguous rules before adopting an interpretation. Record the question, alternatives, chosen conclusion, date and affected calculations in GitHub; silence is not approval. Keep unresolved interpretations visibly pending. The PDFs are development reference material only and must never be committed, linked as personal references, or accessed by the deployed app.

## Worlds, map, and route

- Use the Traveller Map public API for live world and navigation data.
- Provide a clickable local world map for selecting and inspecting worlds.
- Parse UWP locally and derive trade codes locally from the effective UWP. Allow editable UWP overrides and display the original and effective values clearly.
- Automatically find a route from the selected start to end world using **Fewest jumps**, the single V1 route mode. Respect ship jump capability. Among routes with the same jump count, prefer longer legs first, then stable world identifiers to break remaining ties reproducibly. Under the approved campaign override, unconfirmed fuel supplies warn but do not exclude stops or change route ranking.
- Let the user insert, remove, or reorder mandatory intermediate stops. Find connecting routes through those stops in the chosen order and revalidate after each edit. Distinguish mandatory stops from automatically chosen intermediate worlds; committed travel history must remain intact when replanning the remaining route.
- If no valid connection is found within the searched world data, explain which segment failed and the search boundary; do not present an incomplete route as valid. Planning does not relocate the ship. COMMIT JUMP must start at the ship's actual world.
- Route validity enforces ship jump capability and loaded connectivity. Display fuel-availability warnings at relevant stops, including empty space. Tracked jump-fuel consumption follows the authorized section below; power-plant fuel remains outside scope.
- Keep the viewed world separate from the ship's actual current world. Previous/next world controls browse the route for inspection and planning; they do not move the ship, advance the date, or deliver contracts.
- Use an explicit **COMMIT JUMP** action to move the ship along a valid leg and record the resulting location, date, and history. Date/jump handling must use verified rules and preserve the applied elapsed time for audit.
- Maintain an editable campaign date and support recording time spent between jumps. A route edit or world preview must not silently advance campaign time.

## Ship-computer interface and state

Use a ship-computer interface with readable world, route, market, cargo, accounts, and history views. Show actual location and browsed location distinctly. Maintain ship, trader, bank balance, cargo capacity/usage, campaign date, route progress, and profit-mode state. Trader and ship inputs must supply the verified rules calculations and route/capacity checks.

The app must include a visible **Rules verification** link to this project's public GitHub verification record. The record must state whether verification is pending or complete; linking to it must not imply that unverified rules have passed review. Keep this link available from the per-commodity DM audit view as well.

The [interpretation decision register](RULES_REVIEW.md#interpretation-decision-register) records approved rules interpretations. Apply agreed entries by their revision; pending entries are not defaults.

## Rules & Notes panel

Provide a small, consistently available **Rules & Notes** button (working label). It opens an accessible panel with:

- **Rules and verification:** source title/revision, printed page or table references, running rules-data version, and the public GitHub verification link with its actual status.
- **Interpretations and assumptions:** each ambiguity, the owner's agreed conclusion and rationale, affected behavior, decision date and stable decision ID. Pending questions stay clearly marked and must not be presented as agreed rules.
- **House rules:** Reduced/Custom profit modes, rounding and other app-specific policies, clearly distinguished from source rules.
- **Copyright and credits:** accurate source/publisher attribution, actual applicable license/permission notices, Traveller Map attribution and relevant project credits. Do not invent permission claims or reproduce rulebook pages.
- **About:** application version, concise scope and relevant limitations.

Link affected calculation audit entries directly to the relevant interpretation or house-rule note. Keep the existing Rules verification link available from the commodity audit. The notes must be readable from bundled GitHub content without PDF access, a private account, or this conversation.

A changed interpretation gets a new revision. Historical market snapshots and transactions retain the interpretation versions used when created; later decisions must not silently rewrite past results.

## Starting balances and referee corrections

- Allow a campaign to begin at its current world/date with an opening bank balance and separate existing cargo lots. Each opening lot records commodity, description, legality, quantity, and its remaining acquisition cost basis (including acquisition fees); original world/date may be recorded when known.
- Record opening balances/lots as setup entries, not fabricated historical purchases. Do not debit the opening bank for cargo already owned. Validate quantities, capacity, and cost basis before saving setup.
- Allow explicit bank and cargo adjustments for referee awards, loss/theft, damage, and bookkeeping corrections. Require a reason, record the effective date/world, and retain before/after values and affected lot IDs in the ledger/history.
- A cargo adjustment must explicitly reconcile quantity and remaining cost basis. Preview any basis written off or added; do not silently treat removed cargo as a sale, award sale proceeds, or apply the reduced-profit rule to an adjustment.
- Keep historical purchases/sales intact; corrections create new entries rather than overwriting past evidence. Support undo with consistent bank, cargo, and basis restoration.

## Long lists and responsive layout

- On desktop, market and cargo panels grow to a comfortable maximum height, then scroll independently without reducing text size. Keep their column headings visible while scrolling.
- Aim for about eight visible market rows and five to six visible cargo rows in the dashboard, adapting to viewport height. These are layout targets, not data limits: every entry remains reachable.
- Provide market search and filters for Active, Expired, and Illegal offers. Show total and matching counts; filtering affects only the view, never offer state.
- Provide a **View all N lots** link from the cargo panel to the full Cargo tab, with a larger searchable, sortable table. Preserve each lot's identity, even when commodities match.
- Keep the selected lot's sale preview visible while the desktop cargo list scrolls. Sorting or filtering must not silently change the selected lot or commit a transaction.
- Keep bank balance, cargo capacity, actual location, and COMMIT JUMP easy to reach as lists grow. A long market or cargo list must not push the desktop jump control out of its navigation area.
- On smaller screens, stack panels and favor normal page scrolling over nested vertical scroll areas. Preserve readable labels and access to all controls.
- Use scrolling rather than pagination for lists of 10–15 entries.

## Trade data table UI requirements — 2026-10-04

Screenshot feedback from the Trade Calculator Design discussion prompted this clarification: show the normal retail/base price and the percentage from the 3D modified-price table, and align column headings with their values. These are requirements for a future UI update; this documentation change does not implement them. The screenshot itself is not included.

### General table layout and audit behavior

- Use the exact column order and labels specified below. Headers and body cells must share fixed or consistent grid widths so each label aligns with its values, including while scrolling.
- Left-align commodity names and lot descriptions. Right-align all tonnage and currency headers and values. Right-align **Price %** consistently in both purchase and sale tables.
- Give the **Actions** column a fixed width and use consistent button sizing. Keep status labels clear and each checkbox together with its label in the same status cell.
- Use **Purchase Price** and **Sale Price**, not a vague **Cr/ton** header. Make units explicit in the displayed values or supporting labels: tons, Cr/ton for unit prices, and Cr for total revenue.
- Preserve modifier auditability from every row. Audit or Audit/View must identify that specific offer, cargo lot, or freight contract and expose its saved inputs, rolls, applicable DMs and sources, table result, overrides, and effective result. Preserve original calculations and edit history; editing must not silently overwrite historical evidence.
- Keep existing responsive, sticky-header, filtering, and stable-row-selection requirements. Narrow layouts must retain readable labels and access to every column and action.

### PURCHASE OFFERS

Required columns, in order:

| Commodity | Available | Retail | Price % | Purchase Price | Offer Status | Actions |
| :--- | ---: | ---: | ---: | ---: | :--- | :--- |
| Commodity name | Available tons | Core Rulebook base price (Cr/ton) | 3D purchase percentage | Final purchase price (Cr/ton) | Active/Expired and Expired checkbox | Buy, Audit, Edit |

- **Retail** is the Core Rulebook base price, displayed separately from the negotiated purchase price.
- **Price %** is the percentage result from the 3D modified-price purchase table, not the dice total, supplier-search result, or profit-mode percentage.
- **Purchase Price** is the final Cr/ton; preserve the table result and any price override in the row's audit.
- **Offer Status** shows **Active** when the **Expired** checkbox is unchecked and **Expired** when checked. Keep the checkbox and its label together.
- Visually dim expired rows while keeping their values readable and their Audit/Edit controls available. Disable Buy for an expired offer; retain existing reactivation, history, undo, and purchase-validation rules. Expiration must not remove the row's audit evidence.
- **Actions** contains **Buy**, **Audit**, and **Edit** for the individual offer.

### CARGO SALE

Required columns, in order:

| Commodity | Tons Held | Retail | Price % | Sale Price | Lot / Description | Actions |
| :--- | ---: | ---: | ---: | ---: | :--- | :--- |
| Commodity name | Tons held in this lot | Core Rulebook base price (Cr/ton) | 3D sale percentage | Final sale price (Cr/ton) | Lot identity and description | Sell, Audit, Edit |

- **Retail** is the base price. **Price %** is the percentage from the 3D modified-price sale table. **Sale Price** is the final Cr/ton, with any override separately traceable in the audit.
- Support multiple lots of the same commodity as distinct rows, each with its own description and cost basis. Never merge lots by commodity name or replace acquisition cost basis with Retail or Sale Price.
- Automatically populate this table only with cargo actually aboard. Explicitly entered manual commodity lots may also exist through the existing setup/adjustment workflow, retaining their own description, quantity, cost basis, and audit history.
- **Actions** includes **Sell**, **Audit**, and **Edit**, targeting the specific lot. Selling a selected quantity retains the existing per-lot preview, cost-basis allocation, and commit rules.

### FREIGHT

Required columns, in order:

| Freight Lot / Description | Tons | Destination | Rate / ton | Total Revenue | Due / Delivery Date | Status | Actions |
| :--- | ---: | :--- | ---: | ---: | :--- | :--- | :--- |
| Freight lot identity and description | Contract tons | Delivery destination | Contract rate (Cr/ton) | Contract revenue (Cr) | Due/delivery date, if applicable | Explicit contract state | Accept, Audit/View, Edit as appropriate |

- Clearly separate freight from owned speculative cargo in both presentation and row identity. Freight contracts do not appear as speculative cargo sale lots.
- Show **Due / Delivery Date** when applicable; distinguish a due date from a recorded delivery date and do not invent a deadline when none applies.
- **Status** clearly identifies the contract's current acceptance, delivery, and payout state.
- **Actions** allows **Accept** for eligible unaccepted freight, **Audit/View** for the row's calculation and contract details, and **Edit** where appropriate to the contract state. Acceptance and edits retain the existing capacity, obligation, history, and commit rules.
- **Total Revenue** presents the contractual revenue; displaying it does not credit the bank. Delivery and payout remain explicit committed actions under the existing freight/mail requirements.

## Markets and speculative trade

- Simulate full commodity availability and purchase/sale pricing using verified Core Rulebook tables, DMs, dice rolls, and price percentages.
- Allow manual overrides of rolls and resulting availability, quantities, and prices. Preserve the generated value, override, and effective value so a referee decision stays visible.
- Provide a per-commodity DM audit screen for availability and buy/sell calculations. Show contributing world trade codes, trader/broker inputs, each applicable DM and source, dice results, total DM, table lookup, base price, effective price, overrides, and fees. Do not hide the RAW result behind an adjustment.
- Support local brokers, their applicable skill/DM effects, and fees. Show fees in previews and account for them explicitly in committed transactions.
- Support illegal goods fully, with clear illegal-goods markings in offers, audits, cargo, and transactions. Apply verified rules and allow referee overrides.
- Market searches create dated world-specific snapshots. Support repeat searches and retain search history, original inputs, effective UWP/trade codes, rolls, DMs, offers, and overrides.
- Old offers remain actionable by default. Each individual offer has an **Expired** checkbox and an optional expiration/date note; unchecked means Active. Expiring one offer disables that offer's purchase action without expiring other offers in the snapshot. Unchecking it restores eligibility, subject to normal validation.
- A snapshot may offer an optional **Expire all offers** convenience action that updates its individual offers. Any snapshot summary status is derived from those offers, not a separate conflicting expiration flag. Time passage or another search does not invent automatic expiration. Expiration changes are recorded in history and support undo.
- Preserve snapshot calculations rather than silently recalculating historical offers when current trader or world inputs change. Purchases remain subject to actual-world, remaining quantity, bank, and cargo checks.

## Commit workflow, cargo, and accounts

- Preview purchases and sales before explicit buy/sell commit actions. Browsing, calculating, or searching does not change the bank or cargo.
- A committed purchase records its cost and fees, updates the bank, reduces available offer quantity, and creates a cargo lot. Validate affordability, tonnage, and cargo capacity.
- Keep separate cargo lots even when they share a commodity. Each lot retains quantity, description, acquisition world/date, purchase price/cost basis, fees, source snapshot, and calculation audit.
- Sell selected lots or quantities without losing their individual cost bases or descriptions. Record proceeds, fees, realized RAW profit/loss, adjusted profit/loss, and remaining cargo.
- Maintain a bank/cargo ledger linking every purchase, sale, fee, delivery payout, and manual expense to its date and source action. Bank and cargo updates must succeed together.
- Allow manual port and operating expenses with an amount, date, and description; debit the bank and retain a ledger/history entry. Full automated ship economics is deferred.

## Rounding and cost basis

Round each new final posted monetary amount up to whole Credits once, or up to Cr100 when that mode is enabled (user clarification 2026-10-04). Preserve unrounded intermediate prices, percentages, and fee calculations for audit; do not repeatedly round intermediate calculations. Calculate realized profit from the posted sale proceeds, posted selling fees, and allocated recorded cost basis. Round positive adjusted profit up using the selected Credit increment. Zero and losses pass through unchanged by the profit setting.

New tonnage entries round up to whole tons as a campaign house rule. The rounding button always uses whole tons, never hundreds of tons. Preserve exact historical quantities and proportional accounting internally; updating existing quantities requires the explicit preview below.

Insured purchase value excludes fees and premiums. Insurance premiums are included in actual acquisition cost basis; claims are separate ledger credits and are not sales or subject to tax/profit reduction.

For partial lot sales, allocate the original purchase cost, applicable acquisition fees and insurance premiums proportionally to the quantity sold. Round the allocated basis down to whole Credits and retain the allocation remainder on the remaining lot. Its final sale consumes the entire remaining recorded basis, reconciling the full original cost without lost or duplicated Credits. Each lot keeps its own basis.

## Profit modes

Offer campaign settings **RAW = 100%**, **Reduced = 75%**, and **Custom = user-defined percentage**.

Preserve RAW purchase/sale percentage tables and calculations. Apply the setting **separately to the quantity sold from each cargo lot**, after allocating its recorded purchase cost (including acquisition fees), subtracting selling fees, and deducting any optional tax. Combine multiple sale lines from the same lot within one commit before applying the percentage; do not net profits and losses across different lots first.

```text
creditIncrement = 1 or 100 // selected Credit rounding setting for this commit
rawProfit = grossSaleProceeds - sellingFees - allocatedCostBasis
profitAfterTax = rawProfit - allocatedTax // zero tax when taxation is disabled
adjustedProfit = profitAfterTax > 0
    ? ceil((profitAfterTax * selectedPercentage / 100) / creditIncrement) * creditIncrement
    : profitAfterTax
profitAdjustment = adjustedProfit - profitAfterTax
bankIncreaseOnSale = grossSaleProceeds - sellingFees - allocatedTax + profitAdjustment
```

Purchase costs have already been debited at acquisition: cost basis measures profit and must not be debited again on sale. Calculate broker fees using the verified RAW fee basis before the house-rule adjustment; the adjustment does not rewrite the fee or price tables. Allocate any shared selling fee proportionally by each lot's gross sale proceeds (by quantity if all proceeds are zero), with a stable remainder allocation that preserves the total charged fee. Record each lot's share. Manual port/operating expenses remain separate ledger expenses and are not retrospectively allocated to cargo profit.

The profit-mode adjustment leaves after-tax losses and zero unchanged; tax itself may create or deepen a loss. With taxes disabled: A RAW Cr10,000 profit becomes Cr7,500 in Reduced mode; a RAW Cr10,000 loss remains a Cr10,000 loss. For two lots earning Cr100 and losing Cr100, the adjusted results are Cr75 and minus Cr100, totaling a Cr25 loss. A RAW Cr101 profit becomes Cr76 after upward whole-Credit rounding (or Cr100 in Cr100 mode).

Freight and mail payments are outside this speculative-trade house rule and receive their verified contractual payout without a profit-mode reduction.

Display RAW pre-tax profit, any tax and after-tax profit, and adjusted results separately per sold lot and in transaction totals. Preserve the percentage used on each committed sale and its explicit adjustment ledger entry; later setting changes do not rewrite prior transactions. Custom percentages must be finite and within 0–100 inclusive.

## Optional insurance and taxation

Include independent, off-by-default insurance and tax settings as specified in [OPTIONAL_RULES.md](OPTIONAL_RULES.md). Identify these as first-edition Merchant Prince adaptations in Rules & Notes. INT-007 through INT-021 record approved behavior; verify source data and raise any newly discovered ambiguity before implementing its dependent behavior.

Insurance previews coverage and premiums, links policies to cargo lots, and requires explicit referee-approved claims. Taxes use normal market value to determine taxable profit, shown separately from actual cost-based profit; post tax before applying the positive-profit percentage. Preserve policies, taxes, settings and decision revisions in ledger history, persistence, export/import and undo.

## Freight and mail

- Include freight and mail; exclude passengers.
- Automate freight wherever the Core Rulebook provides enough information: availability, relevant DMs, rolls, tonnage offered, payment due, acceptance, capacity reservation, destination obligation, delivery status, and payout on delivery.
- Permit manual roll overrides and retain the same calculation audit standard used for commodities.
- Track accepted freight/mail contracts independently from owned speculative cargo, including origin, destination, dates, space reservation where applicable, payment terms, and delivery/payout status.
- Delivery and payout require an explicit committed action at the proper actual location; browsing the destination cannot deliver a contract or pay it twice.
- Implement mail eligibility, availability, payment, and delivery from verified rules, with visible inputs and referee overrides.

## Persistence and recovery

Persist campaign state in the browser using localStorage. Provide JSON export/import covering ship/trader state, bank/cargo ledger, cargo lots, contracts, date, route, market snapshots, overrides, settings, and undo/history.

Provide undo and an inspectable action history for committed state changes, including transactions and jumps. Undo must restore dependent bank, cargo, contract, date, location, and offer state consistently. Validate imported data before replacing the campaign and handle unsupported formats or storage failures visibly.

Before an import replaces the campaign or a reset clears it, offer a JSON backup and show an explicit confirmation describing what will change. Canceling leaves the campaign intact. Import validation must finish successfully before replacement; a backup/export failure must be visible and must not silently proceed as if a backup succeeded.

Prevent concurrent browser tabs from silently overwriting campaign state. Allow only one tab to write at a time; other tabs show that the campaign is open elsewhere and may view the latest saved state. Switching the editing tab must reload the latest revision and invalidate stale previews before further commits. Apply the same protection to transactions, edits, import, reset, and undo.

## V1 acceptance checks for implementation

1. Clicking worlds and previous/next browsing leave ship location, date, bank, cargo, and contract delivery state unchanged; COMMIT JUMP changes only the intended committed travel state.
2. UWP overrides feed local trade-code derivation and new calculations; historical snapshot inputs remain preserved.
3. Generated and overridden commodity results are explainable through the per-commodity DM audit.
4. Two lots of the same commodity at different prices/descriptions survive purchases, partial sales, reload, and export/import independently.
5. Repeated market searches retain earlier offers. Expiring one offer leaves others active; optional bulk expiration, reactivation, and undo preserve individual offer state.
6. Buy/sell commits and undo reconcile bank, fees, offer quantities, cargo, and both profit results, including positive, zero, and loss cases.
7. Freight/mail reserve appropriate capacity, retain obligations, and pay once on committed delivery.
8. Illegal goods, manual expenses, campaign dates, persistence, and recovery are exercised before V1 release.
9. Fewest-jumps routes honor mandatory stop order, jump limits, and nonblocking fuel warnings; ties are reproducible and failed connections are explicit.
10. Decimal cargo quantities survive partial sales, reservations, reload, and export/import without whole-ton truncation.
11. Mixed profitable/loss-making lots use per-lot adjustment; Cr101 becomes Cr76 in Reduced mode with whole-Credit rounding (or Cr100 with Cr100 rounding); costs/fees are counted once, and freight/mail payouts are unchanged.
12. The rules dataset, source references, and worked examples are independently verified and checked into GitHub before trading-engine implementation.

13. With at least 15 cargo lots and 15 market offers, all rows and controls remain reachable on desktop and small screens; headings, counts, filters, sorting, and selected-lot previews behave as specified.

14. Opening bank/cargo setup supports an existing campaign without charging again for already-owned cargo.
15. Referee adjustments require a reason, preserve history, reconcile cost basis, and undo consistently.
16. Import/reset offers a backup and explicit confirmation; cancel or failed validation preserves current data.
17. Two tabs attempting edits cannot overwrite each other's changes; the new editing tab reloads current state before accepting a commit.

18. Rules & Notes shows accurate copyright/credits, rules sources, actual verification status and all agreed interpretation decisions, including the optional first-edition adaptations. Affected audits link to their notes, and historical snapshots retain their interpretation revisions.

19. Optional insurance and taxation start disabled, preserve their own audits and history, follow INT-007 through INT-021, and pass the source, accounting and lifecycle checks in OPTIONAL_RULES.md before release.

20. Purchase offers, cargo sale, and freight use the exact table columns and alignment specified above; headers stay aligned with rows, action widths remain consistent, and every row exposes its modifier audit. Expired offers remain readable and auditable with Buy disabled; same-commodity cargo lots retain separate descriptions and cost bases; freight stays separate from speculative cargo.

## Navigation selection refinement — 2026-10-03

Use searchable sector, subsector and world dropdowns in Find World, setup, route destinations and optional stops. Derive the hex from the chosen world. Route origin is the actual ship world and is displayed clearly. Default nearby choices to the current sector/subsector, show hexes beside world names, and provide the ten most recent selections as a browser shortcut. Changing a parent choice must invalidate its old descendants. Browse and route planning never commit travel.

Provide a numbered local-map hex grid, enabled initially, with a show/hide control. Hex labels are local to each sector; world clicks remain available through the overlay.

## Map and time refinement — 2026-10-03

Show one sector entry per name, using the fixed 1105 map era. The campaign clock is separate: default start 001-1105; elapsed searches, jumps and manual time corrections advance its Imperial date (24-hour days, 365-day years). Later campaign years do not select a different map era. Preserve old custom date labels visibly until the owner converts them.

Offer scroll-wheel map zoom plus accessible +, − and reset controls, with a closer default view and fewer empty hexes. Zoom and browsing do not mutate campaign state. Provide Use as starting world from Find World and the browsed-world panel, with explicit confirmation, a recorded reason, undo, and no implied jump/time/payment. Clear the old route and require amendments for active insurance after such a location correction.


## Ship expenses — clarification 2026-10-04

Provide a **Ship expenses** shortcut in the main navigation and in Accounts. The form uses the ship's actual location, even while browsing another world. Show a live itemized estimate, then an explicit payment confirmation with bank before/after.

- **Berthing:** use the effective starport class. Weekly rates are 1D × Cr1000 (A), × Cr500 (B), × Cr100 (C), × Cr10 (D), and zero (E/X). Explicitly roll and save the rate once per starport; retain it across visits, reloads and backups. Enter whole weeks to pay. A changed effective starport class needs a matching saved rate. Reference: Core Rulebook Update 2022, pp. 257–258.
- **Fuel:** acquire whole tons (round up); purchase refined at Cr500/ton or unrefined at Cr100/ton. A/B offer both; C/D offer unrefined. Free water collection yields unrefined fuel at any port, including E/X, when hydrographics indicate water and the atmosphere is not exotic, or accessible usable water is explicitly confirmed. Dry, unknown or exotic-fluid worlds require a referee-confirmed source and explanation through roleplay. E/X indicates no starport fuel service, not absence of natural water. Keep purchase and free collection distinct in previews and audits; allow zero-Credit collection records. Equipment/access are resolved in play; configured jump-fuel inventory is tracked as described below, while collection time remains referee-managed. Footnote the campaign ruling alongside Core Rulebook Update 2022 pp. 154, 156–157, 257–258.
- **Crew salaries:** enter the total monthly cost and whole months to pay. Remember the monthly amount after payment. Do not auto-charge when time advances. Running-cost reference: Core Rulebook Update 2022, pp. 153–154.
- **Staterooms:** enter installed low, middle and high stateroom counts (including crew and empty rooms). Monthly room rates are Cr100/Cr1,000/Cr3,000 respectively. Calculate the total from these counts. Older saves map the previous unclassified total to middle and preserve the separate low count; disclose this assumption for review. Existing payments remain unchanged.
- **Passenger and crew life support:** each actual passenger and crew member costs Cr1,000 per month, additional to room costs, regardless of booked class. Weekly refills cost one quarter of monthly charges (Cr250/person/week). Room expenses also support whole weeks or months. Rates are campaign-agreed; supply inventory is not tracked.
- **Combined payment:** use individual expense checkboxes plus Select all expenses, with independent billing periods and an itemized combined total. Validate all selected entries and total affordability before charging anything. One confirmation creates separate expense ledger entries with a shared payment identifier; one undo reverses the whole payment. Deselecting an expense excludes its fields from validation and payment. Rolling the saved berthing rate must preserve other entered fields.
- Numeric controls have visible increment/decrement arrows. Include optional notes for the billing period or supplier. Prevent negative amounts, invalid periods and unaffordable payments.
- Post each payment once as a separate operating-expense ledger entry, without changing cargo cost basis or campaign time. Preserve the calculation, location, rate/roll, periods or tons, notes and rule footnotes in a readable audit. Canceling a payment changes no bank balance. Undo restores the bank and related saved defaults.


## Map panning and area loading — 2026-10-04

The map supports mouse drag and touch drag. Movement beyond a small threshold pans the map without selecting the world under the pointer. A normal click still browses that world. Reset view restores centered 100% zoom; Current system centers the map on the ship’s actual system. Neither browsing nor panning moves the ship or changes campaign time, bank or cargo.

The old 12-parsec display boundary is removed. After panning/zooming pauses, fetch small overlapping areas around the viewport using 12-parsec requests. Debounce requests, allow at most two concurrently, discard obsolete queued requests, and reuse a bounded 32-area memory cache. Map browsing data remains separate from saved campaign and route-planning data. Route search keeps its existing 12-parsec area around each requested stop.

Render nearby visible worlds only, capped at 1,500 markers. Keep planet names visible at every zoom, scaling their font and fitting long names to hex width. Hide hex numbers below 80% zoom and the grid below 48% zoom. Show loading/failure status and allow Refresh nearby to retry. This bounds rendering and requests rather than fetching a single enormous map.

Political territory starts enabled when no browser preference exists. Remember an explicit on/off choice separately from campaign JSON, preserving it across redraws, reloads, campaign imports and resets. Read the initial preference once; rendering must not force the overlay back on. Unavailable preference storage must not prevent toggling the current view. This default change does not alter map geometry, source data, campaign state or trade calculations.


## Planet information window — 2026-10-04

Provide a Planet information button beside the viewed world's controls. Open a read-only, scrollable window showing Traveller Map M1105 data: sector/hex, subsector, allegiance, travel zone, population, decoded UWP, stars, gas giants, planetoid belts, other/total worlds, bases, nobility and resource units. Decode remarks and offer expandable importance, economics and culture details. Keep unknown data explicitly unknown; do not mistake absent counts for zero.

Show available map data immediately, refresh it from Traveller Map, and offer Retry on failure. Cache successful details for the session with a bounded 32-world cache. Ignore responses arriving after the window closes or another dialog opens. Viewing information must not change the campaign, ship location, bank, cargo or time. Distinguish published data from campaign overrides. Include a link to the official world sheet. Decoder tables are adapted from Traveller Map's Apache-2.0 source; attribution and license accompany the tables.


## Ship accommodation, actual occupants and adjustments — 2026-10-04

- Ship setup and Ship, trader & options contain installed low/middle/high stateroom counts and separate actual low/middle/high passenger and crew headcounts. Use “stateroom” consistently. Room counts include empty rooms; headcounts include only people aboard. Cabin sharing/allocation remains referee-managed. Passage classes continue to determine normal luggage, not per-person life-support price.
- Life-support refills read these actual headcounts. Paying for support cannot board passengers, change their booked class, or change cargo reservations. Preserve existing refill defaults as a starting suggestion for older campaigns, but do not silently treat them as a luggage manifest until setup is saved.
- Show the normal passenger luggage allowance, and offer Use actual total passenger luggage with an editable decimal total in tons, including zero. With no override, allowance follows actual passenger counts. An override replaces the whole allowance and persists visibly until cleared. Extra luggage is allowed only within remaining hold capacity.
- Default luggage accounting uses 0.01 t low, 0.1 t middle and 1 t high per passenger. Reference: Traveller SRD, Spacecraft Operations / Passage (https://www.traveller-srd.com/core-rules/spacecraft-operations/), which describes 10 kg, 100 kg and 1 ton allowances. Treat the decimal cargo-ton mapping as the calculator's accounting convention, not a ship-design mass-to-displacement rule. Crew baggage is not automatically added.
- Passenger luggage contributes to cargo-used totals, buying and freight capacity checks, import validation and available hold space. Display the reservation and remaining space in Cargo. Saving an impossible load must fail without changing the campaign. Editing or undoing passenger settings recalculates available space without charging the bank.
- Each stateroom class can select low/middle/high service or a custom non-negative whole-Credit monthly room rate. Middle rooms can upgrade from Cr1,000 to Cr3,000; the chosen rate replaces the room rate and is not a surcharge. People remain Cr1,000 each. Old per-person service choices no longer affect new quotes. Weekly charges are one quarter of the monthly total, rounded up only at final charge.
- Preserve room service choices, custom room rates, luggage overrides and headcounts across reload/export/import and undo. Previews, readable audits and TXT reports distinguish room counts/rates from flat per-person support and show billing periods and charges. Identify these as campaign-agreed rates; preserve historical expense snapshots.


## Upward rounding and existing-value preview — 2026-10-04

- New Credit entries and final charges round up to whole Credits by default. Ship settings offers whole-Credit or Cr100 increments. New tonnage fields have whole-ton arrows and round upward, e.g. 0.01 → 1 and 1.2 → 2. Zero stays zero. Counts, dice, DMs, identifiers, dates and percentages are not rounded to hundreds.
- Provide **Round up Credits to 100 & tons to whole** in Settings. Show every proposed before/after change before confirmation. It rounds current bank, ship cargo capacity, actual/combined luggage reservation, cargo quantities and values, offer remaining quantities and unit prices, accepted-contract quantities/payments, saved monthly costs and custom service rates. It enables Cr100 rounding for future entries and charges. Reject a rounded load exceeding capacity without changing the campaign; do not silently add capacity beyond its own upward rounding.
- Preserve original ledger transactions, original offer audits and insurance contract terms/claims. Record any bank rounding as its own balancing ledger adjustment. Record the complete current-value change list as readable history. One undo restores current balances, quantities, settings, defaults and related rounding records.
- The normal luggage allowance still derives from 10 kg low, 100 kg middle and 1 ton high; round the combined reservation upward once when new ship settings are saved or bulk rounding is applied. Do not round each small allowance separately. An explicit zero luggage override remains zero. Existing campaigns are not rewritten merely by opening the calculator.
- [R] **Rounding applied** footnotes identify the active Credit increment and whole-ton rule. Input changes and bulk previews show original and rounded values; saved history retains those pairs. Price and expense audits retain their unrounded calculation alongside the final charge. This is a campaign house rule, not a claim about published rounding rules.
- Keep exact intermediate arithmetic and proportional cost-basis/insurance allocation so partial sales and write-offs reconcile. Historical fractional insured quantities can still be claimed without expanding their insured entitlement. Do not round source data or rewrite previously recorded transactions.

### User report and campaign save files

- Provide **Export report (TXT)** in Settings and Accounts, alongside **Save campaign (JSON)**. Use **Load campaign (JSON)** for restoration.
- The UTF-8 text report is a readable summary of campaign date/location, ship and actual occupants/service levels, cargo capacity including freight and luggage, route/progress, financial totals, cargo lots, completed sales, insurance and recorded operating expenses.
- Each aboard lot labels commodity, description, quantity, retail and original purchase price per ton, actual purchase percentage and discount/markup, remaining goods value and total cost basis, original broker fee/premium when recorded. Original charges must not be presented as the remaining lot's charges after partial sales.
- Each completed sale labels quantity, sale unit price and percentage against retail, proceeds, cost basis sold, fees, taxes, profit before adjustment, historical profit setting when saved, adjustment, retained profit/loss and bank credit. Keep historical results when the current profit setting changes.
- Missing historical information is explicitly marked not recorded; never infer a commodity or profit setting from ambiguous old records. New sales retain commodity and profit percentage in their existing saved audit.
- Distinguish bank movement, realized trading result and operating result; unsold cargo is not profit. Show insurance payments separately. Report only recorded expenses, with no inferred accruals.
- Include relevant rules/rounding footnotes without raw JSON, internal IDs or dice audits. Insurance processing/location/timing stays outside scope.
- Report generation is read-only and does not modify campaign values or revision. Percentages may be rounded to two decimals for readability; stored values remain unchanged.
- JSON remains the full lossless campaign backup/restore format, including audits and undo history. TXT is not an import format.

### Player-facing ledger details

Every Accounts > Details dialog uses labeled, readable facts and explanations, never raw JSON or code. Show the recorded date/world, bank change and available calculation inputs. Sales distinguish gross proceeds, cost basis, fees, taxes, retained profit and net bank credit. Profit adjustments explain the historical retained percentage. Purchases retain price rolls and DMs with new immutable ledger snapshots so selling a lot does not erase its purchase detail. Older missing fields are explicitly identified rather than reconstructed from current quantities. Insurance, taxes, expenses and trading include relevant footnotes; no new claim processing workflow is introduced. Viewing details must not mutate campaign state.

### Readable contract and history details

- Freight/mail offer and saved-contract Audit/View must present labeled terms, origin/destination, tonnage, payment, deadline, status, delivery outcome and recorded overrides.
- Preserve readable freight DMs, traffic/count/size dice, table result and rate; mail availability dice, each mail DM, final result and container count. Refer to Core Rulebook Update 2022 pp. 239–241. Missing historical components must say not recorded.
- History Details must summarize the recorded action, date, world, notes and available event-specific information: jump duration and overrides, contract search results, contract edits, cargo additions/corrections and rounding changes. Never expose JSON, internal identifiers or generic raw-object rendering.
- Newly saved contract search history retains skill and characteristic inputs separately. Existing historical records are not rewritten.
- Read-only summaries do not alter campaign state. Full underlying data remains in JSON backups.

## Jump fuel tracking - authorized 2026-10-05

- Add whole-ton ship displacement, jump-fuel tank capacity and actual fuel aboard to ship setup/settings, independent of cargo space. All three fields must be provided together. Preserve older campaigns without guessing fuel; tracking starts after configuration.
- Use actual leg distance at 10% hull tonnage per parsec, minimum Jump-1, rounded up to whole tons. Power-plant fuel is excluded at user request.
- Fuel expenses default to the next-jump deficit where available and offer **Fuel for next jump** and **Fill tank**. Quantities stay editable. Refined/unrefined/free collection follow existing pricing and availability rules. Overfills and unaffordable combined payments must leave bank and stock unchanged.
- Committing a jump deducts available fuel once and records the formula, required amount, consumed amount, shortfall and before/after values in readable audit details. The subsequently approved campaign override warns on insufficient fuel rather than blocking travel; stock never falls below zero. Planning and previews do not consume stock. Undo restores stock and dependent campaign state atomically.
- Save/load and TXT reports retain ship size and fuel quantities. Historical payments and completed jumps are not recalculated. Manual stock corrections in settings do not charge the bank.

- Place a **Refuel** button and Refined / Unrefined / Collect water radio buttons beside Life support, with fuel aboard/capacity shown. The shortcut opens a fuel-only preview using the selected source and full-tank quantity; no automatic payment occurs. Stack the panels on narrow screens.


### Guided cargo sales
Select individual cargo lots or all cargo, then Get sale offers. Reuse a single eligible buyer directly; search only when needed. Show quoted prices and editable tonnage before the sale review. Referee prices, retail benchmarks, local bans and tax overrides are collapsed; tax overrides appear only when taxes are enabled. Review each lot’s quantity, allocated cost basis, offer per ton, net proceeds and adjusted profit, plus fees, tax, profit adjustment and resulting bank balance. Preserve price and tax dice when editing or reopening an unchanged buyer offer. Price audit, rolls, modifiers and rule footnotes remain accessible. Only confirmation posts the sale; cancellation does not reject a buyer. Explicit rejection explains the 30-day restriction.

## Optional price-percentage limits (2026-10-08)

The campaign may independently enable reduced-profit price limits, off by default, with minimum purchase 85% and maximum sale 115% of applicable base retail before broker fees. Settings use separate editable numeric inputs, step 1, whole-number bounds 0–400. Preserve user values across toggles and JSON round trips. When off, keep the existing RAW quote calculation. When on, use `max(purchaseTablePercent, minPurchasePercent)` for purchases and `min(saleTablePercent, maxSalePercent)` for sales. Apply the independent base-retail cap/illegal-price exception first, then the effective percentage, existing Credit rounding and fees. Existing positive-profit adjustment, taxes, freight/mail and referee overrides retain their behavior. Saved offers and historical records are not repriced; old campaigns default to disabled. Price % displays the effective quote percentage; audit separately records the original table percentage and both configured limits.


## Dedicated Mail controls (2026-10-08)

- Add a compact Mail card inside the existing Contracts → Freight & mail panel; keep the wider screen layout. Provide Check for mail, a clear availability outcome, containers, tons, delivery payment and whole-consignment capacity fit.
- Derive freight traffic DM and its mail band automatically from origin/destination world inputs and direct distance, excluding freight-search Effect, traffic dice and freight lot-category modifiers (INT-004 revision 2). Expand How was this calculated? to show dice and every recorded DM. Older records must label missing components rather than reconstruct them.
- Reuse Settings armed-ship, highest Naval/Scout rank and highest SOC DM fields; show their current values and an edit shortcut. Do not duplicate their storage. Separate optional manual 2D availability and 1D container inputs from automatic rolls and label entered totals in audits.
- Standalone mail checks must not call freight’s 1–6 parsec payment lookup. Keep freight generation/rates unchanged and retain existing whole-consignment acceptance, destination-only explicit delivery, single payout, reservation/release, Undo and recorded referee edits. Mail never gets a new deadline, late penalty or auto-payout.
- Keep unaccepted offers session-only. Persist accepted contracts and read-only audit history; never rebuild actionable offers from events on reload. Retain schema-1 compatibility and historical terms.


### Mail result rolls and Audit (2026-10-08)

Show recorded availability dice/total + combined mail DM = final result against 12+ directly in available/unavailable results and saved mail contract rows. Show the container die when recorded; label manual totals and missing legacy components honestly. Provide an explicit read-only Audit button for the result while preserving the detailed expansion. Show every recorded modifier, including zero, its source world/search inputs, freight-band conversion and rule reference. Snapshot new check inputs; never substitute current Settings/world values into historical audits. This is a presentation/audit extension, not a rules or accounting change.

Move Check for mail next to Manual contract in the main Freight & mail action row, with matching light-blue primary styling. Make the accepted/delivered Mail detail section collapsible with a clear reserved/paid summary, keeping its recorded roll and Audit accessible while collapsed. Collapse/reopen is a view-only session choice, not a campaign event or transaction.


## Passenger contracts extension (2026-10-09)

This supersedes the original V1 exclusion of passengers without changing existing freight/mail rules.

- Add all four paying passage classes in the existing Freight/Mail tab. Generated fares and availability cover a single reachable jump using Core Update 2022 pp. 158, 238–239. Preserve all dice, component DMs, input worlds and source-data version in audits. Unknown population data must not become a fabricated cap; exceptional over-population boarding needs a referee explanation.
- Availability is a selectable pool of people. Validate partial acceptance and the cumulative accepted count. Separate integer headcount from cargo tons. A current-session offer is required in the UI; imported/read-only History must never recreate a bookable offer.
- Before first boarding, review cabins reserved for crew/other baseline occupants and installed Low-berth capacity. Existing people and referee-managed cabin sharing remain unchanged. Support explicit High double occupancy: one standard-cost High cabin with two High-service people is Cr7,000/month. Private/shared allocation is explicit per booking; compatible shared bookings of the same class pool two places per cabin.
- Basic can use shared cabins or confirmed fitted spare space at 2 t/person. Low requires a physical installed berth, distinct from low-service awake cabins. Do not automate revival or invent staffing/mortality rules; confirm relevant Steward service and resolve Low revival in play.
- Derive active booked occupants from canonical passenger contracts, separate from manual baseline counts. Never write derived totals back into Settings. All support, billing, cargo, preview and report consumers must use the same manifest. Boarding/delivery preserves actual supplies and changes only future consumption/endurance.
- Preserve the campaign High/Middle rates and baggage overrides. New Basic/Low baggage follows 0.01 t/person before aggregate rounding. Manual total luggage, including legacy zero/custom values, remains a whole-ship override. Do not silently change old baseline frozen billing; newly booked Low passage uses Cr100/month rather than awake low-service Cr1,000.
- Explicit actual-destination delivery pays once, releases occupancy and records a separate passenger receipt. This timing is an app convention. No freight penalty, speculative tax/profit reduction or automatic passenger financial consequence applies.
- Save/export/import, history/audit and Undo retain accepted terms, count, allocation, money and source provenance. Reject malformed imports, duplicate payments and impossible capacities before replacing state. Preserve all established writer/revision/modal and jump-mulligan boundaries.

## Global planet-name search (2026-10-10)

Find World can search names across all M1105 sectors without a sector/subsector choice. Results identify Planet — Subsector — Sector — Hex, preserving repeated names as distinct locations. Real subsector names come from the sector metadata for the returned sector coordinates; unavailable names remain explicitly unavailable with the known A–P letter. Search is keyboard/mobile usable with wrapped labels, debouncing, visible loading/empty/error states, retry, a notice at the API’s 160-result cap, and stale-response protection.

Selecting a result only browses and highlights that world, at a world-level zoom with its nearby map. It must not move the ship, change the campaign origin, alter an existing route/draft, advance time, or create transactions. Close/Cancel/Escape and newer queries invalidate pending searches and selections. Existing location dropdowns, recent worlds, Current system, and the separately confirmed Use as starting world flow remain available.


## Additional close map zoom — 2026-10-10

Keep the existing 240% close view reachable and add one further ×1.2 step to 288%. Use the same bounded zoom calculation for buttons and Ctrl+wheel, including trackpad pinch events represented by Ctrl+wheel. Preserve the geographic viewport center, panning, selected browsed world, actual ship location, route and campaign state. Both normal and expanded maps retain the existing close-view labels, UWP toggle, icons and planet colors. Reset view remains centered 100%; reload retains the existing temporary-view reset behavior. No dedicated touchscreen pinch interaction is added.

## Individual world-history corrections — 2026-10-10

- World Changes filtering, counts and audit details are visible to all existing viewers; mutation uses the existing single-editor gate.
- New edits retain explicit target-world identity, a reason and immutable before/after snapshots of editable world values. Treat all eight UWP components independently even though the editor accepts one UWP string.
- Restore one recorded field as a new audited correction only when its source action remains active, no later active edit supersedes that field, the current value matches the recorded result and the preview revision is current. Preserve unrelated UWP components and world fields, previous jumps, payments, cargo, contracts and frozen quotes.
- Clearly distinguish a recorded previous value from a published default. Do not infer missing historical target/value evidence in legacy entries. Preserve existing manual World override editing and its original-UWP reference.
- Retain all original and corrective audits. No bulk reset, audit deletion, campaign-history bypass or departure-identity migration is included.
- Keep dedicated Jump Undo and History Undo subject to the existing mulligan/closed-jump rules. A protected History attempt must display an explanatory warning and perform no write; read-only controls remain disabled.
- Cancel, stale revisions, editor handoff, invalid imports, storage failure and repeated confirmation must not apply a partial or duplicate correction. Unknown or saved-but-unpublished outcomes require reload rather than a blind retry.

## Financial Dashboard (approved .41)

- Provide a separate Dashboard tab with cash balance, recorded operating result by jump/visit, cash expenses by category, and cash income by category.
- A new campaign begins at its opening bank/date. An older campaign captures its current bank/date once under the editing owner and reports only subsequent activity. Preserve that starting point across reload/import; do not reconstruct earlier activity.
- Derive all views from saved campaign records. Reuse the report's realized-trading/transport/operating-cost semantics; distinguish cash flow, capital adjustments and incomplete evidence. Do not add a second ledger or external chart dependency.
- Undo and ownership retain their existing protections. A baseline-crossing Undo must visibly reconcile the current bank without shifting the starting point or inventing profit.
- Render exact Credits in accessible tables, adapt to narrow displays, and verify source/native/browser behavior before release.

## Independent Life Support refill - approved 2026-10-15

Use the approved internal/cargo layout with Back to Overview, Audit, prominent whole LSS totals, equal-weight current/max metrics, independent internal slider and cargo quantity/step/fill controls, optional Reason and one live total. Confirm Refill performs the paid transaction; GM Adjustment records a bank-neutral inventory change. Preserve the completion-aware save owner, stale-token/revision checks, pending lock, failure recovery, receipt and Undo. Retain comfort amount/note in a collapsed section. Add only Middle/High person-rate fields to the existing Life support Settings group; do not reorganize Settings. See RULES_REVIEW for the approved tariff and fraction policy.
