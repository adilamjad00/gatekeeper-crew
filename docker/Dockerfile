# VERIFY in Phase 0: Tirion Linux install method inside a container (ADR-004).
# If Tirion cannot run headless in a container, use host mode with scripts/supervise.sh instead.
FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

# TODO(Phase 0): install Tirion CLI for Linux here (see https://www.tirioncode.com docs)
# RUN <tirion install command>

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

ENV NODE_ENV=production
CMD ["node", "dist/cli.js", "night"]
