# Gatekeeper Crew: documentation index

| # | File | Purpose | Read when |
|---|------|---------|-----------|
| 01 | 01-PRD.md | Product requirements, scope, non-goals, success metrics | First |
| 02 | 02-HACKATHON-COMPLIANCE.md | Rules and judging criteria mapped to features | First |
| 03 | 03-ARCHITECTURE.md | System design, components, data flow, diagrams | Before coding |
| 04 | 04-AGENTS-SPEC.md | Each crew agent: role, inputs, outputs, tools, failure modes | Phase 3 |
| 05 | 05-DURABILITY.md | Step journal, idempotency, resume, chaos mode, hash-chained run log | Phase 1 + 4 |
| 06 | 06-TIRION-INTEGRATION.md | Headless Tirion runner, permissions, JSON parsing, cost | Phase 2 |
| 07 | 07-SONARQUBE-INTEGRATION.md | Sonar API, gate strategies, CI setup, two projects | Phase 0 + 2 |
| 08 | 08-OMEGA-INTEGRATION.md | createOmega, crew, durable runs, budgets, memory | Phase 0 + 3 |
| 09 | 09-GITHUB-INTEGRATION.md | Worktrees, branches, PRs, labels, provenance footer | Phase 2 |
| 10 | 10-COST-LEDGER.md | Spend capture, cost per verified/merged fix | Phase 5 |
| 11 | 11-MORNING-REPORT.md | Report spec + template (bonus prize) | Phase 5 |
| 12 | 12-DATA-MODEL.md | TypeScript types, journal + ledger schema | Phase 1 |
| 13 | 13-CONFIG-AND-ENV.md | Config schema, env vars, tokens and scopes | Phase 1 |
| 14 | 14-REPO-STRUCTURE.md | Folder layout and module responsibilities | Phase 1 |
| 15 | 15-TESTING-AND-QUALITY-GATE.md | Test strategy, fakes, keeping the gate green | Always |
| 16 | 16-IMPLEMENTATION-PLAN.md | Phase-by-phase plan with timeline | Always |
| 17 | 17-PROGRESS.md | Weighted checklist, 0 to 100% | Always (update it) |
| 18 | 18-NEXT-LEVEL.md | Advanced features that win, ranked by score impact | Phase 6 |
| 19 | 19-OVERNIGHT-RUNBOOK.md | How to run the official 6h+ unattended run | Night 1 + 2 |
| 20 | 20-DEMO-SCRIPT.md | 3-minute video script, shot list | Phase 7 |
| 21 | 21-SUBMISSION-CHECKLIST.md | Everything to submit, with deadline | Phase 7 |
| 22 | 22-SOCIAL-POSTS.md | X + LinkedIn drafts (bonus prize) | Phase 7 |
| 23 | 23-DECISIONS-AND-RISKS.md | ADR log, spike results, risk register | Always (update it) |
| 24 | 24-PROMPTS.md | Prompt templates for Tirion and Omega agents | Phase 3 |
| - | KICKOFF-PROMPT.md | First prompt to paste into Tirion or Claude Code | Now |

Root files: `CLAUDE.md`, `AGENTS.md`, `README.md`, `.env.example`, `gatekeeper.config.example.yaml`,
`sonar-project.properties`, `.github/workflows/ci.yml`, `templates/target-repo/*`.

Timeline anchor (PKT, UTC+5):
- Now: Sun Dec 20, afternoon
- Night 1 dry run: Mon Dec 21 22:00 to Tue Dec 22 06:30
- Night 2 official run: Tue Dec 22 21:30 to Wed Dec 23 05:30
- Submit by Wed Dec 23 20:00 (hard deadline 23:29 PKT)
