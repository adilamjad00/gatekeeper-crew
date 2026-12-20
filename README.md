# Gatekeeper Crew

> Go to sleep with tech debt. Wake up to green PRs and a receipt.

Gatekeeper Crew is an overnight maintenance crew for your GitHub repo, built on **Omega** (agents),
**Tirion** (fixes) and **SonarQube Cloud** (verification).

Every night it:
1. **Scouts** open SonarQube issues and security hotspots in your repo.
2. **Plans** a safe, ranked work queue inside a hard budget.
3. **Fixes** each item with Tirion, headless, in an isolated git worktree.
4. **Verifies** each fix: local tests, then the SonarQube quality gate on the branch.
5. **Ships** a PR only when the gate is green. Red fixes get one informed retry, then a clean rollback.
6. **Reports** at sunrise: shipped PRs, rollbacks, decisions for a human, quality trend,
   and **cost per verified fix / cost per merged fix**.

It survives crashes. Kill it at any moment and it resumes from the last saved step.
Chaos mode kills it on purpose during the night to prove the point.

## Demo
- Video (3 min): TODO
- Official 6h+ run log: `runs/official/` (hash chained, verify with `npm run dev -- verify-log`)
- Sample Morning Report: `reports/` TODO
- SonarQube Cloud (this repo): TODO link

## How it works
See `docs/03-ARCHITECTURE.md`.

```
Omega crew:  Scout -> Planner -> [ Fixer(Tirion) -> Verifier(SonarQube) -> Shipper ]* -> Reporter
Durability:  step journal + Omega durable run store + docker restart policy
Evidence:    hash-chained run log + morning report + PR provenance footer
```

## Quick start
```bash
git clone <this repo> && cd gatekeeper-crew
cp .env.example .env            # fill tokens
cp gatekeeper.config.example.yaml gatekeeper.config.yaml
npm install
npm run dev -- doctor
npm run dev -- night --once     # one cycle
docker compose up -d            # the real overnight run
```

## Pull-the-plug test
```bash
npm run dev -- night &          # start
kill -9 %1                      # pull the plug mid-job
npm run dev -- resume           # resumes from the last completed step
```

## AI tools used
- **Tirion** (Sonar): primary coding agent used to build this project. Also the fixer inside the crew.
- **Omega** (Future AGI): runs all agents.
- **SonarQube Cloud**: quality gate for this repo and the verifier inside the crew.
- Claude Code (Anthropic): planning docs, the initial project scaffold (package, CI, first module), Phase 0 spikes, and review. Secondary tool. <!-- keep honest, edit as needed -->

## License
MIT
