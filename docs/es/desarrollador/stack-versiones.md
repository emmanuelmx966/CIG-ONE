# Stack y versiones exactas

> Fuente autoritativa: `package.json` + `package-lock.json` (commiteados). `.npmrc` fuerza `save-exact`. El guard (`scripts/check-guard.sh`) falla si aparece `^`/`~`.

## Versiones fijadas

| Componente | Versión | Rol |
| --- | --- | --- |
| Node.js | ≥ 20.9 (desarrollo/CI sobre 24 LTS) | Runtime |
| TypeScript | **7.0.2** | Tipado estricto (compilador nativo) |
| Next.js | **16.4.6** | App Router, Route Handlers, Turbopack |
| React / React DOM | **19.3.1** | UI (línea 19.3 requerida por Next 16) |
| Tailwind CSS | **4.3.5** (+ `@tailwindcss/postcss` 4.3.5) | Estilos CSS-first con tokens de branding |
| PostgreSQL | **19.0** | Único motor de datos |
| `pg` | 8.23.1 | Driver (NUMERIC → cadena) |
| `decimal.js` | 10.6.0 | Decimales exactos |
| `@node-rs/argon2` | 2.2.2 | Argon2id nativo |
| `zod` | 4.6.7 | Validación tipada |
| `pdfkit` / `exceljs` | 0.21.0 / 4.4.0 | Reportes |
| `vitest` + coverage-v8 | 5.1.2 | Pruebas |
| `@biomejs/biome` | 2.6.11 | Lint + formato (sustituye `next lint`, retirado) |
| `lucide-react` | 1.95.0 | Iconografía |

## Reglas de compatibilidad futura (sección 3.2 de la especificación)

- Sin `^` ni `~`: **todas** las dependencias con versión exacta; lockfile commiteado y sincronía verificada en CI.
- **Sin `enum`** ni **`namespace`** (uniones de literales + `as const`), sin decoradores, sin `any` implícito o explícito, sin `middleware.ts` (no se usa middleware; las verificaciones viven en layouts y Route Handlers), sin `next lint`, sin APIs retiradas (`images.domains`, `serverRuntimeConfig`, `publicRuntimeConfig`, AMP).
- `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`.
- Parámetros de Node soportados: los scripts usan solo *type stripping* (sin sintaxis experimental).

El guard aplica cada regla con `grep`/validaciones en la CI: ver `scripts/check-guard.sh`.
