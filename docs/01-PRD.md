# 01 PRD: Gatekeeper Crew

## One-liner
An overnight crew that turns SonarQube findings into verified, gate-green pull requests, and hands you a
receipt in the morning: what shipped, what it cost, what needs you.

## Problem
- Tech debt in real repos grows faster than teams pay it down. SonarQube lists hundreds of issues nobody touches.
- AI coding agents can fix many of these, but teams do not trust unattended agents:
  1. They break things (no verification).
  2. They spend unpredictably (no budget).
  3. They die halfway and leave a mess (no durability).
  4. Nobody knows what happened (no evidence).

## Solution
Gatekeeper Crew answers each trust gap:
| Trust gap | Answer |
|-----------|--------|
| Breaks things | Every fix: local tests + SonarQube quality gate on its branch. PR only when green. |
| Unpredictable spend | Night budget, per-task budget, degradation to cheaper models, cost per fix in report |
| Dies halfway | Step journal + Omega durable run store + restart policy. Kill it anytime, it resumes. |
| No evidence | Hash-chained run log, PR provenance footer, Morning Report |

## Users
- Primary: platform engineers / tech leads of small and mid teams on GitHub + SonarQube.
- Secondary: solo maintainers of OSS repos with a backlog of code smells.

## Core user story
"At 22:00 the crew starts. I sleep. At 07:00 I open one GitHub issue: 7 PRs ready (all gates green),
3 attempts rolled back with reasons, 2 decisions for me, $2.14 spent, $0.31 per verified fix.
I merge 6 PRs in 10 minutes."

## Scope (hackathon MVP, must ship)
- M1 Scout: pull open issues (+ hotspots) from SonarQube Cloud for the target project.
- M2 Planner: rank and filter into a work queue under limits and budget (Omega agent + deterministic rules).
- M3 Fixer: Tirion headless in an isolated git worktree per task.
- M4 Local check: install/test/lint/typecheck commands from config; revert if red.
- M5 Verifier: SonarQube quality gate on the fix branch (or draft PR). Green = ship, red = 1 informed retry, then rollback.
- M6 Shipper: open PR (or promote draft) with provenance footer and labels.
- M7 Durability: step journal, idempotent steps, resume command, pull-the-plug proof.
- M8 Night loop: run continuously for the night window (6.5h+), heartbeat logs, re-scan cycles.
- M9 Run log: JSONL, hash-chained, human-readable mirror.
- M10 Cost ledger: spend per task and per night; cost per verified fix.
- M11 Morning Report: Markdown + HTML + GitHub issue.
- M12 Docker compose deploy with restart policy.

## Next level (see docs/18-NEXT-LEVEL.md)
Chaos mode, escalation ladder, Skeptic reviewer, merge feedback loop (cost per merged fix),
learned memory, decision inbox, verify-log CLI, kill switch, dogfooding.

## Non-goals
- Multi-repo fleet, web dashboard with auth, auto-merge to main, dependency upgrades (unless Vortex-checked, optional).
- Fixing issues that need product decisions (those go to "Decisions for a human").

## Success metrics (shown in demo + report)
- Hours unattended (target >= 6.5h), crashes survived (target >= 3 with chaos mode)
- Verified fixes per night (target >= 5), gate pass rate on first attempt, rollback count
- Cost per verified fix and per merged fix, budget adherence (never above cap)
- Quality delta on target repo: open issues before vs after, ratings, debt minutes

## Constraints
- Deadline: Dec 23 2026, 11:29 PM PKT. Two overnight runs needed (dry + official).
- Node >= 22.18, TypeScript. Free tiers: Tirion beta, Omega OSS, SonarQube Cloud for public projects.
- Model costs paid by the builder: keep night budget small (about $5).
