#!/usr/bin/env bash
set -euo pipefail

COMPOSE_DIR="/srv/ecommerce-base/infra"
BACKUP_DIR="/srv/ecommerce-base/backups/db"
TIMESTAMP=$(date -u +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/ecommerce_base_${TIMESTAMP}.sql.gz"
KEEP_COUNT=14

mkdir -p "${BACKUP_DIR}"

cd "${COMPOSE_DIR}"

source .env

docker compose exec -T postgres pg_dump \
  -U "${POSTGRES_USER}" \
  --no-owner \
  --no-acl \
  "${POSTGRES_DB}" | gzip > "${BACKUP_FILE}"

echo "[backup] saved ${BACKUP_FILE} ($(du -sh "${BACKUP_FILE}" | cut -f1))"

EXCESS=$(find "${BACKUP_DIR}" -name "*.sql.gz" -type f | sort | head -n "-${KEEP_COUNT}")
if [ -n "${EXCESS}" ]; then
  echo "${EXCESS}" | xargs rm --
  echo "[backup] pruned old backups, keeping last ${KEEP_COUNT}"
fi
