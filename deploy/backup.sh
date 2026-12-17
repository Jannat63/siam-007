#!/usr/bin/env bash
# Saves the database and the uploaded images to ./backups and deletes backups older than the newest 14.
# Usage:  ./deploy/backup.sh
# Daily at 03:15 with cron:  15 3 * * * cd /opt/siamsamin && ./deploy/backup.sh >> backups/backup.log 2>&1
# Copy the backups folder off this server too (another machine or object storage); a backup on the same disk is not enough.
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_FILE=".env.production"
KEEP="${KEEP:-14}"
COMPOSE=(docker compose --env-file "$ENV_FILE" -f docker-compose.prod.yml)
read_env() { grep -E "^$1=" "$ENV_FILE" | cut -d= -f2-; }
DB_USER="$(read_env POSTGRES_USER)"; DB_USER="${DB_USER:-siam}"
DB_NAME="$(read_env POSTGRES_DB)"; DB_NAME="${DB_NAME:-siamsamin}"

mkdir -p backups
STAMP="$(date +%Y%m%d-%H%M%S)"

echo "[$(date -Is)] Backing up database"
"${COMPOSE[@]}" exec -T db pg_dump -U "$DB_USER" -d "$DB_NAME" --no-owner | gzip > "backups/db-$STAMP.sql.gz"

echo "[$(date -Is)] Backing up uploads"
"${COMPOSE[@]}" exec -T api tar czf - -C /data uploads > "backups/uploads-$STAMP.tar.gz"

# A zero-byte or truncated archive means the backup silently failed
for f in "backups/db-$STAMP.sql.gz" "backups/uploads-$STAMP.tar.gz"; do
  gzip -t "$f"
  [ -s "$f" ] || { echo "Backup file $f is empty" >&2; exit 1; }
done

ls -1t backups/db-*.sql.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm --
ls -1t backups/uploads-*.tar.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm --
echo "[$(date -Is)] Done: backups/db-$STAMP.sql.gz and backups/uploads-$STAMP.tar.gz"
