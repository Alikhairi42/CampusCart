# DevOps corrections — 4–5 December 2026

Following a full audit of the DevOps scope against the subject. 33 findings;
8 were acted on, the rest documented as known limitations.

## Blockers fixed (4 Dec)

**Backups were silently broken.** The newest automated dump contained an empty
database, and two dumps were 0 bytes — `pg_dump` had failed and `set -e` left
the file behind. The disaster-recovery procedure said "restore the most recent",
so following our own documentation would have destroyed live data.

- `backups/backup.sh` now dumps to `$FILE.tmp` and renames only on success, so a
  failed dump never produces a `.dump` file
- `set -e` removed: a failure is logged and the container keeps running
- a startup delay so the first dump happens after migrations, not before
- filenames no longer contain colons
- **reproduced the data loss and recovered from it** — 2 users / 3 products lost
  by restoring an empty dump, then restored from a good one. Restore verified.
- `Docs/disaster-recovery.md` now includes an inspect-before-restore step

**`make restore` could wipe the database by accident.** `BACKUP_FILE` was set in
`.env`, which defeated the usage guard — a bare `make restore` would have
restored a teammate's November dump over the live database. Removed from `.env`
and `.env.example`.

**The status page lied under failure.** With the database stopped it reported
`backend: down` while the backend was visibly answering. The 503 branch now
returns `backend: "up", database: "down"`, and the failure is logged so it
reaches Kibana.

**Two Grafana panels showed "No data"** — the business gauges they query had been
removed from `metrics.js`. Restored.

## Also fixed (4 Dec)

- **`/api/metrics` was publicly readable.** nginx prefix matching is
  case-sensitive and Express routing is not, so `/api/Metrics` returned the full
  metrics over the internet-facing port. Now blocked with
  `location ~* ^/api/+metrics`.
- **`make install` reordered.** The ILM policy was installed *after* Logstash had
  already created its first index, so that index had no retention policy. ILM now
  runs before Logstash starts. `sleep 45` replaced by polling Kibana's
  `/api/status` — that fixed sleep was what failed CI on a clean machine. nginx is
  restarted at the end so it re-resolves the backend's address.
- **README points at `make install`**, not `make up`. `make up` deliberately
  excludes ELK and is used by CI.

## Log archiving (5 Dec)

The ELK major requires "retention **and** archiving". We had retention only —
logs were deleted after 7 days and nothing kept a copy.

- `es_snapshots` volume mounted at `/snapshots`, with `path.repo` set
- filesystem snapshot repository `campuscart-backups`
- SLM policy `logstash-snapshots` (`monitoring/elasticsearch/slm-policy.json`):
  daily at 01:30, `logstash-*`, snapshots expire after 30 days
- `make elk-snapshots` chowns the volume, registers the repository and applies
  the policy; called from `make install`
- ILM delete phase now uses `wait_for_snapshot` — **an index cannot be deleted
  before it has been snapshotted**

Verified: snapshot `logstash-snap-2026.12.05`, 17 indices, 17 shards, 0 failed.

**One operational incident on the way:** the cluster went red. Diagnosed via
`_cluster/allocation/explain`, which named the disk watermark — the host was at
94%. Freed 11.5 GB of Docker build cache and triggered a reroute; cluster
returned to green.

## Still open

- `DatabaseDown` alert rule (`pg_up == 0`) — postgres-exporter runs but nothing
  alerts on it
- `make certs` regenerates the certificate on every run; should only generate if
  missing
- `make backup` still writes directly to its target file — the bug `backup.sh`
  just fixed
- Grafana dashboard: CPU panel plots a raw counter without `rate()`, some panels
  lack a `job` filter, one panel title is wrong
- `.env.example` offers `NGINX_HTTPS_PORT` but nginx hardcodes 8443

## Documented rather than fixed

nginx caches the upstream IP at startup · Alertmanager has no external receiver ·
Grafana, Kibana and Prometheus are plain HTTP on 127.0.0.1 · the TLS certificate
is self-signed · CI does not exercise ELK · Elasticsearch stops allocating shards
above 90% disk use