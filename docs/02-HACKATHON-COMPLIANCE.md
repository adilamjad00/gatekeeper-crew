# 02 Hackathon compliance (Night Shift by WeMakeDevs)

Source: https://www.wemakedevs.org/hackathons/nightshift (+ /rules, /judges, /resources)

## Key facts
- Online, Dec 17 to 23 2026. Submissions close Wed Dec 23, 11:59 PM IST (11:29 PM PKT).
- Sponsors: Sonar (Tirion, SonarQube) and Future AGI (Omega).
- Teams up to 4 or solo. Every member must register.
- Prizes: Best use of both tools $1,500; Best use of Tirion $1,000 (Sonar, from Tirion usage scores);
  Best use of Omega $1,000 (Future AGI); Best Morning Report bonus (AirPods 5 per member);
  Best social post bonus (Keychron keyboard); random draw for Omega repo stargazers.
- One cash prize + one bonus max per team.

## Rules checklist (each must be TRUE at submission)
| # | Rule | How Gatekeeper Crew satisfies it | Evidence |
|---|------|----------------------------------|----------|
| R1 | Tirion is the MAIN tool used to build | Build with Tirion sessions; Claude Code secondary and disclosed | README "AI tools used", Tirion telemetry |
| R2 | Omega runs the agents | All crew agents are Omega agents/crew; durable run via Omega store | src/crew/*, README |
| R3 | SonarQube Cloud quality gate passes on main | CI scan + quality gate action, tests with coverage | Sonar project link |
| R4 | Public GitHub repo started during the hackathon, open-source license, README, no secrets | New repo created Dec 20, MIT, README | repo |
| R5 | Real repo the crew works on, which you are allowed to use | Target = your own public repo | config + PR links |
| R6 | Agents ran unattended >= 6 hours, with a log | Night window 6.5h+, heartbeats every 5 min, hash-chained log | runs/official/*.jsonl |
| R7 | Answering an agent's question counts as touching it | Tirion `fail-on-ask`; crew never asks; "Decisions for a human" go to the report only | log shows zero human input |
| R8 | Pull-the-plug test: stop mid-job, restart, resume from last saved step | Step journal + resume; chaos mode proves it during the run | demo video + log events `resume` |
| R9 | Demo video <= 3 minutes, shows the pull-the-plug test | Script in docs/20 | video link |
| R10 | Feedback form on Tirion + Omega | Fill on submission day | form receipt |
| R11 | Using only one of the two tools = cannot win | Uses both deeply | architecture |
| R12 | No employer code, data, secrets | Own repos only | |
| R13 | Faked logs / staged demos / recycled projects = disqualification | Real run, hash-chained log, fresh repo | verify-log |
| R14 | Social prize: X + LinkedIn posts mention Night Shift, tag Sonar, Future AGI, WeMakeDevs, before close | docs/22 drafts | post links in submission |

## Judging (100 points) mapped to features
| Points | Criterion | Judge | Features that score |
|--------|-----------|-------|---------------------|
| 25 | Use of Tirion + SonarQube | Sonar | Tirion headless fixer, Tirion SonarQube MCP + Vortex, cost-savings data in ledger, gate per fix, gate-informed retry, hotspot handling, Tirion as build tool |
| 25 | Use of Omega | Future AGI | defineCrew with specialists, durable run store, schedule/night loop, shared budget, memory (learned rule stats), Studio/TUI screenshot |
| 20 | Tools working together | Sonar + Future AGI | Closed loop: Omega plans, Tirion fixes, Sonar verifies, Omega decides retry/rollback with Sonar details, Omega memory learns from Sonar outcomes. Tie-break criterion. |
| 20 | Would a real team leave it running | WeMakeDevs | Budgets, limits, forbidden paths, kill switch, crash resume, provenance, morning report, docker restart |
| 10 | Demo video | WeMakeDevs | docs/20 |

## Top finalists
Judges run the pull-the-plug test themselves. `README` must have a 3-command reproduction:
start, kill -9, resume. Make resume work on a clean clone with only `.env` + config.

## Risk: Tirion must be the main build tool
The user plans to use Claude Code. To stay compliant:
- Do the bulk of implementation inside Tirion sessions (Tirion supports Anthropic, OpenAI, OpenRouter, Ollama models).
- Use Claude Code for planning/review; disclose it in README.
- Keep Tirion telemetry on.
