# Kickoff prompt (paste into Tirion first, or Claude Code)

```
You are building Gatekeeper Crew for the WeMakeDevs Night Shift hackathon.
Read CLAUDE.md, AGENTS.md, then docs/00-INDEX.md. Then read docs/16-IMPLEMENTATION-PLAN.md and docs/17-PROGRESS.md.

Start with Phase 0 steps 4 and 5 (project scaffold + CI + vitest with lcov) so main is green in SonarQube Cloud.
Then run the spikes in Phase 0 (docs/06, docs/08, docs/07) and record results as ADR-001..004 in docs/23.
Do not write integration code against unverified APIs.

Rules:
- One checklist item at a time. Each item: code + tests + npm test green. Then tick docs/17 and update the % table.
- execFile only, no shell strings. No secrets in code or logs. Keep the SonarQube quality gate green.
- If a doc is wrong after verification, fix the doc in the same commit.
Tell me what you will do first, then do it.
```

## Prompt for each later session
```
Continue Gatekeeper Crew. Read docs/17-PROGRESS.md and docs/23-DECISIONS-AND-RISKS.md.
Pick the next unticked item in the current phase of docs/16. Build it with tests, tick it, update the %.
```
