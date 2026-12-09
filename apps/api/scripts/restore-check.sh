#!/bin/sh
# Proves a backup can be restored: loads it into a THROW-AWAY database, then
# checks that the data is there. Never point RESTORE_URL at production.
#   RESTORE_URL=postgresql://.../postgres ./scripts/restore-check.sh backups/x.dump
# Run this on a schedule (e.g. monthly). An untested backup is a hope, not a backup.
set -eu

dump="${1:?path to a .dump file}"
: "${RESTORE_URL:?RESTORE_URL is required (a server where a scratch database may be created)}"

scratch="restore_check_$(date -u +%s)"
admin_url="$RESTORE_URL"
scratch_url="$(echo "$RESTORE_URL" | sed "s#/[^/]*\$#/$scratch#")"

psql "$admin_url" -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"$scratch\""
trap 'psql "$admin_url" -c "DROP DATABASE IF EXISTS \"$scratch\"" >/dev/null' EXIT

pg_restore --no-owner --no-privileges --dbname="$scratch_url" "$dump"

users=$(psql "$scratch_url" -Atc 'SELECT count(*) FROM "User"')
ballots=$(psql "$scratch_url" -Atc 'SELECT count(*) FROM "Vote"')
receipts=$(psql "$scratch_url" -Atc 'SELECT count(*) FROM "VoteReceipt"')
echo "Restored OK: $users users, $receipts receipts, $ballots ballots"

# Every receipt should have its ballots (a ballot row per question).
if [ "$receipts" -gt 0 ] && [ "$ballots" -eq 0 ]; then
  echo "WARNING: receipts exist but there are no ballots" >&2
  exit 1
fi
