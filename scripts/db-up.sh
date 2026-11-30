#!/usr/bin/env bash
# Local development database bootstrap. Idempotent. Uses the local PostgreSQL service,
# or docker compose if no local service is available.
set -euo pipefail
DB_USER="${DB_USER:-phoenix}"
DB_PASS="${DB_PASS:-phoenix_dev_only}"
if command -v pg_ctlcluster >/dev/null 2>&1 || command -v service >/dev/null 2>&1 && [ -d /etc/postgresql ]; then
  (service postgresql start >/dev/null 2>&1 || true)
  run() { su postgres -c "psql -v ON_ERROR_STOP=1 -tAc \"$1\""; }
  [ "$(run "select 1 from pg_roles where rolname='${DB_USER}'")" = "1" ] || run "create role ${DB_USER} login password '${DB_PASS}'"
  for db in phoenix_dev phoenix_test; do
    [ "$(run "select 1 from pg_database where datname='${db}'")" = "1" ] || run "create database ${db} owner ${DB_USER}"
  done
  echo "PostgreSQL ready: phoenix_dev, phoenix_test (user ${DB_USER})"
else
  docker compose up -d db
fi
