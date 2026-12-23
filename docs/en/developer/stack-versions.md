# Stack and exact versions

> Authoritative source: `package.json` + `package-lock.json` (committed). `.npmrc` enforces `save-exact`. The guard (`scripts/check-guard.sh`) fails if `^`/`~` appears.

## Pinned versions

| Component | Version | Role |
| --- | --- | --- |
| Node.js | ≥ 20.9 (development/CI on 24 LTS) | Runtime |
| TypeScript | **7.0.2** | Strict typing (native compiler) |
| Next.js | **16.4.6** | App Router, Route Handlers, Turbopack |
| React / React DOM | **19.3.1** | UI (19.3 line required by Next 16) |
| Tailwind CSS | **4.3.5** (+ `@tailwindcss/postcss` 4.3.5) | CSS-first styling with branding tokens |
| PostgreSQL | **19.0** | The only data engine |
| `pg` | 8.23.1 | Driver (NUMERIC → string) |
| `decimal.js` | 10.6.0 | Exact decimals |
| `@node-rs/argon2` | 2.2.2 | Native Argon2id |
| `zod` | 4.6.7 | Typed validation |
| `pdfkit` / `exceljs` | 0.21.0 / 4.4.0 | Reports |
| `vitest` + coverage-v8 | 5.1.2 | Tests |
| `@biomejs/biome` | 2.6.11 | Lint + format (replaces the removed `next lint`) |
| `lucide-react` | 1.95.0 | Iconography |

## Future-compatibility rules (spec section 3.2)

- No `^` or `~`: **every** dependency at an exact version; lockfile committed with sync verified in CI.
- **No `enum`** and **no `namespace`** (literal unions + `as const`), no decorators, no implicit or explicit `any`, no `middleware.ts` (no middleware at all; checks live in layouts and Route Handlers), no `next lint`, no removed APIs (`images.domains`, `serverRuntimeConfig`, `publicRuntimeConfig`, AMP).
- `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`.
- Supported Node parameters: the scripts use plain type stripping only (no experimental syntax).

The guard enforces each rule with `grep`/checks in CI: see `scripts/check-guard.sh`.
