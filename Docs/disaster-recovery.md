# Disaster recovery

## What is backed up
The Postgres database (`marketplace`), schema and data, in pg_dump
custom format.

## How
A `db-backup` container runs `backups/backup.sh`: dump every 24h to
`./backups/`, filename `campuscart-YYYY-MM-DD-HHMMSS.dump`. Dumps
older than 7 days are deleted.

## Where
`./backups/` on the host (bind mount, not a Docker volume — so the
dumps survive `docker compose down -v`).

## Restore
    make restore BACKUP_FILE=backups/campuscart-2026-11-14-225253.dump

Or the most recent:
    make restore BACKUP_FILE=$(ls -t backups/*.dump | head -1)

## Last tested
2026-11-14 — truncated the `users` table (7 rows), restored from an
automated dump, 7 rows recovered.