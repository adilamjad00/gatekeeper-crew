#!/usr/bin/env bash
# Restarts the crew whenever it exits (crash, chaos kill, OOM) until the night is finished.
# The crew writes .gatekeeper/DONE-<nightId> when the night completes cleanly.
set -u
cd "$(dirname "$0")/.."

MAX_RESTARTS="${MAX_RESTARTS:-50}"
restarts=0

while true; do
  echo "[supervise] $(date -Iseconds) starting crew (restart #$restarts)"
  npm run --silent night
  code=$?
  echo "[supervise] $(date -Iseconds) crew exited with code $code"

  if ls .gatekeeper/DONE-* >/dev/null 2>&1 && [ "$code" -eq 0 ]; then
    echo "[supervise] night finished cleanly, exiting"
    exit 0
  fi
  if [ -f .gatekeeper/STOP ]; then
    echo "[supervise] STOP file found, exiting"
    exit 0
  fi

  restarts=$((restarts + 1))
  if [ "$restarts" -ge "$MAX_RESTARTS" ]; then
    echo "[supervise] too many restarts, giving up"
    exit 1
  fi
  sleep 5   # short backoff; the crew resumes from the journal on start
done
