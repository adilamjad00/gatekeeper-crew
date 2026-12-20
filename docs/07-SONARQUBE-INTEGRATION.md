# 07 SonarQube Cloud integration

Base URL: `https://sonarcloud.io` (SonarQube Cloud). Auth: `Authorization: Bearer <SONAR_TOKEN>`.
Free for public projects. Signup: https://www.sonarsource.com/products/sonarqube/cloud/signup-free/

## Setup (Phase 0)
1. Import BOTH repos into SonarQube Cloud (gatekeeper-crew + target).
2. For each project: Administration > Analysis Method > turn OFF Automatic Analysis (we use CI for coverage).
3. Add `SONAR_TOKEN` as a GitHub Actions secret in both repos.
4. Gatekeeper repo: `.github/workflows/ci.yml` (provided). Target repo: `templates/target-repo/*`.
5. Keep the default quality gate ("Sonar way"). Do not create a weaker gate. Rule R3 forbids weakening.
6. First CI run on main must be green before writing real features. Tests with coverage from commit 1.

## Endpoints used (Web API, VERIFY params against https://sonarcloud.io/web_api)
| Purpose | Endpoint |
|---------|----------|
| Open issues | `GET /api/issues/search?componentKeys=<key>&resolved=false&types=CODE_SMELL,BUG&severities=...&ps=100&p=N` |
| Issues on a branch / PR | same + `&branch=<name>` or `&pullRequest=<id>` |
| Hotspots | `GET /api/hotspots/search?projectKey=<key>&status=TO_REVIEW` |
| Gate status | `GET /api/qualitygates/project_status?projectKey=<key>&branch=<name>` (or `pullRequest=<id>`) |
| Analysis done? | `GET /api/ce/activity?component=<key>&type=REPORT&ps=10` (match by branch + status SUCCESS) |
| Measures | `GET /api/measures/component?component=<key>&metricKeys=bugs,code_smells,vulnerabilities,security_hotspots,sqale_index,coverage,duplicated_lines_density,reliability_rating,security_rating,sqale_rating` |
| Rule details | `GET /api/rules/show?key=<ruleKey>&organization=<org>` (used in the fix prompt) |
| Branch list | `GET /api/project_branches/list?project=<key>` |

Note: Sonar moved to "software qualities / impacts" (impactSoftwareQualities, impactSeverities) alongside
legacy types/severities. Support both in the adapter; prefer legacy params if they still work in the spike.

## Gate strategy (decide in Phase 0 spike)
SonarQube Cloud must analyze the fix BEFORE we call it green.

### Strategy A: `branch` (preferred, "PR opens only when green")
1. Push `gatekeeper/<nightId>/<taskId>` (target workflow triggers on `gatekeeper/**`).
2. Poll `ce/activity` until the analysis for that branch + commit is SUCCESS (timeout 15 min).
3. Read `qualitygates/project_status?branch=...` and `issues/search?branch=...&resolved=false`.
4. Green -> open PR. Red -> retry or rollback.
Docs (2026-12-20, ADR-003): the Free plan analyses ONLY the main branch; the OSS plan (public + OSI licence) analyses all
branches. Create the org on the OSS plan. Default to B until a live `gatekeeper/**` branch analysis is confirmed.

### Strategy B: `draft-pr`
1. Push branch, open a DRAFT PR (title prefix `[gatekeeper:verifying]`).
2. Poll `project_status?pullRequest=<n>`.
3. Green -> mark ready for review, labels `gate:green`. Red -> close draft PR, delete branch.
Report phrase: "a PR leaves draft only when the gate is green".

### Green definition (both strategies)
- `projectStatus.status == "OK"`
- targeted issue keys no longer open on the branch/PR
- zero new issues with severity >= MAJOR (or impact severity HIGH/MEDIUM)

## Adapter
```ts
export interface SonarClient {
  listOpenIssues(q: IssueQuery): Promise<SonarIssue[]>;
  listHotspots(projectKey: string): Promise<SonarHotspot[]>;
  waitForAnalysis(ref: SonarRef, commitSha: string, timeoutSec: number): Promise<"SUCCESS"|"FAILED"|"TIMEOUT">;
  gateStatus(ref: SonarRef): Promise<GateStatus>;
  measures(ref: SonarRef, metrics: string[]): Promise<Record<string, string>>;
  ruleDetails(ruleKey: string): Promise<{ name: string; htmlDesc?: string }>;
}
type SonarRef = { projectKey: string; branch?: string; pullRequest?: string };
```
- Retries: 3x exponential backoff on 429/5xx. Respect `Retry-After`.
- Cache rule details in memory per night.

## Gatekeeper repo quality gate tips (keep main green)
- Coverage on new code >= 80% in Sonar way: write tests with each module (docs/15).
- `child_process` usage creates security hotspots: use `execFile` with arg arrays, then review hotspots
  as "Safe" in the Sonar UI with a short justification. Reviewing is allowed; disabling rules is not.
- Avoid duplication: shared helpers for retries/HTTP.
- Never commit tokens (Sonar flags secrets).

## SonarQube MCP inside Tirion
Configure the SonarQube MCP server for Tirion (docs on Sonar's site, linked from the Night Shift resources page),
so Tirion's fixes get Sonar guidance while writing. Log this in the README as part of "tools working together".
