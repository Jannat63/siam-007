#!/usr/bin/env bash
# Builds and starts (or updates) the production stack on this server.
# Usage:  ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_FILE=".env.production"
if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE. Copy deploy/env.production.example to $ENV_FILE and fill in every value." >&2
  exit 1
fi
chmod 600 "$ENV_FILE"
COMPOSE=(docker compose --env-file "$ENV_FILE" -f docker-compose.prod.yml)

echo "==> Building images"
"${COMPOSE[@]}" build

echo "==> Starting services (database migrations run first)"
"${COMPOSE[@]}" up -d --remove-orphans

wait_healthy() {
  local service="$1" id status
  for _ in $(seq 1 60); do
    id="$("${COMPOSE[@]}" ps -q "$service" 2>/dev/null || true)"
    if [ -n "$id" ]; then
      status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$id" 2>/dev/null || echo unknown)"
      [ "$status" = "healthy" ] && return 0
    fi
    sleep 3
  done
  return 1
}

echo "==> Waiting for the API and the website to become healthy"
for service in api web; do
  if ! wait_healthy "$service"; then
    echo "The $service service did not become healthy. Last log lines:" >&2
    "${COMPOSE[@]}" logs --tail 60 "$service" migrate >&2 || true
    exit 1
  fi
  echo "    $service is healthy"
done

echo "==> Removing old unused images"
docker image prune -f >/dev/null

DOMAIN="$(grep -E '^SITE_DOMAIN=' "$ENV_FILE" | cut -d= -f2-)"
echo "Done. Open https://${DOMAIN}/ (the first visit can take a few seconds while the HTTPS certificate is issued)."
