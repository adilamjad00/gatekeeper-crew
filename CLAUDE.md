# CLAUDE.md : Gatekeeper Crew

Read this file first, then `AGENTS.md`, then `docs/00-INDEX.md`.

## What you are building
Gatekeeper Crew is an overnight maintenance crew for a real GitHub repo.
An Omega crew finds tech debt (from SonarQube Cloud), Tirion fixes each item headlessly,
SonarQube verifies every fix, and a PR becomes reviewable only when the quality gate is green.
At the end of the night a Morning Report shows what shipped, what was rolled back, what needs a human,
and the cost per verified and per merged fix.

Built for the WeMakeDevs Night Shift hackathon (deadline: Wed Dec 23 2026, 11:59 PM IST = 11:29 PM PKT).

## Hard rules (from the hackathon, never break these)
1. Tirion must be the MAIN tool used to build this project. Other AI tools (Claude Code included) are allowed
   but must be listed in README "AI tools used". See `docs/02-HACKATHON-COMPLIANCE.md`.
2. Omega must run the agents. Tirion + SonarQube + Omega must all be used. Using one tool only = cannot win.
3. Main branch of THIS repo must pass the SonarQube Cloud quality gate. Never weaken the gate,
   never add exclusions to dodge coverage. Write tests with every module.
4. Public repo, open-source license, README, no committed secrets.
5. The agents must run unattended for 6+ hours with a real log. No faked logs, no staged demos.
6. Pull-the-plug: kill the process mid-job, restart, it must resume from the last saved step.

## How to work in this repo
- Follow `docs/16-IMPLEMENTATION-PLAN.md` phase by phase.
- After finishing any checklist item, tick it in `docs/17-PROGRESS.md` and update the percentage.
- Record any design change in `docs/23-DECISIONS-AND-RISKS.md` (ADR style).
- Phase 0 contains SPIKES. Several API details (Tirion JSON output fields, Omega step/budget APIs,
  SonarQube Cloud branch analysis on the free plan) must be verified before coding against them.
  Write findings into `docs/23-DECISIONS-AND-RISKS.md` and adjust the integration docs.
- Omega docs are available to Claude Code as an MCP server (from the Omega repo README):
  `claude mcp add --transport stdio --scope user omega-docs -- node "$PWD/scripts/docs/mcp/server.mjs" --auto-build`
  (run from a clone of github.com/future-agi/omega). Use it instead of guessing Omega APIs.

## Stack
- Node.js >= 22.18, TypeScript (strict), ESM, `tsx` for dev, `tsup` or `tsc` for build
- `@future-agi/omega-core` (+ `omega-sdk`, `omega-memory` if needed). Never install `@omega/*`.
- Tirion CLI (headless `--prompt` mode)
- SonarQube Cloud Web API + GitHub Actions analysis
- `@octokit/rest` for GitHub, git CLI via `execFile` (never `exec` with a shell string)
- `zod` for config validation, `yaml` for config parsing
- `vitest` + `@vitest/coverage-v8` (lcov) for tests
- Docker + compose (restart policy) for the overnight run

## Commands (target state)
```
npm run dev -- doctor          # check env, tools, tokens, Sonar + GitHub access
npm run dev -- night           # run one overnight window (the real thing)
npm run dev -- night --once    # one cycle only, for testing
npm run dev -- resume          # resume the latest unfinished night run
npm run dev -- report <runId>  # rebuild the morning report
npm run dev -- verify-log <file> # verify hash chain of a run log
npm test                       # vitest with coverage
npm run lint && npm run typecheck
```

## Code conventions
- Every external call (Tirion, Sonar, GitHub, git, LLM) goes through a thin adapter in `src/integrations/*`
  behind an interface, so tests use fakes. Keep adapters tiny; keep logic in pure functions.
- Every step of the night is a named, idempotent step recorded in the journal (`docs/05-DURABILITY.md`).
- Every meaningful event goes to the run log (`docs/05-DURABILITY.md`, hash chained JSONL).
- No `any`. No shell strings. No secrets in logs (mask tokens).
- Small PRs into this repo too: keep main green at all times.
