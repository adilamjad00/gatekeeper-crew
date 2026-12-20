# 03 Architecture

## Two repos, two SonarQube projects
| Repo | Role | SonarQube project | Gate matters for |
|------|------|-------------------|------------------|
| gatekeeper-crew (this repo) | The submission. Contains the crew. | `gatekeeper-crew` | Rule R3 (main must pass) |
| target repo (e.g. your VibeGuard / portfolio repo) | The real repo the crew maintains at night | `<target>` | Verifier: every fix must pass |

## High level
```mermaid
flowchart LR
  subgraph Host["Docker host (restart: unless-stopped)"]
    CLI["gatekeeper night"] --> NL["Night Loop (Omega durable run)"]
    NL --> J[(Step Journal<br/>.gatekeeper/journal)]
    NL --> RL[(Run Log<br/>hash-chained JSONL)]
    NL --> CREW
    subgraph CREW["Omega crew"]
      S[Scout] --> P[Planner]
      P --> F[Fixer]
      F --> V[Verifier]
      V -->|green| SH[Shipper]
      V -->|red, retry left| F
      V -->|red, no retry| RB[Rollback]
      SH --> SK[Skeptic*]
      R[Reporter]
    end
  end
  S -- issues, hotspots, measures --> SQ[(SonarQube Cloud API)]
  F -- headless --> T[Tirion CLI<br/>in git worktree]
  T -- SonarQube MCP / Vortex --> SQ
  F -- push branch --> GH[(GitHub target repo)]
  GH -- Actions scan --> SQ
  V -- gate status --> SQ
  SH -- PR + labels --> GH
  R -- issue --> GH
  NL --> L[Cost Ledger]
  R --> L
```
`*` Skeptic is next level (docs/18).

## The night loop
```
nightRun = journal.loadOrCreate(today)
log(run_start | run_resume)
while now < windowEnd or hoursRun < minRunHours:
    if killSwitch(): break
    if budget.exhausted(): log(budget_exhausted); sleepUntilWindowEnd with heartbeats; break
    cycle = nextCycle()
    step SCOUT(cycle)          -> snapshot of open issues (stored)
    step PLAN(cycle)           -> queue of tasks (stored)
    for task in queue (parallel up to N worktrees):
        step PREPARE(task)     -> worktree + branch gatekeeper/<night>/<task>
        step FIX(task, attempt)-> Tirion headless, diff captured
        step GUARD(task)       -> limits: files, lines, forbidden paths
        step LOCAL_CHECK(task) -> install/test/lint/typecheck
        step PUSH(task)
        step VERIFY(task)      -> wait for Sonar analysis, read gate + new issues
        if red and retries left: step FIX(task, attempt+1) with Sonar feedback
        step SHIP(task) or ROLLBACK(task)
        step LEDGER(task)
    heartbeat between tasks
step REPORT(night)            -> markdown, html, GitHub issue
log(run_end)
```
Every `step` call = journal lookup first. Completed steps return their stored output (no re-execution).

## Component responsibilities
| Component | Path | Responsibility |
|-----------|------|----------------|
| CLI | src/cli.ts | commands: doctor, night, resume, report, verify-log, kill |
| Config | src/config | load YAML + env, zod validate, mask secrets |
| Night loop | src/night | window, cycles, heartbeats, kill switch, budget checks |
| Durable | src/durable | journal, step(), idempotency keys, chaos |
| Run log | src/runlog | JSONL hash chain, pretty mirror, verify |
| Crew | src/crew | Omega app, agents, crew wiring, prompts |
| Integrations | src/integrations/{tirion,sonar,github,git} | thin adapters behind interfaces |
| Ledger | src/ledger | spend capture, price table, metrics |
| Report | src/report | build data model, render md/html, publish issue |

## Concurrency
- Default 2 parallel worktrees (config). Each task owns its worktree and branch. Shared state (journal,
  ledger, log) writes go through a single in-process queue (no file races).
- Sonar analyses are the bottleneck (CI 2 to 5 min). While one task waits on VERIFY, another fixes.

## Deployment
- `docker compose up -d` with `restart: unless-stopped` and a healthcheck reading the last heartbeat age.
- Volumes: `.gatekeeper/` (journal, worktrees), `runs/`, `reports/`.
- Tirion must be installed in the image (Linux build) or the crew runs on the host via `npm run night`
  under a supervisor loop (`scripts/supervise.sh`: restart on exit). VERIFY Tirion Linux install in Phase 0.

## Security posture
- Fine-grained GitHub token scoped to the target repo only.
- Forbidden paths and no dependency changes by default.
- Tirion `fail-on-ask`: agent cannot escalate to the human mid-night.
- Secrets masked in logs. execFile only. No auto-merge.
