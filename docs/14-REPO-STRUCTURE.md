# 14 Repo structure

```
gatekeeper-crew/
├─ src/
│  ├─ cli.ts                     # commander-style arg parsing: doctor|night|resume|report|verify-log|kill
│  ├─ types.ts
│  ├─ config/ { schema.ts, load.ts }
│  ├─ util/ { mask.ts, retry.ts, clock.ts, hash.ts, exec.ts, atomic.ts }
│  ├─ runlog/ { runlog.ts, verify.ts, pretty.ts }
│  ├─ durable/ { journal.ts, step.ts, chaos.ts, state.ts }
│  ├─ night/ { loop.ts, window.ts, heartbeat.ts, killswitch.ts }
│  ├─ crew/
│  │  ├─ omega.ts                # createOmega, providers, models
│  │  ├─ crew.ts                 # defineCrew wiring
│  │  ├─ scout.ts  planner.ts  fixer.ts  guard.ts  localcheck.ts  verifier.ts  shipper.ts  rollback.ts  skeptic.ts  reporter.ts
│  │  ├─ pipeline.ts             # runs one task through FIX..SHIP with step()
│  │  ├─ memory.ts               # rule stats via Omega memory (fallback json)
│  │  └─ prompts.ts              # templates from docs/24
│  ├─ integrations/
│  │  ├─ tirion/ { types.ts, cli.ts, parse.ts, fake.ts }
│  │  ├─ sonar/  { types.ts, http.ts, fake.ts }
│  │  ├─ github/ { types.ts, octokit.ts, fake.ts }
│  │  └─ git/    { worktree.ts, diff.ts, fake.ts }
│  ├─ ledger/ { ledger.ts, prices.ts, metrics.ts }
│  └─ report/ { build.ts, render-md.ts, render-html.ts, publish.ts }
├─ test/
│  ├─ unit/**                    # mirrors src
│  ├─ integration/ { night-fake.test.ts, pull-the-plug.test.ts }
│  └─ fixtures/ { sonar-*.json, tirion-result-*.json, journal-*.json }
├─ scripts/ { supervise.sh, record-official-run.sh }
├─ docker/ { Dockerfile, compose.yml }
├─ runs/official/                # committed evidence of the 6h+ run
├─ reports/                      # committed morning reports
├─ docs/                         # this kit
├─ templates/target-repo/        # workflow + sonar props for the target repo
├─ .github/workflows/ci.yml
├─ CLAUDE.md  AGENTS.md  README.md  LICENSE
├─ .env.example  gatekeeper.config.example.yaml  sonar-project.properties
├─ package.json  tsconfig.json  vitest.config.ts  eslint.config.js
```

## package.json scripts (target)
```json
{
  "type": "module",
  "engines": { "node": ">=22.18" },
  "scripts": {
    "dev": "tsx src/cli.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/cli.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "night": "tsx src/cli.ts night",
    "doctor": "tsx src/cli.ts doctor"
  }
}
```
Dependencies (install latest, pin after spike): `@future-agi/omega-core`, `@octokit/rest`, `zod`, `yaml`.
Dev: `typescript`, `tsx`, `vitest`, `@vitest/coverage-v8`, `eslint`, `typescript-eslint`, `@types/node`.

vitest coverage: provider v8, reporters `["text","lcov"]`, reportsDirectory `coverage`.

## Module rules
- `integrations/*` = the only place with network/process I/O. Each has a `fake.ts` for tests.
- `crew/*` logic receives clients via a `Deps` object (dependency injection), never imports real clients.
- `cli.ts` builds real Deps; tests build fake Deps.
