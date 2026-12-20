# 18 Next level: features that win

Ranked by (judging points gained) / (hours to build). Build top-down after the MVP works end to end.
Column "Scores" maps to the 100-point rubric: T = Tirion+Sonar (25), O = Omega (25), W = work together (20),
R = real team would run it (20), D = demo (10), MR = Morning Report bonus.

| ID | Feature | Scores | Hours | Why it wins |
|----|---------|--------|-------|-------------|
| NL-0 | Chaos mode (core, docs/05) | R, D | 2 | Pull-the-plug is proven 3+ times in the real log before judges try it |
| NL-1 | Escalation ladder | T, W, R | 2 | Cheap model first; on gate red, retry with strong model + Sonar details. Lowers $/fix, shows Sonar driving decisions |
| NL-2 | Skeptic reviewer (Omega agent) | O, W, R | 2 | Catches semantic risks Sonar cannot see; Omega debate/handoff pattern |
| NL-3 | Learned rule memory | O, W, MR | 3 | Omega memory stores per-rule pass rate + cost; Planner predicts; report says what it learned. The crew gets better every night |
| NL-4 | Decision inbox | R, MR | 2 | Items needing a human come with a question + options; the report becomes a 10-minute to-do |
| NL-5 | PR provenance footer | T, R | 1 | Every PR carries model, cost, gate link, log hash: auditability |
| NL-6 | Hourly log-hash commits | R, D | 1 | Public timestamped proof the log was not faked (disqualification risk answered) |
| NL-7 | Kill switch (STOP file + repo label) | R | 1 | Team can pause the crew from GitHub; safety story |
| NL-8 | Dogfooding | T, D | 2 | A second config runs the crew on the gatekeeper repo itself: "the crew maintains its own code" |
| NL-9 | Hotspot reviewer mode | T, W | 2 | For security hotspots, Tirion proposes fix or a "safe" justification; humans approve in the report |
| NL-10 | Night timeline strip | MR, D | 2 | Visual 22:00 to 06:30 bar with crashes, resumes, ships: the money shot for the video |
| NL-11 | Omega Studio crew graph | O, D | 0.5 | Screenshot for README and video |
| NL-12 | Delivery to Slack/WhatsApp/email | MR | 2 | Omega handlers (recipe 63) push the headline at 07:00 |
| NL-13 | Blast-radius score | R | 1.5 | Per PR: files touched x fan-in (import count). Low-risk PRs listed first in "Merge these" |
| NL-14 | Two-layer Sonar | T, W | 1 | Tirion Vortex analysis inside the fix + SonarQube Cloud gate on the branch; report shows both |
| NL-15 | Budget forecasting | R, MR | 1 | At 22:00 the crew predicts tonight's spend and fixes from memory stats; report compares forecast vs actual |
| NL-16 | Replay mode | D | 2 | `gatekeeper replay <nightId>` animates the run log in the terminal for the video (speed x600) |

## Details for the top five

### NL-1 Escalation ladder
```
attempt 1: tirionFixerCheap
  gate red or tests red -> attempt 2: tirionFixer (strong) + Sonar conditions + new issues + test tail
  red again -> rollback, memory.recordFailure(rule, reason)
after degradeAtPercent: ladder capped at the cheap model
```
Ledger shows savings vs "always strong" baseline (estimate from price table).

### NL-2 Skeptic
Input: diff, rule, issue message, Sonar result. Prompt in docs/24. Output JSON `{verdict, reason}`.
Flag -> label `needs-careful-review` and report "Review carefully". Never blocks shipping alone (Sonar is the gate);
it changes how the human reviews. Skip when budget degraded.

### NL-3 Learned rule memory
After each task: upsert `RuleStats` (Omega memory record with tags `[rule:<key>]`).
Planner prompt includes top stats; deterministic ranking uses `predictedPassRate` and `avgCostUsd`.
Report "What I learned tonight" bullets come from stat changes, e.g. pass rate dropped below 30% -> deprioritised.

### NL-6 Hourly log-hash commits
Every hour during the night, commit `runs/heads/<nightId>.txt` (append: ISO time + seq + hash) to the
gatekeeper repo via GitHub API. GitHub's commit timestamps anchor the log. `verify-log` cross-checks heads.
Use a separate token scoped to the gatekeeper repo only (or commit from host git).

### NL-8 Dogfooding
`gatekeeper.config.self.yaml` targets the gatekeeper repo. Run one short session (not the official one).
Video line: "It even fixed its own code smells. Here's PR #12."

## Things that look shiny but skip for the hackathon
- Web dashboard with auth, multi-repo fleet, Kubernetes operator, fine-tuning, vector DBs.
- Auto-merge. Judges from SRE backgrounds will see it as unsafe.

## Post-hackathon (startup path, LeanLoop tie-in)
- GitHub App install flow, multi-repo, team budgets, weekly ROI email, cost per merged fix benchmark
  across models, hosted runners. Pricing: per repo per month.
