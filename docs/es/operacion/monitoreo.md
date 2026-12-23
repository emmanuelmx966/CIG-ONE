# Monitoreo

## Salud

| Comprobación | Comando | Esperado |
| --- | --- | --- |
| Sistema general | `curl -fs http://localhost:8080/api/version` | JSON con `version` y `postgres` (cadena 19.x) |
| Panel admin | `curl -fs http://localhost:8081/api/version` | ídem |
| Base de datos | `pg_isready -h 127.0.0.1 -U cigone` | accepting connections |
| Servicios | `systemctl status cig-one-app cig-one-admin` | active (running) |

## Logs

- Aplicaciones: `journalctl -u cig-one-app -u cig-one-admin -f` — **JSON estructurado** (una línea por evento: `ts`, `level`, `message`, contexto).
- Nivel de log: `CIG_LOG_LEVEL` (debug/info/warn/error) en `.env`.
- PostgreSQL: `journalctl -u postgresql@19-main -f` y `log/` del clúster.
- Auditoría funcional: la tabla `audit_log` (toda escritura con diff) — visible en *Administración → Auditoría*.

## Métricas clave a vigilar

| Métrica | Cómo | Umbral sugerido |
| --- | --- | --- |
| Sesiones activas | `SELECT count(*) FROM sessions WHERE expires_at > now();` | crecimiento anómalo |
| Intentos fallidos de login | `SELECT count(*) FROM login_attempts WHERE success = false AND attempted_at > now() - interval '1 hour';` | pico = ataque de fuerza bruta |
| Latencia del pool | logs de error de `pg` | cualquier error = revisar conexión |
| Espacio en disco | `df -h` | > 80% = limpiar respaldos antiguos |

## Reinicios y recuperación

```bash
systemctl restart cig-one-app cig-one-admin   # reinicio ordenado
# PostgreSQL caído: las apps devuelven error.dbUnavailable y se recuperan solas al volver la BD.
```

## Copia de seguridad del monitoreo

El endpoint `/api/version` es deliberadamente barato (sin sesión): sirve de health check para balanceadores, uptime robots o el healthcheck de Docker (ya configurado en `docker/docker-compose.yml`).
