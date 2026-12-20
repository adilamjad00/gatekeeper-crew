# 15 Testing and quality gate

Two gates matter:
1. **This repo's** SonarQube Cloud gate on main (rule R3, Sonar judges look at it).
2. **The target repo's** gate per fix (the product).

## Test strategy
| Layer | What | Tools |
|-------|------|-------|
| Unit | pure logic: planner post-filter, guard, green definition, ledger metrics, report build, hash chain, mask, config | vitest |
| Adapter | parsers with recorded fixtures (Sonar JSON, Tirion result-json), HTTP retry with mocked fetch | vitest + fixtures |
| Integration (fake) | full night loop with fake Tirion/Sonar/GitHub/git, fast clock | vitest |
| Pull-the-plug | spawn CLI child process with fakes, SIGKILL at random points N=20, restart, compare end state | vitest + child_process |
| Live smoke | `doctor` + `night --once` against the real target repo | manual, logged |

## Coverage target
- 85%+ lines on `src/` except `cli.ts` wiring (still test `cli.ts` arg parsing).
- New-code coverage in Sonar must stay >= 80%: write the test in the same commit as the code.

## Fakes
- `FakeTirion`: scripted results per task (success with diff, fail, timeout, NEEDS_HUMAN). Writes a file change in the worktree to produce a real git diff.
- `FakeSonar`: issue list, gate per branch (scripted OK/ERROR), analysis delay.
- `FakeGitHub`: in-memory PRs, labels, issues.
- `FakeClock`: advance time to cover a 6.5h window in milliseconds.

## Keep the gate green: habits
- Run `npm test -- --coverage` locally before every push.
- Merge to main only through PRs with the CI job green.
- Review new security hotspots in Sonar UI immediately (execFile usage = safe with justification).
- No commented-out code, no TODO comments (Sonar flags them), no unused vars, no duplicated blocks.
- If the gate fails on main: stop feature work, fix first.
