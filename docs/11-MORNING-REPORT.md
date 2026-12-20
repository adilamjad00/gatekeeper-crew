# 11 Morning Report (bonus prize: Best Morning Report)

Goal: a busy lead reads it in 60 seconds and knows exactly what to do. Numbers come from data, never from the LLM.

## Outputs
1. `reports/YYYY-MM-DD.md` (committed to the gatekeeper repo)
2. `reports/YYYY-MM-DD.html` (self-contained, inline CSS, dark + light, printable; no external JS)
3. GitHub issue in the target repo: `Night Shift report YYYY-MM-DD` (markdown version)
4. Optional next level: Slack/WhatsApp/email digest via Omega handlers (recipe 63)

## Section order (fixed)
1. **Headline** (one line): `7 fixes ready to merge. $2.14 spent. 0 human input. Survived 3 crashes.`
2. **Your 10-minute to-do** (decision inbox): ordered list, each with a direct link
   - Merge these PRs (green, low risk) [links]
   - Look carefully at these (Skeptic flagged) [links + reason]
   - Decide these (needs a human) [issue link + the question + suggested options]
3. **Scoreboard** (table): verified fixes, rollbacks, needs-human, first-try pass rate, spend, cap,
   cost per verified fix, cost per merged fix (7d), hours unattended, crashes survived, longest downtime.
4. **Shipped tonight** (table): PR | Sonar rule | file | attempts | gate | cost | time to green
5. **Rolled back** (table): task | reason (guard / tests / gate condition / timeout) | what the crew learned
6. **Quality trend** (target repo): before vs after for open issues, debt (sqale_index), ratings, coverage,
   plus a 7-night sparkline (inline SVG in HTML; text arrows in MD).
7. **Spend breakdown**: by actor and by model; measurement method; Tirion `/cost saving` figure if available.
8. **Resilience**: timeline strip of the night (22:00 to 06:30) with markers for crashes, resumes,
   budget degrade, heartbeats; link to the run log + its final hash + `verify-log` command.
9. **What I learned tonight** (LLM, 3 bullets max, grounded in memory stats): e.g.
   "Rule S3776 (cognitive complexity) fails the gate 4/5 times: deprioritised."
10. **Tomorrow night's plan**: top 5 queued tasks + budget.

## Data model
```ts
interface MorningReportData {
  nightId: string; repo: string; window: { start: string; end: string; hoursUnattended: number };
  headline: string;                  // generated deterministically from numbers
  todo: { merge: PrRef[]; review: (PrRef & { reason: string })[]; decide: HumanDecision[] };
  scoreboard: Scoreboard;
  shipped: ShippedRow[]; rolledBack: RollbackRow[];
  quality: { before: Measures; after: Measures; history: { date: string; openIssues: number }[] };
  spend: { total: number; cap: number; byActor: Record<string, number>; byModel: Record<string, number>; methods: string[] };
  resilience: { crashes: number; resumes: number; longestDowntimeSec: number; events: TimelineEvent[];
                logFile: string; logHeadHash: string };
  learned: string[]; tomorrow: TaskPreview[];
}
```

## Rendering
- `src/report/build.ts` (pure: journal + ledger + measures -> data)  -> unit tested with fixtures
- `src/report/render-md.ts`, `src/report/render-html.ts` (pure string templates, no heavy deps)
- `src/report/publish.ts` (writes files, upserts GitHub issue)
- Snapshot tests for both renderers.

## Markdown template (shape)
```md
# Night Shift report, 2026-12-23
**7 fixes ready to merge. $2.14 spent. 0 human input. Survived 3 crashes.**

## Your 10-minute to-do
1. Merge: #41, #42, #44, #45, #47 (gate green, low risk)
2. Review carefully: #43 (Skeptic: changes a public function signature)
3. Decide: Sonar S1135 TODO in auth.ts asks "remove legacy login?" -> keep / remove / ticket

## Scoreboard
| Verified | Rolled back | Needs you | First-try pass | Spend / cap | $/verified | $/merged (7d) | Unattended | Crashes survived |
|---|---|---|---|---|---|---|---|---|
| 7 | 3 | 1 | 71% | $2.14 / $5.00 | $0.31 | $0.42 | 8h 12m | 3 |
...
```
Design note for HTML: one column, max-width 760px, big numbers in the scoreboard, status chips
(green/red/amber), monospace for hashes. It must look great in a screenshot: it is a demo asset.
