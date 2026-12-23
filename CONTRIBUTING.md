# Contribuir a CIG ONE / Contributing to CIG ONE

¡Gracias por tu interés! / Thank you for your interest!

## Reglas de oro / Ground rules

- **Versiones exactas**: nunca `^` ni `~` en `package.json`; el lockfile se commitea. `scripts/check-guard.sh` falla la CI si se viola.
- **NUMERIC siempre**: cualquier columna decimal de negocio se declara `NUMERIC(p,s)` y su campo en el registro de módulos lleva la misma precisión. Nunca `FLOAT`/`REAL`/`DOUBLE PRECISION`.
- **Sin sintaxis frágil**: sin `enum`, sin `namespace`, sin decoradores, sin `any`, sin `middleware.ts`, sin APIs retiradas de Next.js (el guard lo verifica).
- **Sin admin por script**: el primer administrador se crea únicamente desde el navegador (asistente del panel). No añadas seeds de usuarios.
- **Bilingüe por defecto**: cada cadena de UI, validación y reporte existe en ES y EN (la prueba de paridad lo exige).

## Flujo de trabajo / Workflow

1. Crea una rama local (este repositorio no tiene remoto): `git checkout -b feat/mi-funcionalidad`.
2. Commits **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
3. Antes de integrar los cambios, en la raíz del repo:

```bash
npm run guard        # restricciones de sintaxis y versiones
npm run lint         # Biome
npm run typecheck    # TypeScript 7 estricto
npm test             # 148 pruebas (requiere PostgreSQL 19 de desarrollo)
npm run build        # ambas apps
```

4. Si tocas módulos o migraciones:
   - Nueva migración `migrations/NNNN_*.sql` (nunca edites una aplicada: el checksum la bloquea).
   - Si cambias el registro de módulos, regenera los manuales: `node scripts/gen-module-docs.mjs`.
   - Añade/ajusta pruebas: la suite paramétrica cubre los 45 módulos, así que un cambio de metadatos sin prueba se detecta solo.
5. Actualiza `CHANGELOG.md` (ES y EN) y, si aplica, la documentación de `docs/es` y `docs/en` (mantén ambos idiomas en paralelo).

## Convenciones de código / Code conventions

- Formato e importes: Biome (`npm run format`).
- Tipos: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` — usa `| undefined` explícito en props opcionales.
- Módulos: cada módulo vive en `packages/core/src/modules/<id>/index.ts` con entidades declarativas (helpers `entity()`, `str()`, `money()`…).
- Nombres: código y comentarios en inglés; contenido visible en ES y EN.
- Pruebas con justificación: cada archivo explica *qué valida y por qué importa* en su cabecera.

## Reporte de fallos / Bug reports

Abre un issue con: pasos para reproducir, puerto afectado (8080/8081), logs (`journalctl -u cig-one-*`) y versión (`/api/version`). ¿Es un fallo de seguridad? No abras issue público: revisa `SECURITY` en el panel de administración y contacta en privado.

## Licencia / License

CIG ONE es **software propietario** de Emmanuel Caballero de la Rosa (Tijuana, Baja California, México): lee [LICENSE.es.md](LICENSE.es.md) / [LICENSE.md](LICENSE.md). Al contribuir aceptas que todos tus aportes quedan bajo esa misma licencia propietaria y que los derechos te son cedidos al propietario. / CIG ONE is **proprietary software** owned by Emmanuel Caballero de la Rosa (Tijuana, Baja California, México): read [LICENSE.md](LICENSE.md) / [LICENSE.es.md](LICENSE.es.md). By contributing you agree that all your contributions fall under that same proprietary license and that the rights are assigned to the owner.
