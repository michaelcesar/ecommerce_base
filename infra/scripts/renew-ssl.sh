#!/usr/bin/env bash
set -euo pipefail

COMPOSE_DIR="/srv/ecommerce-base/infra"
cd "${COMPOSE_DIR}"

docker run --rm \
  -v "${COMPOSE_DIR}/certbot/conf:/etc/letsencrypt" \
  -v "${COMPOSE_DIR}/certbot/www:/var/www/certbot" \
  certbot/certbot:latest renew --quiet

docker compose exec nginx nginx -s reload
echo "[ssl] renewal complete — $(date -u +%Y-%m-%dT%H:%M:%SZ)"
