#!/bin/sh
# Dumps the database to a compressed, timestamped file.
#   DATABASE_URL=postgresql://... ./scripts/backup.sh [output-dir]
# Keep the dumps OFF the server (object storage, another machine) and encrypted:
# they contain every member's name and email.
set -eu

: "${DATABASE_URL:?DATABASE_URL is required}"
dir="${1:-./backups}"
mkdir -p "$dir"
file="$dir/vote-$(date -u +%Y%m%dT%H%M%SZ).dump"

pg_dump --format=custom --no-owner --no-privileges --file="$file" "$DATABASE_URL"

# A dump that cannot be listed is not a backup.
pg_restore --list "$file" > /dev/null
echo "Backup written and readable: $file ($(wc -c < "$file") bytes)"
