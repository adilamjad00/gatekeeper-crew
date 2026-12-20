# 23 Decisions (ADR) and risks

## ADR template
```
### ADR-NNN: <title>
Date: | Status: proposed | accepted | superseded
Context:
Decision:
Consequences:
Evidence: (command output, fixture path, link)
```

### ADR-000: Own step journal on top of Omega durable runs
Date: 2026-12-20 | Status: accepted
Context: Pull-the-plug test decides finalists. Omega's checkpoint granularity is not yet verified.
Decision: Night run submitted as an Omega durable run (judge-visible Omega usage) AND every step goes through our
idempotent journal (guaranteed step-level resume).
Consequences: Slight duplication; much lower risk.

### ADR-001: Tirion headless contract
Status: proposed (fill after spike B1-B3)
Record: binary, flags, timeout unit, model flag, permission config, exit codes, JSON fields, cost fields.

### ADR-002: Omega APIs used
Status: proposed (fill after spike B4-B6)
Record: exact imports/signatures for crew, durable run, budget, tools, memory. Link the doc pages.

### ADR-003: Sonar gate strategy
Status: proposed (fill after spike B7)
Options: `branch` (preferred) vs `draft-pr`. Record whether free-plan public projects analyze `gatekeeper/**` branches.

### ADR-004: Runtime host
Status: proposed
Options: Docker (needs Tirion on Linux in container) vs host + supervise.sh vs cloud VM.
Recommendation for Night 2: cloud VM (power/internet risk at home).

## Risk register
| # | Risk | Likelihood | Impact | Mitigation |
|---|------|------------|--------|------------|
| K1 | Only ~3 days left; two nights needed | High | High | Strict plan (docs/16), feature freeze Tue 20:00, daytime fallback run Wed |
| K2 | Tirion headless output lacks cost data | Med | Med | Ledger fallback methods (docs/10) |
| K3 | Sonar branch analysis not available on free plan | Med | Med | draft-pr strategy |
| K4 | Sonar CI latency limits fixes per night | High | Low | Parallel worktrees, batch issues per file |
| K5 | Gatekeeper repo gate fails (coverage, hotspots) | Med | High (R3) | Tests per module, review hotspots, execFile |
| K6 | Power/internet outage during official run | Med | High | Cloud VM or UPS; supervisor; daytime fallback |
| K7 | Model spend overrun | Low | Med | Budget caps in crew + provider-side limits |
| K8 | Tirion not the main build tool (Claude Code used heavily) | Med | High (R1, Tirion prize) | Build in Tirion sessions; disclose others |
| K9 | Target repo has too few fixable issues | Med | Med | Pick a repo with 30+ code smells; add hotspots; dogfood repo as backup target |
| K10 | Fixes break behaviour Sonar cannot see | Med | Med | Local tests mandatory, Skeptic, small diffs, no auto-merge |
| K11 | "Faked log" suspicion | Low | Fatal | Hash chain + hourly head commits + verify-log |
| K12 | Agent asks a question at night (counts as touching) | Low | High (R7) | fail-on-ask; NEEDS_HUMAN goes to report only |
