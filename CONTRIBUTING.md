# Contributing to Traveller Tools

## Two-strike debugging rule

1. **First fix.** Inspect the affected code and capture the original failure and expected behavior. Diagnose the cause, make a focused change and run the relevant checks. Identify a practical rollback path before making changes. Keep changes isolated and reversible where possible.
2. **Second fix.** If the same defect survives or returns, reproduce it, review the first attempt and its evidence, and reassess the root cause before changing code.
3. **After two unsuccessful fixes for the same defect, stop patching.** Record new evidence supporting the root cause and have someone independent of the proposed fix review the diagnosis and approach before a third patch. Flag a skipped step or premature third patch as soon as it is noticed. Use deeper analysis when warranted. Review unsuccessful changes and revert or isolate those that lack supporting evidence before proceeding. Preserve independently verified improvements.

## Evidence and verification

- Prioritize restoring existing functionality before expanding scope. Record unrelated improvements and new features in the project To-Do list for later consideration. Expand the current fix only when necessary to resolve the defect or explicitly approved.
- Keep a short defect history in the issue or PR with reproduction steps, attempted fixes and relevant commits, test results, and open questions. Reuse prior evidence where it still applies.
- When feasible, add a regression test that fails against the broken revision and passes with the fix. If that is not practical, record why and how the original failure was verified instead.
- Check the affected layers. An engine test does not verify a GUI failure. Where relevant, exercise the original browser interaction, check save or reload behavior, and verify the deployed version after release.
- Close the defect only when the original failure is resolved and the relevant tests and required review pass. State any remaining verification limits. Keep all existing tool-specific checks, approvals, and merge and deployment gates in place.
