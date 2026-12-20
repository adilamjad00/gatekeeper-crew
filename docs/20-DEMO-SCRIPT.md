# 20 Demo script (<= 3:00, judged 10 points, must show pull-the-plug)

Record at 1080p, terminal font 18px+, browser zoom 125%. Voice-over, no music needed. Cut dead time.
Tools: OBS or Loom. Upload YouTube unlisted.

| Time | Visual | Voice-over (approx.) |
|------|--------|----------------------|
| 0:00-0:12 | Morning report HTML, headline big | "I went to sleep at 9:30. At 7 I woke up to this: 7 pull requests, every quality gate green, 2 dollars spent, and the crew survived 3 crashes on its own." |
| 0:12-0:27 | SonarQube issue list of the target repo (hundreds) | "Every team has this list. Nobody touches it. Agents could, but nobody trusts an agent alone at night." |
| 0:27-0:55 | Architecture diagram / Omega Studio crew graph | "Gatekeeper Crew is an Omega crew. Scout reads SonarQube. Planner ranks work inside a budget. Tirion fixes each item headless in its own worktree. SonarQube verifies every fix on its branch. Only green fixes become PRs. Red ones get one retry with Sonar's exact feedback, then a clean rollback." |
| 0:55-1:25 | Run log replay / night timeline strip (22:00 to 06:30) | "Here's the real night: 8 hours unattended, heartbeats every 5 minutes. These red marks are chaos mode: the crew kills itself on purpose. Each time, it resumed from the last saved step." |
| 1:25-2:00 | LIVE pull-the-plug: start `night --once`, show FIX step running, `kill -9`, run `resume`, log shows `step_skip` for done steps and continues | "Let's do it live. Mid-fix... kill -9. Restart. It skips the finished steps and picks up the fix where it stopped." |
| 2:00-2:25 | A PR: diff, gate passed link, provenance footer | "Every PR carries its evidence: tests, the gate, the model, the cost, and the run log hash." |
| 2:25-2:45 | Report scoreboard + cost per fix + "What I learned" | "The report is a 10-minute to-do: merge these, look at this one, decide that one. 31 cents per verified fix. And it learns: rules that keep failing get deprioritised." |
| 2:45-3:00 | Repo + Sonar badge + verify-log OK | "Omega runs it, Tirion fixes it, SonarQube guards it. Gatekeeper Crew. Built for Night Shift." |

## Shot list to capture during the build
- [ ] Pull-the-plug clip (Phase 4) as backup
- [ ] Omega Studio crew graph screenshot
- [ ] Tirion `/cost saving` screen
- [ ] Sonar gate passed page for a fix branch
- [ ] Morning report HTML full-page screenshot
- [ ] verify-log OK output
