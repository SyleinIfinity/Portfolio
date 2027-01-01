#!/bin/sh
set -eu
node_modules/.bin/tsc -p apps/api/tsconfig.build.json --incremental false
d=$(mktemp -d)
initdb -D "$d/db" --locale=C -E UTF8 >/dev/null
pg_ctl -D "$d/db" -o "-k $d -h ''" -l "$d/log" start
trap 'pg_ctl -D "$d/db" stop && rm -rf "$d"' EXIT
for migration in apps/api/prisma/migrations/*/migration.sql; do
  psql -X -h "$d" -d postgres -v ON_ERROR_STOP=1 -q -f "$migration"
done
export MEDIA_DIR="$d/media"
export DATABASE_URL="postgresql://$(id -un)@localhost/postgres?host=$d"
export SIGNING_PRIVATE_KEY=$(openssl rand -base64 32)
node deploy/export-demo.cjs
