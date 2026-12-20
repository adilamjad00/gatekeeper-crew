# AGENTS.md : instructions for coding agents (Tirion first)

This repo is built for the WeMakeDevs Night Shift hackathon. The rules say **Tirion must be the main
coding agent used to build it**. If you are Tirion: you are the primary builder. If you are another
agent (Claude Code, Codex, Copilot): you are a secondary tool, and your use must be listed in README.

## Start here
1. `CLAUDE.md` (project rules, stack, commands; applies to every agent)
2. `docs/00-INDEX.md` (map of all docs)
3. `docs/16-IMPLEMENTATION-PLAN.md` (what to build, in order)
4. `docs/17-PROGRESS.md` (tick items as you finish them)

## Working agreement
- Build one checklist item at a time. Each item ends with: code + tests + `npm test` green + progress ticked.
- Before writing integration code, read the matching doc:
  Tirion `docs/06`, SonarQube `docs/07`, Omega `docs/08`, GitHub `docs/09`.
- If a doc says VERIFY, check the real tool or API first and write the finding to `docs/23-DECISIONS-AND-RISKS.md`.
- Keep the SonarQube quality gate green on main: coverage on new code, no new bugs, no vulnerabilities,
  review security hotspots (child_process usage is a hotspot: use execFile with an args array and mark
  the hotspot "Safe" in SonarQube with a justification; never disable rules).
- Never commit `.env`, tokens, or run logs containing secrets.

## Tirion session tips
- Use SonarQube MCP in Tirion for this repo so Vortex guidelines apply while you write code.
- Check spend with `/cost saving`, cap it with `/limits cap`.
- Keep Tirion telemetry on (do not set DO_NOT_TRACK): the "Best use of Tirion" prize is judged from Tirion usage data.
