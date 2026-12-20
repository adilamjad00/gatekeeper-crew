# 21 Submission checklist

Deadline: Wed Dec 23 2026, 11:59 PM IST = 11:29 PM PKT. Target: 20:00 PKT.

## Required
- [ ] Public GitHub repo URL (created during the hackathon), open-source license, README explains agents + how to run
- [ ] SonarQube Cloud project link, quality gate PASSED on main (screenshot as backup)
- [ ] Run log proving >= 6h unattended (`runs/official/<nightId>.jsonl` + pretty `.log` link)
- [ ] Demo video link, <= 3:00, shows pull-the-plug test
- [ ] Feedback form on Tirion and Omega submitted
- [ ] README lists any AI tools other than Tirion
- [ ] Every team member registered

## Bonus
- [ ] Morning Report link (reports/<nightId>.html via GitHub Pages or raw link + issue link)
- [ ] X post link (mentions Night Shift, tags Sonar, Future AGI, WeMakeDevs), posted before close
- [ ] LinkedIn post link (same)
- [ ] Omega repo starred (draw)

## Final sanity
- [ ] Clean clone + `.env` + config + `npm ci` + `npm run dev -- doctor` works
- [ ] No secrets in repo history (`git log -p | grep -E "ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60,}|sq[pua]_[a-f0-9]{40}|sk-[A-Za-z0-9_-]{30,}"` returns nothing; the bare prefixes also match docs and src/util/mask.ts)
- [ ] CI green on the final commit
- [ ] Confirmation screenshot saved
