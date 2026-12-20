# 08 Omega integration

Omega (Future AGI): Apache-2.0, TypeScript-first framework for long-running agents and agent teams.
Repo: https://github.com/future-agi/omega  Docs: https://docs.futureagi.com/docs/omega/
Requires Node >= 22.18. Packages: `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`.
WARNING: never install `@omega/*` packages from npm.

Use the Omega docs MCP server in Claude Code (see CLAUDE.md). Do not guess APIs: VERIFY each one below.

## Verified API surface (spike 2026-12-20, omega-core 1.8.3, see ADR-002)
```ts
import {
  agent, createOmega, createProviderFromModel, defineCrew,
  DurableRunController, DurableRunWorker, FileDurableRunStore,
  FileMemoryStore, InMemoryMemoryStore, runAgent, tool,
} from "@future-agi/omega-core";

// agent
const planner = agent({ id: "planner", name: "Planner", instructions: PLANNER_PROMPT, model: plannerModel });

// app
const app = createOmega({ providers: [createProviderFromModel(model)], agents: [planner, reporter, skeptic],
                         memory, spendBudget: { maxRunUsd, priceTable } });

// crew: tasks have id, agent, description with {placeholders}, expectedOutput, optional context: [taskIds]
const crew = defineCrew({ app, tasks: [{ id: "plan", agent: "planner", description: "Plan {repo}", expectedOutput: "JSON plan",
                                          outputSchema, guardrail }] });
const result = await crew.kickoff({ repo }); // { output, tasks }

// durable runs
const store = new FileDurableRunStore(/* path under .gatekeeper/omega */);
const controller = new DurableRunController({ runtime: app.runtime, store });
await controller.submit(nightAgentSpec, { input: "night-run:" + nightId });
const worker = new DurableRunWorker({ controller, workerId: "gk-" + hostname, recoverStaleAfterMs });
await worker.run(); // a SIGKILLed claim is requeued and finished by a worker with recoverStaleAfterMs

// memory
// FileMemoryStore needs symlinks (EPERM on Windows without Developer Mode): use InMemoryMemoryStore + exportSnapshot/restoreSnapshot there
const memory = new InMemoryMemoryStore();
await memory.put({ scope: "global", content, tags: ["rule:S1854"], importance: 0.7 });
const out = await app.run(input, { userId }); // agent has memory: { enabled: true, scopes: ["global"], topK: 3 }; out.memoriesRecalled
```
Models use `vendor:model` strings, 33 providers (OpenRouter, Anthropic, OpenAI, Ollama, ...).

## Docs to read in the Omega repo (Phase 0)
- `durability.md`, `cost-and-budgets.md`, `living-agents.md` (schedules/wakeups), `tool-forge.md`, `mcp-server.md`
- `docs/public-docs/concepts/multi-agent-patterns.md`, `docs/public-docs/reference/cli.md`
- Cookbook `examples/cookbook/`: 39 crash recovery, 41 nightly agents, 45 triage handoffs,
  46 planner/solver/verifier team, 52 supervising CLI subagents, 54 CI release gate, 12 approval-gated ops agent.
  Recipe 52 and 46 are the closest blueprint for this project. Recipe 54 is close to the Verifier.

## How Gatekeeper uses Omega (target design)
| Omega feature | Use in Gatekeeper | Judge-visible evidence |
|---------------|-------------------|------------------------|
| `agent` + `defineCrew` | Planner, Skeptic, Reporter as crew members; Fixer + Verifier as tool-backed members (Tirion/Sonar wrapped as Omega tools if the API allows, else as crew tasks that call our adapters) | crew definition file, Studio graph screenshot |
| Durable runs | The night run is a durable run; worker resumes it after restart | log `omega_run_resumed` |
| Schedules / living agents | Wake at 22:00 PKT nightly (fallback: docker cron) | config + log |
| Shared budgets | Night budget enforced by Omega for LLM agents; Tirion spend added via our ledger | report budget section |
| Memory | Per-rule stats (attempts, pass rate, avg cost, common failure) feed the Planner; "lessons" from rollbacks | report "What I learned tonight" |
| Studio / TUI | Screenshot of the crew graph for README + video | README image |

## Wrapping Tirion and Sonar as Omega tools (preferred if supported)
If Omega supports custom tools on agents (tool-forge / tool definitions), expose:
- `run_tirion_fix(taskId)` -> calls TirionClient
- `check_quality_gate(branch|pr)` -> calls SonarClient
- `open_pull_request(taskId)` -> GitHub
Then the Verifier/Shipper can be real Omega agents with tools, and the 20-point "tools working together"
story becomes literal: Omega agents call Tirion and SonarQube. Keep the decision logic deterministic
(tools return structured data; code decides green/red), and let the agent only narrate.

## Phase 0 spike checklist
- [x] `npm i -g @future-agi/omega` ; `omega --version` (1.8.3) ; `omega chat --backend echo "hello"`
- [x] Minimal crew with 2 tasks + context passing (echo model)
- [x] Durable run submitted, process killed, worker resumes it (ADR-002)
- [ ] Budget API: set a USD cap, observe it blocking (needs a priced model; echo is not budgeted)
- [x] Custom tool attached to an agent (model-driven call needs a real model)
- [x] Memory put/recall round trip (InMemoryMemoryStore; FileMemoryStore fails on Windows)
- [ ] Note any gaps; our own step journal (docs/05) covers step-level resume either way
