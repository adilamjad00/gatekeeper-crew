# 19 Overnight runbook (Night 1 dry run and Night 2 official run)

Rule R6: agents must run unattended >= 6 hours with a log. Rule R7: answering an agent counts as touching it.
Plan for 6.5h+ of continuous activity so a slow start never drops you under 6h.

## T minus 60 min checklist
- [ ] Laptop/server on AC power, sleep disabled (`caffeinate -dimsu` on mac, `systemd-inhibit` on Linux,
      Windows: power plan "never sleep"). Prefer a cheap cloud VM if your power or internet is unreliable.
- [ ] Load-shedding plan: if running at home in Lahore, use UPS or a cloud VM (strongly recommended for Night 2).
- [ ] `git pull` latest main, `npm ci`, `npm test` green.
- [ ] `npm run dev -- doctor` all green.
- [ ] Target repo main is green (tests + Sonar). No open gatekeeper PRs from the dry run that would block (merge or close them).
- [ ] Provider dashboards: hard spend limit set (defence in depth), balance available.
- [ ] Config: window 21:30 to 06:30, minRunHours 6.5, budget, chaos on (`GATEKEEPER_CHAOS=1`).
- [ ] Night 2 only: `GATEKEEPER_RUNS_DIR=runs/official`.
- [ ] Phone silent. Do not open the terminal after start.

## Start
Option A (host + supervisor):
```bash
nohup ./scripts/supervise.sh > runs/supervisor.out 2>&1 &
```
Option B (docker):
```bash
docker compose -f docker/compose.yml up -d
```
Take a screenshot of the start (time visible). Walk away.

## Do NOT
- Answer prompts, edit files, restart manually, merge PRs during the window.
- If you notice it died: note the time but do not touch it during the official window. Supervisor handles restarts.

## Morning (after 06:30)
```bash
npm run dev -- verify-log runs/official/<nightId>.jsonl     # must print OK + duration >= 6h
npm run dev -- report <nightId>                              # rebuild if needed
git add runs/official reports && git commit -m "chore: official night run <nightId>" && git push
```
- Open the morning report issue. Screenshot. Merge low-risk PRs by hand (real merges) -> `report --refresh-merges` later.
- Write down 3 numbers for the video: verified fixes, $/fix, crashes survived.

## If the official run fails
Fallback daytime official run Wed Dec 23 07:00 to 13:30 (same rules, same log location). Video after.
