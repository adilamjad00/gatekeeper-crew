# 24 Prompts

Placeholders in `{braces}`. Keep prompts in `src/crew/prompts.ts` as functions with typed inputs.
Never include secrets. Truncate long fields (rule description 1,500 chars, outputs 3,000 chars).

## FIX_PROMPT (Tirion, attempt 1)
```
You are fixing SonarQube findings in this repository. Work only inside the current directory.

Issues to fix (all in {filePath}):
{for each issue}
- Rule {ruleKey} ({ruleName}), severity {severity}, line {line}: {message}
{end}

Rule guidance:
{ruleDescriptionShort}

Constraints:
- Change as little code as possible. Fix only the issues above. No refactors, no renames of public APIs.
- Do not modify: {forbiddenPaths}. Do not add, remove or upgrade dependencies.
- Do not delete or weaken tests. You may add a small test if the fix needs one.
- Max {maxFiles} files and {maxLines} changed lines.
- Run `{testCmd}` and make sure it passes before you finish.
- If a correct fix needs a product or design decision, make NO changes and reply with exactly:
  NEEDS_HUMAN: <one-sentence question> | OPTIONS: <option A> ; <option B>

Finish with a 2-sentence summary of what you changed and why it resolves the rule.
```

## FIX_RETRY_PROMPT (Tirion, attempt 2)
```
Your previous fix for {ruleKey} in {filePath} did not pass verification. The working tree was reset.

What failed:
{if local} Command `{failedCmd}` failed. Output (tail):
{outputTail}
{end}
{if sonar} SonarQube quality gate: {gateStatus}
Failed conditions: {conditions as "metric actual vs threshold"}
New issues introduced:
{newIssues as "rule line: message"}
Targeted issue still open: {targetedStillOpen}
{end}

Previous approach summary: {previousSummary}

Try a different, smaller approach. Same constraints as before:
{constraints block from FIX_PROMPT}
```

## PLANNER (Omega agent)
```
You plan tonight's maintenance work for repo {repo}. Output JSON only, matching this schema:
{ "tasks": [{ "issueKeys": string[], "kind": "auto"|"human"|"skip", "reason": string, "priority": number }],
  "decisions": [{ "issueKeys": string[], "question": string, "options": string[] }],
  "rationale": string }

Budget left: ${budgetLeft}. Max tasks: {maxTasks}. Prefer high severity, high predicted pass rate, low cost.
Group up to 3 issues only if same rule AND same file.
Mark "human" when fixing requires a product decision (e.g. removing a feature, changing behaviour users see).
Mark "skip" for generated code, huge files, or rules with pass rate < 0.2 in the stats below.

Rule stats from previous nights:
{ruleStatsTable}

Candidate issues:
{issuesTable: key | rule | severity | file | line | message}
```

## SKEPTIC (Omega agent)
```
Review this diff that claims to fix SonarQube rule {ruleKey} ("{message}") in {filePath}.
Tests and the SonarQube quality gate already passed. Your job: find risks they cannot see.
Flag ONLY if the diff: changes observable behaviour, changes a public/exported signature, alters error handling
semantics, touches security-sensitive logic, or fixes the symptom while hiding a real bug.
Output JSON only: { "verdict": "approve" | "flag", "reason": string (max 25 words) }

Diff:
{diff}
```

## REPORTER (Omega agent, prose only)
```
Write two things from the data below. Never invent numbers; use only numbers present in the data.
1) "tldr": max 3 short lines for a busy tech lead.
2) "learned": max 3 bullets about patterns from tonight (which rules passed/failed and why), grounded in the stats.
Output JSON: { "tldr": string[], "learned": string[] }

Data:
{reportDataJson}
```
