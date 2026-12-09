#!/bin/sh
sleep 60 # waiting for migrations to complet
while true; do
  FILE="/backups/campuscart-$(date +%F-%H%M%S).dump"
  TMP="$FILE.tmp" # tmp to test fails first (empty ectt.)

  if pg_dump -h db -U "$POSTGRES_USER" -d "$POSTGRES_DB" -F c -f "$TMP"; then
    mv "$TMP" "$FILE"
    echo "wrote $FILE"
  else
    rm -f "$TMP"
    echo "backup FAILED at $(date)" >&2
  fi
  find /backups -name '*.dump' -mtime +7 -delete
  sleep 3600 # every hour
done