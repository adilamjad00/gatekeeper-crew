# 17 Progress tracker (0 to 100%)

How to use: tick `[x]` when done (code + tests + CI green). Each category has a weight.
Category % = ticked / total in that category. Overall % = sum(category % x weight).
Update the summary table after each session.

## Summary
| # | Category | Weight | Done | Total | Category % | Contribution |
|---|----------|--------|------|-------|------------|--------------|
| A | Setup and compliance | 8 | 8 | 12 | 67% | 5.3 |
| B | Spikes and decisions | 6 | 6 | 8 | 75% | 4.5 |
| C | Foundations | 8 | 1 | 10 | 10% | 0.8 |
| D | Integrations | 10 | 0 | 12 | 0% | 0.0 |
| E | Crew and pipeline | 16 | 0 | 14 | 0% | 0.0 |
| F | Durability and resume | 12 | 0 | 10 | 0% | 0.0 |
| G | Ledger | 6 | 0 | 7 | 0% | 0.0 |
| H | Morning Report | 8 | 0 | 10 | 0% | 0.0 |
| I | Overnight runs | 10 | 0 | 8 | 0% | 0.0 |
| J | Next level | 8 | 0 | 12 | 0% | 0.0 |
| K | Submission | 8 | 0 | 12 | 0% | 0.0 |
|   | **Overall** | **100** | | | | **10.6%** |

Milestones: 25% = foundations + integrations · 50% = first real green PR · 70% = night 1 done ·
85% = report + next level · 100% = submitted.

## A. Setup and compliance (8)
- [ ] A1 Registered on WeMakeDevs (all team members)
- [x] A2 Starred github.com/future-agi/omega
- [x] A3 Node >= 22.18, Tirion installed, Omega CLI installed
- [x] A4 Public repo created during hackathon, MIT license, this kit committed
- [x] A5 TypeScript, eslint, vitest + lcov configured
- [x] A6 CI workflow green on main
- [x] A7 SonarQube Cloud project (gatekeeper) with Automatic Analysis off, gate green on main
- [x] A8 Target repo chosen (own, real, has tests), baseline tests green
- [ ] A9 Target repo Sonar project + workflow, issues visible via API
- [ ] A10 Fine-grained GitHub token for target, Sonar token, model keys in `.env`
- [ ] A11 Tirion configured with SonarQube MCP for this repo (builder role)
- [x] A12 README "AI tools used" section honest and current

## B. Spikes and decisions (6)
- [ ] B1 Tirion headless: flags, exit codes, timeout unit verified
- [x] B2 Tirion result-json fixtures saved; usage/cost fields known
- [x] B3 Tirion permission config allows edits + tests under fail-on-ask
- [x] B4 Omega crew minimal example running
- [x] B5 Omega durable run kill + resume behaviour recorded
- [ ] B6 Omega budget + custom tool + memory verified
- [x] B7 Sonar gate strategy decided (branch or draft-pr)
- [x] B8 ADR-001..004 written in docs/23

## C. Foundations (8)
- [ ] C1 Config schema + loader + env overrides
- [x] C2 Secret masking
- [ ] C3 Atomic write, retry, exec wrapper, clock, hash utils
- [ ] C4 Run log: hash-chained JSONL append
- [ ] C5 Run log: pretty mirror
- [ ] C6 verify-log command (detect tamper, gaps, summary)
- [ ] C7 Journal store (atomic)
- [ ] C8 step() with skip / re-enter / fail semantics
- [ ] C9 NightState persistence
- [ ] C10 CLI skeleton (doctor, night, resume, report, verify-log, kill)

## D. Integrations (10)
- [ ] D1 Sonar: issues search (+ pagination, branch/PR)
- [ ] D2 Sonar: hotspots, measures, rule details
- [ ] D3 Sonar: waitForAnalysis + gate status
- [ ] D4 Sonar: retries/backoff, fake + fixture tests
- [ ] D5 Git: base clone + fetch, worktree add/remove/prune
- [ ] D6 Git: diff numstat, commit, push force-with-lease
- [ ] D7 GitHub: PR find/create/ready/close, labels
- [ ] D8 GitHub: branch delete, issue upsert, list gatekeeper PRs
- [ ] D9 Tirion: runner (execFile, timeout, output caps)
- [ ] D10 Tirion: tolerant result parser + NEEDS_HUMAN detection
- [ ] D11 All fakes implemented
- [ ] D12 doctor command complete

## E. Crew and pipeline (16)
- [ ] E1 Omega app + providers + models from config
- [ ] E2 defineCrew wiring (Planner, Reporter, Skeptic slots)
- [ ] E3 Scout snapshot (filters, dedupe vs open PRs and tonight's attempts)
- [ ] E4 Planner agent + zod-validated output
- [ ] E5 Planner deterministic post-filter + fallback ranking
- [ ] E6 PREPARE step (worktree + branch)
- [ ] E7 FIX step (Tirion) with prompt from docs/24
- [ ] E8 GUARD step (limits, forbidden paths, deps, deleted tests)
- [ ] E9 LOCAL_CHECK step
- [ ] E10 PUSH + VERIFY steps (strategy from B7), green definition
- [ ] E11 Gate-informed retry (attempt 2)
- [ ] E12 SHIP + ROLLBACK steps (idempotent)
- [ ] E13 Night loop: window, cycles, heartbeats, parallel worktrees, budget stop, kill switch
- [ ] E14 First REAL green PR on target repo via `night --once`

## F. Durability and resume (12)
- [ ] F1 Night run submitted as Omega durable run; worker resumes
- [ ] F2 Auto-resume on start + `resume` command
- [ ] F3 Idempotency rules for every step (docs/05 table) implemented
- [ ] F4 Chaos mode (rate, cap, logs chaos_kill)
- [ ] F5 Supervisor script (restart on exit, backoff)
- [ ] F6 Docker image + compose with restart policy + healthcheck (or documented host mode)
- [ ] F7 Unit tests for step() semantics
- [ ] F8 Pull-the-plug integration test (20 random SIGKILLs, same end state)
- [ ] F9 Manual pull-the-plug on real target recorded (clip)
- [ ] F10 README 3-command reproduction works on a clean clone

## G. Ledger (6)
- [ ] G1 Ledger store (append + upsert by id)
- [ ] G2 Capture: Tirion JSON / Omega / delta / estimate with method tag
- [ ] G3 Price table for used models
- [ ] G4 Budget enforcement + degrade to cheap models
- [ ] G5 Metrics: $/verified, $/merged (7d), waste ratio, first-try pass rate
- [ ] G6 Merge feedback scan (merged / closed / open)
- [ ] G7 Ledger unit tests

## H. Morning Report (8)
- [ ] H1 build.ts (pure) from journal + ledger + measures
- [ ] H2 Headline + to-do (decision inbox)
- [ ] H3 Scoreboard + shipped + rolled back tables
- [ ] H4 Quality trend before/after (+ sparkline in HTML)
- [ ] H5 Spend breakdown + methods
- [ ] H6 Resilience timeline + log hash + verify command
- [ ] H7 "What I learned tonight" (LLM, grounded) + tomorrow's plan
- [ ] H8 render-md + render-html (beautiful, self-contained) + snapshot tests
- [ ] H9 Publish: files + GitHub issue upsert
- [ ] H10 `report --refresh-merges`

## I. Overnight runs (10)
- [ ] I1 Night 1 dry run started (chaos on), untouched
- [ ] I2 Night 1 triaged; top failures fixed
- [ ] I3 Night 2 official run started 21:30, chaos on, budget $5
- [ ] I4 Official run >= 6.5h, zero human contact
- [ ] I5 Official log verified (verify-log OK), committed to runs/official/
- [ ] I6 Official morning report committed + issue posted
- [ ] I7 >= 5 verified PRs on target repo from official run
- [ ] I8 Some PRs merged by you (real) and merge feedback reflected

## J. Next level (8)  (docs/18)
- [ ] J1 NL-1 Escalation ladder
- [ ] J2 NL-2 Skeptic reviewer
- [ ] J3 NL-3 Learned rule memory feeding Planner
- [ ] J4 NL-4 Decision inbox with options
- [ ] J5 NL-5 PR provenance footer
- [ ] J6 NL-6 Hourly log-hash commits
- [ ] J7 NL-7 Kill switch via repo label
- [ ] J8 NL-8 Dogfooding on own repo
- [ ] J9 NL-9 Hotspot reviewer mode
- [ ] J10 NL-10 Night timeline HTML (resilience strip)
- [ ] J11 NL-11 Omega Studio screenshot + crew graph in README
- [ ] J12 NL-12 Delivery to Slack/WhatsApp/email (optional)

## K. Submission (8)
- [ ] K1 Feature freeze, CI + gate green on main
- [ ] K2 README final (demo, Sonar link, log link, reproduce, AI tools used)
- [ ] K3 Demo video <= 3 min with live pull-the-plug
- [ ] K4 Video uploaded (YouTube unlisted or Loom), link in README
- [ ] K5 SonarQube Cloud project link (public) ready
- [ ] K6 Run log link (runs/official) ready
- [ ] K7 X post with tags (Sonar, Future AGI, WeMakeDevs), mentions Night Shift
- [ ] K8 LinkedIn post with tags
- [ ] K9 Tirion + Omega feedback form submitted
- [ ] K10 Submission form filled with all links
- [ ] K11 Confirmation screenshot saved
- [ ] K12 Submitted before 20:00 PKT Dec 23

## Session log
| Date/time PKT | Done | Overall % | Notes |
|---------------|------|-----------|-------|
| | | 0% | Kit created |
| 2026-12-20 17:50 | Node 22.24, Tirion 0.5.0.983, Omega CLI 1.8.3; Omega starred; public repo + scaffold (TS 6.0, vitest 5, eslint 10, mask module); VibeGuard chosen as target (97 tests green, Sonar workflow PR #2); spikes: ADR-001..004 | 8.6% | Blocked on: Sonar org (OSS plan) + SONAR_TOKEN secrets, model keys for live Tirion/budget spikes, hackathon registration |
| 2026-12-20 18:45 | Sonar live: gatekeeper main gate OK (A6, A7); VibeGuard draft PR #3 analysed, gate OK; org is on the FREE plan, branch analysis blocked, draft-pr confirmed (ADR-003). Omega spend budget verified pre-call (ADR-002). Tirion result-json cost fields recorded from a real provider run (B2, ADR-001) | 10.6% | Open: Tirion successful fix run blocked by `ANTHROPIC_BASE_URL=localhost:20128` in the PowerShell profile; timeout exit (B1); model-driven Omega tool call (B6); merge VibeGuard PR #2 (A9) |
