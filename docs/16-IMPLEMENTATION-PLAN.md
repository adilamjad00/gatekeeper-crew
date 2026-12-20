# 16 Implementation plan

Times in PKT (UTC+5). Hard deadline Wed Dec 23 23:29 PKT. Target submit: Wed Dec 23 20:00.
Each phase ends with: `npm test` green, CI + Sonar gate green on main, docs/17 ticked.
Build with Tirion as the main agent (rule R1).

## Phase 0: Setup and spikes (Sun Dec 20, 17:00 to 23:00)
Goal: every external dependency proven, decisions recorded.
1. Register on WeMakeDevs (every team member). Star github.com/future-agi/omega (draw).
2. Install Node 22.18+, Tirion, Omega CLI. Configure one cheap + one strong model provider.
3. Create PUBLIC repo `gatekeeper-crew` (today's date proves "started during hackathon"). Copy this kit in. MIT license.
4. `npm init`, TypeScript strict, vitest with lcov, eslint. One trivial module + test. CI green.
5. SonarQube Cloud: import gatekeeper-crew, disable Automatic Analysis, add SONAR_TOKEN secret, gate green on main.
6. Pick the TARGET repo (your own, real, has tests and some Sonar issues; e.g. VibeGuard). Add
   `templates/target-repo/*`, import into Sonar, confirm main analysis + issue list. Make baseline tests green.
7. SPIKE Tirion headless (docs/06 list). Save fixtures. Record in docs/23.
8. SPIKE Omega (docs/08 list): crew, durable run + kill/resume, budget, tool, memory. Record in docs/23.
9. SPIKE Sonar gate strategy: push a test branch `gatekeeper/spike/1` with a tiny fix; does Sonar analyze it?
   Decide `branch` vs `draft-pr`. Record in docs/23.
Exit: docs/23 has ADR-001..004 filled; CI green.

## Phase 1: Foundations (Sun Dec 20 23:00 to Mon Dec 21 04:00, or morning)
1. `config/` schema + load + mask. Tests.
2. `util/` atomic write, retry, exec (execFile wrapper with timeout), clock, hash.
3. `runlog/` hash-chained JSONL + pretty mirror + verify. Tests (tamper detection).
4. `durable/` journal + step() + state. Tests (skip done, re-enter started).
5. `cli.ts` with `doctor` (partial), `verify-log`.

## Phase 2: Integrations (Mon Dec 21 09:00 to 13:00)
1. `integrations/sonar` http client + fake + fixture tests.
2. `integrations/git` worktree, diff numstat, push force-with-lease + fake.
3. `integrations/github` octokit adapter + fake.
4. `integrations/tirion` cli runner + tolerant parser + fake.
5. `doctor` complete (docs/13 checks).

## Phase 3: Crew (Mon Dec 21 13:00 to 19:00)
1. `crew/omega.ts` app + providers. `crew/crew.ts` defineCrew with Planner, Reporter (Skeptic later).
2. Scout (deterministic) -> Planner (Omega agent + deterministic post-filter + fallback).
3. Pipeline: PREPARE -> FIX -> GUARD -> LOCAL_CHECK -> PUSH -> VERIFY -> SHIP/ROLLBACK -> LEDGER, all via step().
4. Gate-informed retry (attempt 2 gets Sonar conditions + new issues + test output tail).
5. Night loop: window, cycles, heartbeats, budget stop, kill switch, Omega durable run submission.
6. Integration test with fakes over a 6.5h fake clock.
7. Live: `night --once` on target repo. At least 1 real green PR. Celebrate, then fix what broke.

## Phase 4: Durability proof (Mon Dec 21 19:00 to 21:30)
1. Resume command + automatic resume on start.
2. Chaos mode + supervisor (`scripts/supervise.sh`; docker compose if Tirion runs in container).
3. Pull-the-plug integration test (20 random SIGKILLs, identical end state).
4. Manual pull-the-plug on real target with `night --once`. Record a screen clip (demo asset).

## NIGHT 1 DRY RUN (Mon Dec 21 22:00 to Tue Dec 22 06:30)
`GATEKEEPER_CHAOS=1`, budget $3. Use `docs/19-OVERNIGHT-RUNBOOK.md`. Do NOT touch it. Sleep.

## Phase 5: Ledger + Morning Report (Tue Dec 22 08:00 to 13:00)
1. Triage night 1: read log, verify-log, list failures -> fix the top 3.
2. Ledger: capture methods, metrics, budget degrade.
3. Report: build data -> md -> html -> GitHub issue. Snapshot tests. Make the HTML beautiful.
4. Merge a few night-1 PRs by hand (real), run `report --refresh-merges` to show cost per merged fix.

## Phase 6: Next level (Tue Dec 22 13:00 to 20:00), pick in this order (docs/18)
1. NL-1 Escalation ladder + NL-2 Skeptic
2. NL-3 Learned rule memory (Omega memory) feeding Planner + "What I learned tonight"
3. NL-4 Decision inbox polish + NL-5 PR provenance footer
4. NL-6 Hourly log-hash commits (public timestamp proof)
5. NL-8 Dogfooding: also point a second config at the gatekeeper repo itself (optional)
6. README with architecture image + Omega Studio screenshot
Freeze features at 20:00. Full test pass. CI green.

## NIGHT 2 OFFICIAL RUN (Tue Dec 22 21:30 to Wed Dec 23 05:30+)
Chaos ON, budget $5, `runs/official/`. Runbook docs/19. Zero human contact (answering an agent = touching it).

## Phase 7: Ship (Wed Dec 23 07:00 to 20:00)
1. verify-log on the official log; commit log + report to `runs/official/` and `reports/`.
2. Record demo video (docs/20), <= 3 minutes, includes live pull-the-plug.
3. README final: demo link, Sonar link, log link, reproduce steps, AI tools used.
4. Social posts (docs/22) on X + LinkedIn with tags. Copy links.
5. Feedback form for Tirion + Omega.
6. Submit (docs/21). Screenshot the confirmation. Buffer until 23:29.

## Fallbacks
- Night 1 failed badly -> fix during Tue, run the official run Tue night as planned.
- Night 2 failed -> run a daytime official run Wed 07:00 to 13:30 (still 6.5h, still before deadline), video afternoon.
- Sonar branch analysis unavailable -> `draft-pr` strategy (docs/07).
- Omega durable API unclear -> rely on our journal for resume, still submit night run via Omega and document.
- Tirion cannot run in Docker -> host + `scripts/supervise.sh`.
