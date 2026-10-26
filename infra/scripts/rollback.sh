#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="/srv/ecommerce-base"
COMPOSE_DIR="${REPO_DIR}/infra"
STATE_FILE="${REPO_DIR}/.deploy-state.json"

cd "${COMPOSE_DIR}"

if [ ! -f "${STATE_FILE}" ]; then
  echo "[rollback] no state file found at ${STATE_FILE}" >&2
  exit 1
fi

PREVIOUS_TAG=$(jq -r '.previous_tag // empty' "${STATE_FILE}" 2>/dev/null || true)
CURRENT_TAG=$(jq -r '.tag // empty' "${STATE_FILE}" 2>/dev/null || true)

if [ -z "${PREVIOUS_TAG}" ]; then
  echo "[rollback] no previous_tag in state file — cannot rollback" >&2
  exit 1
fi

echo "[rollback] ${CURRENT_TAG} → ${PREVIOUS_TAG}"

sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${PREVIOUS_TAG}|" .env

docker compose pull api web
docker compose up -d --no-deps api web

sleep 10

if ! "${COMPOSE_DIR}/scripts/health-check.sh"; then
  echo "[rollback] health check failed after rollback" >&2
  exit 1
fi

echo "{\"tag\":\"${PREVIOUS_TAG}\",\"previous_tag\":\"${CURRENT_TAG}\",\"deployed_at\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}" > "${STATE_FILE}"
echo "[rollback] done — running ${PREVIOUS_TAG}"
