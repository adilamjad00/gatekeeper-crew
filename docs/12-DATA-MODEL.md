# 12 Data model

All types live in `src/types.ts` (shared) or next to their module. All persisted shapes have zod schemas.

```ts
// identifiers
type NightId = string;   // "2026-12-22" (night start date, config timezone)
type TaskId = string;    // `${ruleKey}-${hash6}`, e.g. "typescript_S1854-a1b2c3"

// Sonar
interface SonarIssue {
  key: string; rule: string; severity: "BLOCKER"|"CRITICAL"|"MAJOR"|"MINOR"|"INFO";
  type: "BUG"|"VULNERABILITY"|"CODE_SMELL"; message: string;
  component: string; filePath: string; line?: number;
  textRange?: { startLine: number; endLine: number; startOffset: number; endOffset: number };
  effort?: string; tags?: string[]; impacts?: { softwareQuality: string; severity: string }[];
}
interface SonarHotspot { key: string; ruleKey: string; message: string; filePath: string; line?: number;
  vulnerabilityProbability: "HIGH"|"MEDIUM"|"LOW"; securityCategory: string }
interface GateStatus { status: "OK"|"ERROR"|"NONE"; conditions: { metricKey: string; status: string;
  actualValue?: string; errorThreshold?: string; comparator?: string }[] }
type Measures = Record<string, string>;

// planning
type TaskKind = "auto" | "human" | "skip";
interface Task {
  id: TaskId; nightId: NightId; cycle: number;
  issues: SonarIssue[];            // 1..3, same rule + same file
  hotspot?: SonarHotspot;
  filePath: string; ruleKey: string; ruleName?: string;
  priority: number;                // higher first
  predictedPassRate: number;       // from memory stats, 0..1
  predictedCostUsd: number;
  kind: TaskKind; reason?: string;
}
interface HumanDecision { taskId: TaskId; question: string; options: string[]; links: string[] }
interface Plan { cycle: number; tasks: Task[]; decisions: HumanDecision[]; rationale: string; fallback: boolean }

// execution
type TaskOutcome = "verified" | "rolled_back" | "needs_human" | "skipped";
interface AttemptRecord {
  attemptId: string; taskId: TaskId; n: number; model: string;
  tirion: { exitCode: number; timedOut: boolean; durationMs: number; summary: string };
  diff: { files: number; added: number; deleted: number; paths: string[] };
  guard: { ok: boolean; violations: string[] };
  local: { ok: boolean; failedCmd?: string; outputTail?: string };
  sonar?: { analysisId?: string; gate: GateStatus; newIssues: SonarIssue[]; targetedResolved: boolean };
  costUsd: number;
}
interface TaskResult {
  taskId: TaskId; outcome: TaskOutcome; attempts: AttemptRecord[];
  pr?: { number: number; url: string; branch: string }; rollbackReason?: string;
  timeToGreenSec?: number; skeptic?: { verdict: "approve"|"flag"; reason?: string };
}

// night
interface NightState {
  nightId: NightId; startedAt: string; endedAt?: string; cycles: number;
  resumes: number; crashes: number; downtimes: { from: string; to: string }[];
  spentUsd: number; degraded: boolean; stopped?: "window"|"budget"|"killswitch";
}

// memory (Omega memory or local fallback)
interface RuleStats { ruleKey: string; attempts: number; verified: number; rolledBack: number;
  avgCostUsd: number; commonFailure?: string; lastSeen: string }
```

## Storage layout (`GATEKEEPER_DATA_DIR`, default `.gatekeeper/`)
```
.gatekeeper/
  journal/<nightId>.json        step records (atomic writes)
  ledger/<nightId>.jsonl        spend entries
  state/<nightId>.json          NightState
  memory/                       Omega FileMemoryStore (or rule-stats.json fallback)
  omega/                        Omega FileDurableRunStore
  repo/                         base clone of target
  work/<taskId>/                worktrees
  STOP                          kill switch file (optional)
runs/<nightId>.jsonl + .log     run log (hash chained) ; runs/official/ is committed
reports/<nightId>.md + .html
```
