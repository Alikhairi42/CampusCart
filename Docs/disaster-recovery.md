# Disaster recovery

## What is backed up
The PostgreSQL database (schema and data) in `pg_dump` custom format.
Uploaded files in `backend/uploads/` are not backed up.

## How
The `db-backup` container runs `backups/backup.sh`:

- waits 60 s after the container starts (to let migrations run first; it does not check that they did), then dumps once every 24 h;
- writes to `campuscart-YYYY-MM-DD-HHMMSS.dump.tmp` and renames it to `campuscart-YYYY-MM-DD-HHMMSS.dump` only if `pg_dump` succeeds;
- on failure, deletes the `.tmp`, logs `backup FAILED` and tries again on the next cycle (24 h later); the container keeps running;
- deletes `*.dump` files older than 7 days in `./backups/`, including `manual-*.dump`.

`make backup` writes a manual dump to `backups/manual-YYYY-MM-DD-HHMMSS.dump`.

Check the backup container's log:

```bash
docker compose logs db-backup
```

## Where
`./backups/` on the host. It is a bind mount, so dumps survive `make fclean` (`docker compose down -v`).

## Before restoring: inspect the dump
A dump can be valid and still empty. Each container start produces a dump 60 s later, so after a reset (`make fclean && make up`) the newest dump is of an empty database. `make restore` runs `pg_restore --clean`, which drops the live tables first: restoring an empty dump deletes the live data.

Always check row counts before restoring. Pick a file (here, the most recent one):

```bash
ls -lt backups/*.dump
F=$(ls -t backups/*.dump | head -1); echo "$F"
```

To pick a specific file instead, set `F` to it, e.g. `F=backups/manual-2026-12-04-233950.dump`.

Count rows in the main tables of that dump (read-only, the database is not touched):

```bash
for t in users products; do printf '%s: ' "$t"; docker compose exec -T db pg_restore -a -t "$t" -f - < "$F" | awk '/^COPY /{on=1;next} /^\\\.$/{on=0} on{n++} END{print n+0}'; done
```

If the counts are 0 or lower than expected, pick an older file and check again.

## Restore
With `F` set to a dump you inspected:

```bash
make restore BACKUP_FILE="$F"
```

`make restore` refuses to run without `BACKUP_FILE` or if the file does not exist. `BACKUP_FILE` is not set in `.env`, so it must be given on the command line.

Then check the data and the status endpoint:

```bash
curl -k https://localhost:8443/api/status
```

## Last tested
2026-12-05, with real data. Restoring an empty automated dump over the live database deleted the data; it was then recovered by restoring a dump that contained data. At the time of writing, `backups/campuscart-2026-12-04-233447.dump` contains 0 users and 0 products, and `backups/manual-2026-12-04-233950.dump` contains 2 users and 3 products. The inspection step above was added as a result.
