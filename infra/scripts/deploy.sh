#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="/srv/ecommerce-base"
COMPOSE_DIR="${REPO_DIR}/infra"
STATE_FILE="${REPO_DIR}/.deploy-state.json"

TAG="${1:-}"
if [ -z "${TAG}" ]; then
  echo "[deploy] usage: $0 <image-tag>" >&2
  exit 1
fi

PREVIOUS_TAG=""
if [ -f "${STATE_FILE}" ]; then
  PREVIOUS_TAG=$(jq -r '.tag // empty' "${STATE_FILE}" 2>/dev/null || true)
fi

echo "[deploy] starting: tag=${TAG} previous=${PREVIOUS_TAG:-none}"

cd "${COMPOSE_DIR}"

if ! grep -q "^IMAGE_TAG=" .env 2>/dev/null; then
  echo "IMAGE_TAG=${TAG}" >> .env
else
  sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${TAG}|" .env
fi

docker compose pull api web

docker compose up -d --no-deps api web

echo "[deploy] waiting for services to stabilize..."
sleep 15

if ! "${COMPOSE_DIR}/scripts/health-check.sh"; then
  echo "[deploy] health check failed — rolling back to ${PREVIOUS_TAG:-unknown}" >&2
  if [ -n "${PREVIOUS_TAG}" ]; then
    sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=${PREVIOUS_TAG}|" .env
    docker compose pull api web
    docker compose up -d --no-deps api web
    echo "[deploy] rollback complete" >&2
  fi
  exit 1
fi

echo "{\"tag\":\"${TAG}\",\"previous_tag\":\"${PREVIOUS_TAG}\",\"deployed_at\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}" > "${STATE_FILE}"
echo "[deploy] done — running ${TAG}"
