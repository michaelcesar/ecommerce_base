#!/usr/bin/env bash
set -euo pipefail

RETRIES=12
DELAY=5

check_url() {
  local url="$1"
  local name="$2"
  for i in $(seq 1 "${RETRIES}"); do
    if curl -sf --max-time 5 "${url}" > /dev/null 2>&1; then
      echo "[health] ${name} OK"
      return 0
    fi
    echo "[health] ${name} — attempt ${i}/${RETRIES}, retrying in ${DELAY}s"
    sleep "${DELAY}"
  done
  echo "[health] ${name} failed after ${RETRIES} attempts" >&2
  return 1
}

check_url "http://localhost/api" "api"
check_url "http://localhost/" "web"
