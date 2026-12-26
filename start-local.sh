#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -f .env.local-stack ]]; then node scripts/local-keys.mjs "${SITE_URL:-http://localhost:3000}"; fi
set -a
source .env.local-stack
set +a
stack=(docker compose --env-file .env.local-stack)
"${stack[@]}" up -d --wait db
sql=("${stack[@]}" exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres)
if [[ "$("${sql[@]}" -Atc "select count(*) from pg_roles where rolname='authenticator'")" == 0 ]]; then
  "${sql[@]}" -1 -v dbpass="$DB_PASSWORD" < server/local/roles.sql
fi
"${stack[@]}" up -d auth rest storage
for endpoint in http://127.0.0.1:55431/health http://127.0.0.1:55433/status; do
  curl --retry 30 --retry-connrefused --retry-delay 1 -fsS "$endpoint" >/dev/null
done
"${sql[@]}" -c 'create schema if not exists serenity_setup; create table if not exists serenity_setup.migrations(name text primary key);'
for file in supabase/migrations/*.sql; do
  name=$(basename "$file")
  if [[ "$("${sql[@]}" -Atc "select count(*) from serenity_setup.migrations where name='$name'")" == 0 ]]; then
    { cat "$file"; echo "insert into serenity_setup.migrations values ('$name');"; } | "${sql[@]}" -1
  fi
done
if [[ "$("${sql[@]}" -Atc 'select count(*) from public.programs')" == 0 ]]; then "${sql[@]}" -1 <supabase/seed.sql; fi
"${sql[@]}" -c "notify pgrst, 'reload schema'"
node scripts/upload-images.mjs
npm run build
exec npm start
