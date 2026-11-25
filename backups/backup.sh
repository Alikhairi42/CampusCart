#!/bin/sh
set -e

while true; do
  FILE="/backups/campuscart-$(date +%F-%H:%M:%S).dump"
  pg_dump -h db -U "$POSTGRES_USER" -d "$POSTGRES_DB" -F c -f "$FILE"
  echo "wrote $FILE"
  find /backups -name '*.dump' -mtime +7 -delete
  sleep 86400
done