#!/usr/bin/env bash
set -euo pipefail

COMPOSE_DIR="/srv/ecommerce-base/infra"
cd "${COMPOSE_DIR}"

source .env

if [ -z "${DOMAIN:-}" ] || [ -z "${LETSENCRYPT_EMAIL:-}" ]; then
  echo "[ssl] DOMAIN and LETSENCRYPT_EMAIL must be set in .env" >&2
  exit 1
fi

CERT_PATH="${COMPOSE_DIR}/certbot/conf/live/${DOMAIN}"

if [ ! -f "${CERT_PATH}/fullchain.pem" ]; then
  echo "[ssl] creating temporary self-signed cert for ${DOMAIN}"
  mkdir -p "${CERT_PATH}"
  openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
    -keyout "${CERT_PATH}/privkey.pem" \
    -out "${CERT_PATH}/fullchain.pem" \
    -subj "/CN=${DOMAIN}" \
    -quiet
fi

mkdir -p "${COMPOSE_DIR}/certbot/www"

echo "[ssl] starting nginx with temporary cert"
docker compose up -d nginx
sleep 5

echo "[ssl] requesting Let's Encrypt certificate for ${DOMAIN}"
docker run --rm \
  -v "${COMPOSE_DIR}/certbot/conf:/etc/letsencrypt" \
  -v "${COMPOSE_DIR}/certbot/www:/var/www/certbot" \
  certbot/certbot:latest certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email "${LETSENCRYPT_EMAIL}" \
  --agree-tos \
  --no-eff-email \
  -d "${DOMAIN}"

echo "[ssl] reloading nginx with real certificate"
docker compose exec nginx nginx -s reload

echo "[ssl] certificate issued for ${DOMAIN}"
echo "[ssl] add cron for renewal: 0 3 * * * ${COMPOSE_DIR}/scripts/renew-ssl.sh"
