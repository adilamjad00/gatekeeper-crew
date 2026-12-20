# 06 Tirion integration

Tirion is a free coding agent by Sonar (beta). Desktop + terminal app; macOS (Apple silicon), Linux, Windows.
Site: https://www.tirioncode.com  (docs, headless mode, MCP, model setup linked from there)

## Two roles for Tirion in this project
1. **Builder** (hackathon rule R1): main coding agent used to write this repo.
2. **Fixer** inside the crew: invoked headless per task.

## Headless flags (from tirioncode.com)
| Flag | Use |
|------|-----|
| `--prompt "<text>"` | run one prompt, no UI, exit with a readable code |
| `--prompt-permission-mode fail-on-ask` | refuse anything needing approval (no human in the loop at night) |
| `--format result-json` | print one JSON object as the result |
| `--timeout <n>` | time limit |

Other useful features: SonarQube MCP server (Tirion suggests adding it for Sonar repos), Sonar Vortex
guidelines + post-task analysis + package vuln/license checks, `/cost saving`, `/limits cap`,
41 cost-saving strategies (`/config cost-savings`), local secret masking.

## Phase 0 spike (VERIFY, write results to docs/23)
Results 2026-12-20: see ADR-001. Verified: `--timeout` is seconds, no `--model` flag (use
`--build-provider-profile` + `--build-base-model`), `-C <dir>` sets the workspace, network commands (git push,
npm install) are refused under fail-on-ask, result-json shape (fixture `test/fixtures/tirion-result-noprovider.json`).
Open items below that still need a model key: 5 (success sample, cost fields), 6 (timeout exit), 7, 8.
1. Binary name and install on Linux (`tirion --version`). Docker image feasible?
2. Exact `--timeout` unit (seconds? duration string?).
3. Model selection flag/config for headless runs (per invocation or config profile?).
4. Permission config so file edits + running `npm test` are allowed without asking,
   while `fail-on-ask` still blocks anything else. Where is the permission config file?
5. `result-json` shape: capture a sample to `test/fixtures/tirion-result-*.json`.
   Look for: success flag, summary text, files changed, token usage, cost, session id.
6. Exit codes for: success, task failed, permission refused, timeout.
7. Does headless mode run Vortex post-task analysis + fix automatically when SonarQube MCP is configured
   for the worktree? If yes, log it as a "Sonar inside Tirion" event (big for the 25 + 20 points).
8. Does headless mode honor `/limits cap` style spend caps (config key)?

## Adapter
```ts
// src/integrations/tirion/types.ts
export interface TirionRunInput {
  cwd: string; prompt: string; model?: string; timeoutSec: number; env?: Record<string,string>;
}
export interface TirionRunResult {
  exitCode: number; timedOut: boolean; durationMs: number;
  json: unknown | null;          // parsed result-json
  summary: string;
  usage?: { inputTokens?: number; outputTokens?: number; costUsd?: number }; // filled by parser if present
  stderrTail: string;
}
export interface TirionClient { run(input: TirionRunInput): Promise<TirionRunResult>; }
```
```ts
// src/integrations/tirion/cli.ts (sketch)
import { execFile } from "node:child_process";
const args = ["--prompt", input.prompt, "--prompt-permission-mode", "fail-on-ask",
              "--format", "result-json", "--timeout", String(input.timeoutSec), "-C", input.cwd,
              "--build-provider-profile", model.providerProfile, "--build-base-model", model.baseModel];
// spawn with cwd, env; collect stdout (max 5 MB), stderr tail 4 KB; kill on our own timeout + 30s grace.
```
- Parse stdout with a tolerant parser: last JSON object in stdout wins. Unknown shape -> keep raw, summary = "".
- Never put secrets in the prompt. Pass the issue data only.
- After the run: compute diff ourselves with `git diff --numstat` (trust git, not the agent's claim).

## Prompt
See docs/24-PROMPTS.md (`FIX_PROMPT`, `FIX_RETRY_PROMPT`). Key instructions to Tirion:
- Fix exactly these Sonar issues (rule key, message, file, line). Do not refactor beyond them.
- Keep public APIs. Do not touch forbidden paths. Do not change dependencies.
- Run the test command and make sure it passes.
- If the fix needs a product decision, make NO changes and reply with `NEEDS_HUMAN: <reason>`.

## Cost capture
Order of preference (docs/10): Tirion JSON usage/cost -> provider-side spend delta -> token estimate.

## Hackathon scoring tips
- Keep telemetry on. Opt in to session traces if Tirion offers it (Sonar picks "Best use of Tirion" from Tirion data).
- Show Tirion's `/cost saving` output in the demo and the ledger.
- Mention that Tirion's Vortex checks run inside the fix, then SonarQube Cloud gates the branch: two layers of Sonar.
