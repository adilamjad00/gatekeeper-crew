# 04 Agents spec

All agents live in one Omega app (`createOmega`) and the LLM-backed ones are wired with `defineCrew`
(docs/08). Deterministic logic stays in plain TypeScript; LLM agents get only the judgement calls.
This keeps cost low and the system testable.

## Scout (deterministic + Sonar)
- Input: cycle number, config.selection
- Calls: Sonar `issues/search`, `hotspots/search`, `measures/component`
- Output: `ScoutSnapshot { issues[], hotspots[], measures, fetchedAt }` (stored in journal)
- Rules: skip issues on forbidden paths, skip rules on denylist, skip issues already attempted tonight
  (journal) or with an open gatekeeper PR (GitHub search by label).
- Failure: Sonar 5xx -> retry with backoff (3x), then log `scout_failed` and sleep one heartbeat.

## Planner (Omega agent, cheap model)
- Input: ScoutSnapshot, memory of rule stats (pass rate, avg cost per rule), budget left, limits
- Task: group issues into fix tasks (same file + same rule can batch, max 3 issues/task),
  rank by (severity weight x predicted pass rate) / predicted cost, and classify:
  - `auto`: safe to attempt
  - `human`: needs a product/design decision -> goes to "Decisions for a human"
  - `skip`: too risky (large blast radius, forbidden path, generated code)
- Output (JSON, zod validated): `Plan { tasks: Task[], decisions: HumanDecision[], rationale }`
- Guardrail: deterministic post-filter enforces limits even if the LLM ignores them.
- Fallback: if LLM output is invalid twice, use deterministic ranking only (log `planner_fallback`).

## Fixer (Tirion headless)
- Input: Task, worktree path, attempt number, previous Sonar failure details (on retry)
- Runs: `tirion --prompt <prompt> --prompt-permission-mode fail-on-ask --format result-json --timeout <sec>`
  with cwd = worktree (docs/06)
- Output: `FixResult { ok, summary, filesChanged, linesChanged, diffPath, cost?, tokens?, raw }`
- Model: config.models.tirionFixer, or tirionFixerCheap after degradeAtPercent.
- Failure: non-zero exit, timeout, or empty diff -> attempt failed, reason recorded.

## Guard (deterministic)
- Checks diff against limits: files, lines, forbidden paths, dependency files, deleted tests.
- Red -> rollback with reason `guard_violation:<detail>`.

## Local check (deterministic)
- Runs config install/test/lint/typecheck in the worktree (execFile, timeout).
- Red -> if retries left, retry FIX with failing output tail; else rollback.

## Verifier (Sonar)
- Push branch, wait for analysis (docs/07), read quality gate + new issues on the branch/PR.
- Green when: gate status OK AND the targeted issue keys are gone or resolved AND no new issues of severity >= MAJOR.
- Red -> pass Sonar details (failed conditions, new issues with rule + message + line) to FIX retry.

## Shipper
- `branch` strategy: open PR to baseBranch with provenance footer + labels `gatekeeper`, `gate:green`.
- `draft-pr` strategy: mark draft PR ready for review + labels.
- Never merges.

## Rollback
- Delete remote branch, close draft PR if any, remove worktree, record reason. Clean state is the goal.

## Skeptic (next level, Omega agent, mid model)
- Reviews the final diff for semantic risk Sonar cannot see (behaviour change, public API change).
- Output: `approve | flag(reason)`. Flagged PRs ship with label `needs-careful-review` and appear in the report.

## Reporter (Omega agent for prose + deterministic data)
- Builds `MorningReportData` deterministically from journal + ledger + Sonar measures.
- LLM writes only the 3-line TL;DR and the "what I learned tonight" paragraph. Numbers never come from the LLM.
- Publishes: reports/YYYY-MM-DD.md + .html, GitHub issue in target repo, updates memory.

## Agent contracts summary
| Agent | LLM? | Model | Budget share |
|-------|------|-------|--------------|
| Scout | no | - | 0 |
| Planner | yes | cheap | ~5% |
| Fixer | Tirion | strong -> cheap | ~85% |
| Skeptic | yes | mid | ~7% |
| Reporter | yes | cheap | ~3% |
