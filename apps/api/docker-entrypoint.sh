#!/bin/sh
set -e

i=0
until npx prisma migrate deploy; do
  i=$((i + 1))
  if [ "$i" -ge 12 ]; then
    echo "Database still unreachable after $i tries."
    exit 1
  fi
  echo "Database unreachable, retry $i/12 in 5s"
  sleep 5
done

if [ -f dist/main.js ]; then
  exec node dist/main.js
fi
exec node dist/src/main.js
