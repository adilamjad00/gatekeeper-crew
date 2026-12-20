# 05 Durability: journal, resume, chaos, run log

The pull-the-plug test decides finalists. Design for `kill -9` at ANY line.

## Two layers
1. **Omega durable run** (`DurableRunController` + `FileDurableRunStore` + `DurableRunWorker`):
   the night run is submitted as a durable run, so a restarted worker picks it up. (docs/08)
2. **Gatekeeper step journal** (our own): step-level checkpoints with idempotency keys.
   This guarantees "resume from the last saved step" regardless of how Omega checkpoints internally.

Both write to `.gatekeeper/` (a docker volume).

## Step journal
File: `.gatekeeper/journal/<nightId>.json`, written atomically:
write to `<file>.tmp` -> `fsync` -> `rename` -> `fsync(dir)`.

```ts
type StepStatus = "started" | "done" | "failed";
interface StepRecord {
  key: string;            // idempotency key, e.g. "c2:task:S1192-a1b2:FIX:1"
  name: StepName;         // SCOUT | PLAN | PREPARE | FIX | GUARD | LOCAL_CHECK | PUSH | VERIFY | SHIP | ROLLBACK | LEDGER | REPORT
  status: StepStatus;
  startedAt: string;
  endedAt?: string;
  output?: unknown;       // JSON-serialisable result, returned on replay
  error?: string;
  attempt: number;
}
```

### step() contract
```ts
async function step<T>(key: string, name: StepName, fn: () => Promise<T>): Promise<T> {
  const rec = journal.get(key);
  if (rec?.status === "done") { log("step_skip", { key }); return rec.output as T; }
  if (rec?.status === "started") log("step_reenter", { key });   // crashed mid-step
  journal.put({ key, name, status: "started", startedAt: now(), attempt: (rec?.attempt ?? 0) + 1 });
  await chaos.maybeKill("before", key);
  const out = await fn();                                          // fn MUST be idempotent
  journal.put({ ...journal.get(key)!, status: "done", endedAt: now(), output: out });
  await chaos.maybeKill("after", key);
  return out;
}
```

### Idempotency per step (re-entering a "started" step must be safe)
| Step | Re-entry rule |
|------|---------------|
| SCOUT | Re-fetch; snapshot replaced. Safe. |
| PLAN | Re-plan from stored snapshot (or reuse plan if stored). Safe. |
| PREPARE | If worktree exists: `git reset --hard origin/<base>` + clean. If branch exists remote: delete and recreate. |
| FIX | Reset worktree to base, run Tirion again (costs money but correct). Record both attempts in ledger. |
| GUARD / LOCAL_CHECK | Pure re-run. |
| PUSH | `git push --force-with-lease` to the task branch. |
| VERIFY | Look up the latest analysis for the branch/PR commit SHA. Never re-push. |
| SHIP | Search open PR by head branch first; create only if none. Labels set idempotently. |
| ROLLBACK | Delete branch/PR if exists; ignore 404. |
| LEDGER | Keyed by attempt id; upsert. |
| REPORT | Search issue by title `Night Shift report YYYY-MM-DD`; update if exists. |

## Resume
`gatekeeper resume` (and automatic on start): find latest night journal with no `run_end`,
log `run_resume { lastDoneStep, secondsDown }`, continue the loop. Completed steps are skipped.

## Chaos mode (proof built into the run)
- Enabled by `GATEKEEPER_CHAOS=1`. After a committed step, with probability `rate`, the process
  logs `chaos_kill { key }` then calls `process.kill(process.pid, "SIGKILL")`.
- Supervisor (docker restart policy or `scripts/supervise.sh`) restarts it. The run log shows
  `chaos_kill` followed by `run_resume` with the same nightId.
- Morning report shows "Crashes survived: N, longest downtime: Xs".
- Cap: max 6 chaos kills per night.

## Kill switch
- File `.gatekeeper/STOP` or label `gatekeeper:pause` on the target repo -> finish current step, write report, exit 0.

## Run log (evidence, anti-"faked logs")
File: `runs/<nightId>.jsonl` (+ `runs/<nightId>.log` pretty mirror).
```ts
interface LogLine {
  seq: number; ts: string; nightId: string; level: "info"|"warn"|"error";
  event: string;            // run_start, heartbeat, step_start, step_done, step_skip, tirion_exit,
                            // sonar_gate, pr_opened, rollback, chaos_kill, run_resume, budget, run_end ...
  data: Record<string, unknown>;
  prevHash: string;         // hash of previous line ("GENESIS" for first)
  hash: string;             // sha256(prevHash + stableStringify({seq,ts,nightId,level,event,data}))
}
```
- Appends use `fs.appendFile` + periodic fsync; on start, read last line to continue the chain.
- `gatekeeper verify-log runs/x.jsonl` recomputes the chain, prints first broken seq or OK,
  plus summary: duration, heartbeats, gaps > 10 min, resumes, steps.
- Heartbeat every 5 min with: current step, queue size, spend, uptime. Shows 6h+ continuous activity.
- Optional: commit the head hash of the log to the gatekeeper repo every hour (timestamped proof by GitHub).

## Tests that prove durability (must exist)
- Unit: step() skips done, re-enters started, records failed.
- Unit: atomic write survives simulated partial write (tmp file left behind).
- Integration: spawn the CLI with fakes, SIGKILL at random step 20 times, assert final state equals
  an uninterrupted run (same PRs, no duplicates, ledger consistent).
