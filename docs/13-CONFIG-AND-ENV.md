# 13 Config and env

## Files
- `.env` (from `.env.example`): secrets and runtime toggles. Gitignored.
- `gatekeeper.config.yaml` (from `gatekeeper.config.example.yaml`): behaviour. Gitignored (example committed).

## Loading
`src/config/load.ts`: read YAML, apply env overrides (`GATEKEEPER_CHAOS`, `GATEKEEPER_CHAOS_RATE`,
`GATEKEEPER_DATA_DIR`, `TIRION_BIN`), validate with zod (`src/config/schema.ts`), freeze.
Invalid config -> exit code 2 with a readable list of errors.

## Tokens and scopes
| Var | Where | Scope |
|-----|-------|-------|
| GITHUB_TOKEN | GitHub fine-grained PAT | target repo only: Contents RW, PRs RW, Issues RW, Metadata R |
| SONAR_TOKEN | SonarQube Cloud > My Account > Security | user token; also add as Actions secret in both repos |
| SONAR_ORGANIZATION | SonarQube Cloud org key | |
| Model keys | provider dashboards | set a spend limit at the provider too (defence in depth) |

## `doctor` command checks (must all pass before a night run)
1. Node >= 22.18
2. `tirion --version` works; a 1-line headless prompt in a temp dir returns parseable JSON
3. Omega import works; app builds; durable store dir writable
4. GitHub token can read target repo, create branch (dry run: `git ls-remote`), list labels
5. Sonar token can read project status of target; last analysis exists on base branch
6. Target repo install + test commands pass on a fresh worktree (baseline must be green, else abort)
7. Budget config sane (perTask <= night)
8. Disk space > 2 GB, clock/timezone correct
9. Prints a table: check | status | hint

## Secret masking
`src/util/mask.ts`: replace any configured secret value and patterns (`ghp_`, `github_pat_`, `sqp_`, `sk-`, `sk-or-`)
with `***` in log lines, errors and report text. Unit tested.
