#!/usr/bin/env bash
set -euo pipefail

# Logical PostgreSQL backup (and optional media archive) for Bizzat single-VM Compose stack.
# Usage:
#   BACKUP_DIR=/var/backups/bizzat RETENTION_DAYS=14 ./infra/backup/db-backup.sh
#   BACKUP_MEDIA=true BACKUP_DIR=/var/backups/bizzat ./infra/backup/db-backup.sh

COMPOSE_FILE="${COMPOSE_FILE:-compose.prod.yml}"
ENV_FILE="${ENV_FILE:-.env.prod}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
BACKUP_MEDIA="${BACKUP_MEDIA:-false}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: $ENV_FILE bulunamadı." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

: "${POSTGRES_USER:?POSTGRES_USER is required in $ENV_FILE}"
: "${POSTGRES_DB:?POSTGRES_DB is required in $ENV_FILE}"

mkdir -p "$BACKUP_DIR"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
dump_file="$BACKUP_DIR/bizzat-db-${timestamp}.dump"

echo "[backup] PostgreSQL dump başlatılıyor: $dump_file"
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
  pg_dump \
    --username="$POSTGRES_USER" \
    --dbname="$POSTGRES_DB" \
    --format=custom \
    --compress=6 \
    --no-owner \
    --no-privileges \
  > "$dump_file"

echo "[backup] Dump bütünlüğü doğrulanıyor..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
  pg_restore --list < "$dump_file" > /dev/null

if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$dump_file" > "${dump_file}.sha256"
elif command -v shasum >/dev/null 2>&1; then
  shasum -a 256 "$dump_file" > "${dump_file}.sha256"
fi

if [[ "$BACKUP_MEDIA" == "true" ]]; then
  media_archive="$BACKUP_DIR/bizzat-media-${timestamp}.tar.gz"
  echo "[backup] Medya arşivi alınıyor: $media_archive"
  docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T api \
    tar -czf - -C "${BIZZAT_MEDIA_ROOT:-/data/media}" . > "$media_archive"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$media_archive" > "${media_archive}.sha256"
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$media_archive" > "${media_archive}.sha256"
  fi
fi

echo "[backup] ${RETENTION_DAYS} günden eski yedekler temizleniyor..."
find "$BACKUP_DIR" -type f \( -name 'bizzat-db-*.dump*' -o -name 'bizzat-media-*.tar.gz*' \) \
  -mtime "+${RETENTION_DAYS}" -delete

echo "[backup] Tamamlandı: $dump_file"
