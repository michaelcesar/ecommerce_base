#!/usr/bin/env bash
#
# Runs the same jobs as .github/workflows/ci.yml, locally, before code
# reaches GitHub: a scan for committed credentials, lint (ESLint/next lint +
# Prettier), type check (tsc --noEmit), unit tests (Jest + Vitest, backend
# against a real Postgres), the dependency audit, and the Docker image build
# for both backend and frontend.
#
# It checks a clean clone of one commit, never the working tree, so
# untracked files, local-only docs and the local node_modules cannot hide a
# failure that GitHub would see.
#
# The test job needs a real database, so the script brings up a throwaway
# postgres:16 and drops it on exit — the same boundary the GitHub Actions
# service container gives the real job.
#
# Usage:
#   scripts/ci-local.sh            # checks HEAD
#   scripts/ci-local.sh <commit>   # checks any other commit
#
# Called by .githooks/pre-push for every commit about to be pushed. Exits
# non-zero on the first failing job.
set -euo pipefail

REPO="$(git rev-parse --show-toplevel)"
COMMIT="$(git -C "$REPO" rev-parse --verify "${1:-HEAD}^{commit}")"
PG_NAME="ecommerce-base-ci-pg-$$"
WORKDIR="$(mktemp -d -t ecommerce-base-ci-XXXXXX)"

cleanup() {
  docker rm -f "$PG_NAME" >/dev/null 2>&1 || true
  rm -rf "$WORKDIR"
}
trap cleanup EXIT

step() { printf '\n▶ %s\n' "$1"; }

step "Local CI for ${COMMIT:0:12} (clean clone)"
git clone --quiet --no-hardlinks "$REPO" "$WORKDIR/repo"
git -C "$WORKDIR/repo" checkout --quiet "$COMMIT"
cd "$WORKDIR/repo"

# First job, on purpose: a key that reaches GitHub cannot be taken back. Same
# scan as the workflow's `secrets` job, over the clone.
step "Committed credentials"
if git ls-files | grep -E '(^secure/|\.pem$|\.p12$|\.pfx$|\.jks$|\.keystore$|\.key$|-service-account\.json$|service-account.*\.json$|credentials.*\.json$|gcp-key.*\.json$|client_secret.*\.json$|(^|/)\.env(\.local|\.production|\.development|\.staging)?$)'; then
  echo "Credential file is committed — remove it and use an environment variable."
  exit 1
fi
if git grep -nE '"type": *"service_account"' -- '*.json'; then
  echo "Service account JSON is committed."
  exit 1
fi
echo "No committed credentials."

step "Starting throwaway Postgres"
docker run -d --rm --name "$PG_NAME" \
  -e POSTGRES_USER=ecommerce -e POSTGRES_PASSWORD=ecommerce -e POSTGRES_DB=ecommerce_base_ci \
  -p 5432:5432 postgres:16 >/dev/null
for _ in $(seq 1 60); do
  docker exec "$PG_NAME" pg_isready -U ecommerce -d ecommerce_base_ci >/dev/null 2>&1 && break
  sleep 1
done

for app in backend frontend; do
  step "${app}: install"
  (cd "$app" && pnpm install --frozen-lockfile)

  step "${app}: lint"
  if [[ "$app" == "backend" ]]; then
    (cd "$app" && npx eslint "{src,test}/**/*.ts")
  else
    (cd "$app" && npx next lint)
  fi
  (cd "$app" && npx prettier --single-quote --check "src/**/*.{ts,tsx,css}")

  step "${app}: typecheck"
  (cd "$app" && npx tsc --noEmit)

  step "${app}: test"
  if [[ "$app" == "backend" ]]; then
    (cd "$app" \
      && DATABASE_URL="postgresql://ecommerce:ecommerce@localhost:5432/ecommerce_base_ci" \
         JWT_ACCESS_SECRET=ci-local-secret-access \
         JWT_REFRESH_SECRET=ci-local-secret-refresh \
         MINIO_ACCESS_KEY=minio-ci \
         MINIO_SECRET_KEY=minio-ci-secret \
         MINIO_PUBLIC_URL=http://localhost:9000 \
         bash -c 'npx prisma generate && npx prisma migrate deploy && pnpm test')
  else
    (cd "$app" && pnpm test)
  fi

  step "${app}: dependency audit"
  (cd "$app" && pnpm audit --audit-level=high)

  step "${app}: Docker image build"
  docker build -q "$app" -t "ecommerce-base-${app}:ci" >/dev/null
done

step "Local CI passed for ${COMMIT:0:12}"
