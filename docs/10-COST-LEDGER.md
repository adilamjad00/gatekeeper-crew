# 10 Cost ledger

The headline metric: **cost per merged fix**. It ties directly to "would a real team leave it running".

## Definitions
- `nightSpend` = all model spend tonight: Planner + Skeptic + Reporter (Omega) + every Tirion attempt,
  including failed attempts and rollbacks. Honest accounting: failures are part of the cost.
- `verifiedFixes` = PRs opened (or promoted) with a green gate tonight.
- `costPerVerifiedFix` = nightSpend / verifiedFixes  (available at 06:30)
- `mergedFixes(window)` = gatekeeper PRs merged by humans (checked next night via GitHub).
- `costPerMergedFix` = spend of nights whose PRs were merged / merged PRs. Shown as rolling 7-day value.
  For the hackathon demo: merge some PRs in the morning, run `gatekeeper report --refresh-merges`.
- `wasteRatio` = spend on rolled-back attempts / nightSpend.
- `firstTryPassRate` = tasks green on attempt 1 / tasks attempted.

## Spend capture (priority order, per call)
1. **Tirion JSON** usage/cost fields (if present after Phase 0 spike).
2. **Omega budget/usage API** for Omega agents.
3. **Provider spend delta**: e.g. OpenRouter key usage before/after a call (only valid when calls are
   serialized; mark as `method: "delta"`). VERIFY OpenRouter key endpoint.
4. **Token estimate**: tokens x price table (`src/ledger/prices.ts`, per model, USD per 1M tokens, editable).
Every ledger entry records `method` so the report can say how numbers were measured.

## Ledger entry
```ts
interface LedgerEntry {
  id: string;              // attemptId or agentCallId
  nightId: string;
  taskId?: string;
  actor: "tirion" | "planner" | "skeptic" | "reporter" | "other";
  model: string;
  inputTokens?: number; outputTokens?: number;
  costUsd: number;
  method: "tirion-json" | "omega" | "delta" | "estimate";
  outcome?: "verified" | "rolled_back" | "needs_human" | "pending";
  ts: string;
}
```
Stored in `.gatekeeper/ledger/<nightId>.jsonl` (append, upsert by id on read).

## Budget enforcement
- Before each task: `if spent + perTaskUsd > nightUsd -> stop starting new tasks`.
- After `degradeAtPercent`: Fixer uses `tirionFixerCheap`; Skeptic skipped; log `budget_degrade`.
- Tirion per-run cap via its limits feature if headless supports it (spike), else timeout as a proxy.
- When budget is exhausted before the window ends: keep heartbeating (rule R6) and run cheap
  deterministic work only (merge-feedback scan, measures refresh). Never exceed the cap.

## Report section (example)
```
Spend tonight      $2.14 / $5.00 cap   (Tirion $1.86, Omega agents $0.28)
Verified fixes     7     -> $0.31 per verified fix
Merged (7 days)    11    -> $0.42 per merged fix
Waste (rollbacks)  14%   First-try pass rate 71%
Tirion savings     /cost saving reported $0.53 saved
```
