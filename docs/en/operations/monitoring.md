# Monitoring

## Health

| Check | Command | Expected |
| --- | --- | --- |
| General system | `curl -fs http://localhost:8080/api/version` | JSON with `version` and `postgres` (19.x string) |
| Admin panel | `curl -fs http://localhost:8081/api/version` | same |
| Database | `pg_isready -h 127.0.0.1 -U cigone` | accepting connections |
| Services | `systemctl status cig-one-app cig-one-admin` | active (running) |

## Logs

- Applications: `journalctl -u cig-one-app -u cig-one-admin -f` — **structured JSON** (one line per event: `ts`, `level`, `message`, context).
- Log level: `CIG_LOG_LEVEL` (debug/info/warn/error) in `.env`.
- PostgreSQL: `journalctl -u postgresql@19-main -f` and the cluster's `log/` directory.
- Functional auditing: the `audit_log` table (every write with diff) — visible under *Administration → Audit*.

## Key metrics to watch

| Metric | How | Suggested threshold |
| --- | --- | --- |
| Active sessions | `SELECT count(*) FROM sessions WHERE expires_at > now();` | anomalous growth |
| Failed logins | `SELECT count(*) FROM login_attempts WHERE success = false AND attempted_at > now() - interval '1 hour';` | spike = brute-force attempt |
| Pool latency | `pg` error logs | any error = check connectivity |
| Disk space | `df -h` | > 80% = clean old backups |

## Restarts and recovery

```bash
systemctl restart cig-one-app cig-one-admin   # orderly restart
# PostgreSQL down: the apps return error.dbUnavailable and recover on their own when the DB returns.
```

## Monitoring the monitoring

The `/api/version` endpoint is deliberately cheap (no session): use it as the health check for load balancers, uptime robots or Docker's healthcheck (already configured in `docker/docker-compose.yml`).
