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
Date: 2026-12-20 | Status: accepted for the CLI contract; live fix behaviour still to verify (needs a model key)
Context: the Fixer runs Tirion headless per task (docs/06). Spike on Windows 10, Tirion 0.5.0.983.
Decision (verified on this machine unless marked "docs"):
- Binary `tirion` (Windows: `%LOCALAPPDATA%\Programs\tirion\tirion.exe`). Install: official `install.ps1` / `install.sh`
  from github.com/tirioncode/tirion; the installer checks SHA-256 and SonarSource signatures.
- Invocation: `tirion --prompt <text> --prompt-permission-mode fail-on-ask --format result-json --timeout <seconds> -C <worktree>`.
  `--timeout` is in SECONDS (docs) and includes post-answer waits; expiry exits 143 (docs).
- No `--model` flag. Model per run: `--build-provider-profile <profile>` + `--build-base-model <model>`
  (env `TIRION_BUILD_PROVIDER_PROFILE`, `TIRION_BUILD_BASE_MODEL`); `--reasoning-effort`, `--max-model-requests N`.
  So `models.tirionFixer` must become `{ providerProfile, baseModel }`.
- Provider keys: `tirion auth set <provider>`, or an environment source selected in the provider profile
  (`ANTHROPIC_API_KEY`/`TIRION_ANTHROPIC_KEY`, `OPENROUTER_API_KEY`/`TIRION_OPENROUTER_KEY`). Setting the env var alone is not enough.
- Permissions under default `workspace` access (`tirion permissions check shell -- ...`):
  `npm test` allow, `git commit` allow, `git push` ASK (network), `npm install` ASK (network).
  With `fail-on-ask`, an ask is refused and the run exits 1 (`permission_fail`, docs). Consequence: Tirion can neither push
  nor change dependencies (good), and PREPARE must run `npm ci` in the worktree BEFORE FIX; the fix prompt must say
  "do not run network commands".
- result-json (verified, no-provider case, `test/fixtures/tirion-result-noprovider.json`): one object with `schema_version`,
  `outcome.status`, `exit_code`, `exit_classification`, `tools{calls,successes,errors,denials}`,
  `permissions{mode,auto_approved,denied}`, `usage{}`, `model_steps`, `sandbox_degraded`, `approval_bypass`, `error`.
  On success (docs): `final_text`, `session_id`, `usage.turn`, `usage.session`.
- result-json with a configured provider (verified, `test/fixtures/tirion-result-provider-unreachable.json`) adds
  `session_id`, `provider`, `configured_model`, and the cost fields: `usage.turn` and `usage.session` each carry
  `input_tokens`, `output_tokens`, `reasoning_output_tokens`, `cached_input_tokens`, `cache_write_input_tokens` and
  `estimated_usd_micros` (null when no model step ran); `usage.pricing_status[]` gives the rate source and
  `accounting_available`. So cost per fix = `usage.session.estimated_usd_micros / 1e6`; no ledger fallback needed when
  `accounting_available` is true.
- A provider that refuses the connection before any step exits 1 with `exit_classification: failure`, not 75.
- Tirion honours `ANTHROPIC_BASE_URL` from the environment. The dev box's PowerShell profile points it at a local router
  (`localhost:20128`), so the Fixer adapter must pass an explicit environment (base URL unset or the real API) and never
  inherit the shell's. Tirion appends `/messages` to it: `https://api.anthropic.com` gives a bodiless 404, the value must
  be `https://api.anthropic.com/v1` (verified: that reached the API and returned `authentication_error`).
- Exit codes (docs; 1 verified): 0 completed, 1 failed/stopped short/permission refusal, 2 bad flags, 3 unknown session,
  75 provider connection lost (safe to rerun), 130/143 signal or timeout. `exit_classification` values: success, incomplete,
  failure, permission_fail, structured_output_invalid, budget_cap, connection_lost, cancelled.
- Spend cap: `[limits] session_cost_cap_usd` in settings (docs); no headless flag. Use settings + our own timeout.
- Vortex / SonarQube MCP: `tirion vortex setup --cloud eu --organization <org> --project <key>` reading the Sonar token from
  stdin, or env `TIRION_VORTEX_TOKEN`, `TIRION_VORTEX_ORGANIZATION`, `TIRION_VORTEX_PROJECT` (docs).
Consequences:
- Parser must tolerate a UTF-8 BOM (PowerShell redirection added one) and keep raw JSON when fields are missing.
- `tirion doctor` on Windows 10 reported the sandbox took ~293 s to start once (restricted-token tier; the full process
  container needs Windows 11 24H2). Measure per-run latency in the live spike; it argues for a Linux host (ADR-004).
- When launched from the Claude desktop app, TIRION_HOME resolves to the app's virtualised LocalCache; from a normal
  terminal it is the real `%LOCALAPPDATA%\Tirion`. Configure providers from a normal terminal. Verified: a key stored with
  `tirion auth set anthropic` is listed by `tirion auth list` in the app's Terminal panel but not from its agent shell.
Still to verify: a successful fix run (final_text, non-null usage), timeout exit, NEEDS_HUMAN path, Vortex in headless.
Evidence: `test/fixtures/tirion-result-noprovider.json`; `tirion --help`; `tirion permissions check`; tirioncode.com/reference/automate/headless/.

### ADR-002: Omega APIs used
Date: 2026-12-20 | Status: accepted (spend budget verified pre-call; a billed call's settled cost not yet seen)
Context: spike with `@future-agi/omega-core` 1.8.3 on Node 22.24, keyless, built-in `echo` model.
Decision (each verified by running it unless marked "docs"):
- Package `@future-agi/omega-core`. Omega's own docs write imports as `@omega/core`: that is the monorepo-internal name;
  never install `@omega/*` from npm. All names below are exported by `@future-agi/omega-core`.
- Crew: `defineCrew({ app, tasks })`, task `{ id, agent, description, expectedOutput, context?, outputSchema?, maxRetries?,
  guardrail?, asyncExecution? }`; `{placeholders}` filled from `crew.kickoff(inputs)`; result `{ output, tasks }`.
  `outputSchema` + `guardrail` fit the Planner (validated JSON, retry with feedback). Crews keep no resume state.
- App and agents: `createOmega({ providers, agents, memory?, spendBudget? })`, `agent({ id, name, instructions, model?, tools?, memory? })`,
  providers via `createProviderFromModel("vendor:model")`. `app.run(input, { userId })`, `app.runJson(...)`.
- Durable runs: `new DurableRunController({ runtime: app.runtime, store: new FileDurableRunStore(path) })` (options object,
  not positional), `controller.submit(agentSpec, { input })`, `new DurableRunWorker({ controller, workerId, recoverStaleAfterMs })`.run().
  VERIFIED across processes: process A submitted + claimed a run, then SIGKILLed itself; a plain worker found nothing
  (`dispatched 0`); a worker with `recoverStaleAfterMs` requeued and finished it (`succeeded`).
  Recovery is at-least-once and resumes after the latest saved tool turn (docs), so our step journal (ADR-000) stays
  the source of truth for side effects. `runOmegaDurableTaskEpoch` (journaled steps, docs) is an option for later.
- Tools: `tool({ name, description, inputSchema, annotations, execute })` attaches to an agent (verified accepted;
  `echo` does not call tools, so a model-driven tool call is not yet verified).
- Memory: `memory.put({ scope, ownerId?, content, tags, importance })` + agent `memory: { enabled, scopes, topK }` →
  `result.memoriesRecalled`. VERIFIED with `InMemoryMemoryStore`. `FileMemoryStore` FAILS on Windows: EPERM creating a
  symlink lock (needs Developer Mode/admin). Use `InMemoryMemoryStore` + `exportSnapshot`/`restoreSnapshot` persisted with
  our atomic write, or FileMemoryStore on Linux.
- Budgets: `spendBudget: { maxRunUsd, priceTable: { "<vendor:model>": { inputPerMillionUsd, outputPerMillionUsd } } }`
  on `runAgent`/`createOmega`; `createSpendBudgetLedger` shares one budget; refusals throw `OmegaSpendBudgetExceededError`
  (docs). Omega ships prices for Vertex only, so we must pass a price table. VERIFIED on `anthropic:claude-haiku-5-5`
  with no API key: `maxRunUsd: 0.000001` + a price entry → `OmegaSpendBudgetExceededError` `{dimension:"usd",
  limit:0.000001, projected:0.000389}` before any network call (trace `model.spend_budget.blocked`); a model missing from
  `priceTable` → refused (`projected: 0`); a cap with room → `model.spend_budget.reserved` then the call went out and
  failed only on the missing key (`ModelProviderHttpError`). The budget is checked pre-call, so a refused step costs nothing.
- After those runs the Node process did not exit on its own (still running at 90 s). The night runner must call
  `process.exit` after shutdown, and the supervisor must not rely on natural exit.
Consequences: docs/08 sketch corrected. Night run = one durable run per night + our journal per step.
Evidence: spike script kept out of the repo (scratch); results quoted here; docs at github.com/future-agi/omega
`docs/public-docs/orchestration/{durable-runs,crew}.md`, `production/cost-and-budgets.md`, `components/tools.md`.

### ADR-003: Sonar gate strategy
Date: 2026-12-20 | Status: accepted, verified live (draft-pr; branch analysis blocked on the Free plan)
Context: the Verifier needs a gate result for every fix before a PR is reviewable.
Findings (SonarSource docs, subscription plans and branch/PR analysis pages):
- Free plan: "Only main branch analysis"; PR analysis "only if the target branch is the main branch".
- OSS plan (public repos with an OSI licence; both repos are MIT): unlimited branch and PR analysis.
- Short-lived branches and PRs: only new-code conditions apply, new code = changes vs the target branch.
  Coverage and duplication conditions are ignored until new code has at least 20 lines (default "fudge factor").
- Default long-lived pattern `(branch|release)-.*`, so `gatekeeper/<date>/<task>` branches are short-lived (deleted after 30 days idle).
- Web API checked anonymously against a public project: `project_branches/list`, `qualitygates/project_status?branch=`,
  `issues/search?types=CODE_SMELL,BUG&resolved=false`, `hotspots/search` respond; `ce/activity` requires a token.
Decision: when creating the SonarQube Cloud org, choose the OSS plan. Default `gateStrategy: draft-pr` (works on Free
and OSS: the draft PR targets main, and "a PR leaves draft only when the gate is green"). Switch to `branch` only after the
live spike shows a `gatekeeper/**` branch analysed on the OSS plan.
Consequences: the target workflow already runs on `pull_request` (incl. `ready_for_review`) and on `gatekeeper/**` pushes.
Use `qualitygates/project_status?pullRequest=<n>` and poll `ce/activity` with the token.
Live spike (2026-12-20, VibeGuard, fix for `typescript:S2871` on `gatekeeper/spike/1`, draft PR adilamjad00/VibeGuard#3):
- The `adilamjad00` org is on the FREE plan (not OSS as planned): the branch shows in `project_branches/list` as SHORT
  with no status, and `qualitygates/project_status?branch=gatekeeper/spike/1` returns "Organization is not allowed to
  access data from non main branches." So `gateStrategy: branch` is unavailable; `draft-pr` stays the default.
- The draft PR WAS analysed (PRs into main are allowed on Free): `qualitygates/project_status?pullRequest=3` → `OK`
  with new-code conditions (`new_reliability_rating`, `new_security_rating`, `new_maintainability_rating`,
  `new_coverage` 100.0 vs 80, `new_duplicated_lines_density`). CI push + PR runs took ~3 min each, incl. the full test suite.
- PR analysis reports NEW issues only. `issues/search?pullRequest=3` returns 0 for open, resolved and closed: it cannot
  show that the targeted pre-existing issue is gone. That only shows on main after merge.
Consequence: the Verifier's PR gate proves "no new problems, coverage on new code OK", not "issue X fixed". The Verifier
must also check the target issue locally (re-run the rule on the changed file, e.g. Tirion's SonarQube MCP / an
analyzer run in the worktree) and the report must label fixes "verified on PR" vs "confirmed on main after merge".
Push-triggered `gatekeeper/**` analysis is wasted CI on Free; drop that trigger from the target workflow unless the org
moves to the OSS plan.

### ADR-004: Runtime host
Date: 2026-12-20 | Status: proposed
Context: Tirion has Windows and Linux builds (x86_64, ARM64). The dev box is Windows 10 (19045), where Tirion's sandbox
falls back to the restricted-token tier and took ~293 s to start in `tirion doctor`; `FileMemoryStore` needs symlinks.
The official run needs 6.5h+ with no power or network loss.
Options: (a) this Windows PC + `scripts/supervise.sh` under Git Bash; (b) Docker on this PC (Tirion Linux build in the image);
(c) a small Linux cloud VM with host mode + supervise.sh or docker compose.
Recommendation: (c) Linux VM for Night 2 (power/network risk, sandbox start time, symlinks). Night 1 dry run may use (a)
to keep moving. Decide after measuring headless run latency in the live Tirion spike.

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
