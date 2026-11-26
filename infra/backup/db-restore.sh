#!/usr/bin/env bash
set -euo pipefail

# Verified PostgreSQL restore script for Bizzat single-VM Compose stack.
# Usage:
#   ./infra/backup/db-restore.sh /var/backups/bizzat/bizzat-db-20261126T030000Z.dump --confirm

COMPOSE_FILE="${COMPOSE_FILE:-compose.prod.yml}"
ENV_FILE="${ENV_FILE:-.env.prod}"

if [[ $# -lt 2 ]] || [[ "$2" != "--confirm" ]]; then
  echo "Kullanım: $0 <dump-dosyasi> --confirm" >&2
  echo "Uyarı: Bu işlem hedef veritabanındaki mevcut nesneleri temizleyip yedekten geri yükler." >&2
  exit 1
fi

dump_file="$1"

if [[ ! -f "$dump_file" ]]; then
  echo "ERROR: Dump dosyası bulunamadı: $dump_file" >&2
  exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: $ENV_FILE bulunamadı." >&2
  exit 1
fi

if [[ -f "${dump_file}.sha256" ]]; then
  echo "[restore] SHA-256 checksum doğrulanıyor..."
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum -c "${dump_file}.sha256"
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 -c "${dump_file}.sha256"
  fi
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

: "${POSTGRES_USER:?POSTGRES_USER is required in $ENV_FILE}"
: "${POSTGRES_DB:?POSTGRES_DB is required in $ENV_FILE}"

echo "[restore] Dump içeriği doğrulanıyor..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
  pg_restore --list < "$dump_file" > /dev/null

echo "[restore] PostgreSQL geri yüklemesi başlatılıyor: $POSTGRES_DB"
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T postgres \
  pg_restore \
    --username="$POSTGRES_USER" \
    --dbname="$POSTGRES_DB" \
    --clean \
    --if-exists \
    --no-owner \
    --no-privileges \
    --single-transaction \
  < "$dump_file"

echo "[restore] Tamamlandı. Uygulama readiness kontrolünü (/api/v1/ready) doğrula."
