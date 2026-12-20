# 09 GitHub + git integration

## Token
Fine-grained PAT, target repo only: Contents RW, Pull requests RW, Issues RW, Metadata R.
(Actions read optional, to watch workflow runs.) Never use a classic all-repo token.

## Worktrees
- Base clone: `.gatekeeper/repo` (bare-ish clone of the target, `git fetch --prune` each cycle).
- Per task: `git worktree add .gatekeeper/work/<taskId> -B gatekeeper/<nightId>/<taskId> origin/<base>`.
- After ship/rollback: `git worktree remove --force` + `git worktree prune`.
- All git calls via `execFile("git", [...args], { cwd })`. Never shell strings.
- Commit identity: `Gatekeeper Crew <gatekeeper-crew@users.noreply.github.com>` (configurable).
- Commit message: `fix(sonar): <ruleKey> <short message> [gatekeeper <taskId>]`

## Branch naming
`gatekeeper/<YYYY-MM-DD>/<taskId>` where taskId = `<ruleKey>-<sha1(file+lines)[:6]>`.

## PR
- Title: `fix(sonar): <rule name> in <file>`
- Labels: `gatekeeper`, `gate:green`, plus `needs-careful-review` if Skeptic flagged.
- Body template:
```md
## What
Fixes SonarQube issue(s): <links to issues>
Rule: <ruleKey> <rule name>

## Why it is safe
- Local checks: tests PASS, lint PASS, typecheck PASS
- SonarQube quality gate on this branch: PASSED (<link to analysis>)
- Diff: <files> files, +<add>/-<del> lines (limits: 4 files / 120 lines)

<details><summary>Provenance</summary>

| Field | Value |
|-------|-------|
| Night run | <nightId> |
| Task | <taskId>, attempt <n> |
| Fixer | Tirion (<model>) |
| Cost | $<x.xx> (tokens in/out <a>/<b>) |
| Run log head | <hash at ship time> |
| Crew | Omega crew `gatekeeper` |

</details>
```
- Never auto-merge. Humans merge.

## Morning report issue
- Title: `Night Shift report YYYY-MM-DD` (idempotent: search then update).
- Labels: `gatekeeper-report`.

## Merge feedback (next level, cost per merged fix)
At the start of each night: list PRs with label `gatekeeper` updated in the last 7 days;
record merged / closed-unmerged / open in the ledger and memory (docs/10, docs/18).

## Adapter
```ts
export interface GitHubClient {
  findOpenPrByHead(branch: string): Promise<Pr | null>;
  createPr(input: CreatePr): Promise<Pr>;
  markReady(prNumber: number): Promise<void>;
  closePr(prNumber: number): Promise<void>;
  addLabels(prNumber: number, labels: string[]): Promise<void>;
  deleteBranch(branch: string): Promise<void>;
  upsertIssue(title: string, body: string, labels: string[]): Promise<{ number: number; url: string }>;
  listGatekeeperPrs(sinceIso: string): Promise<PrSummary[]>;
  hasLabel(label: string): Promise<boolean>;   // kill switch label on repo issues
}
```
