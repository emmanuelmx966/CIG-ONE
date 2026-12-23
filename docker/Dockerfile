# ============================================================================
# CIG ONE — imagen de producción (multi-etapa).
# La base de datos SIEMPRE es PostgreSQL 19 externo (ver docker-compose.yml).
# ============================================================================
FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY packages/core/package.json packages/core/
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
RUN npm ci --ignore-scripts

FROM deps AS build
COPY . .
RUN npm run build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN apt-get update -y && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/packages ./packages
COPY --from=build /app/apps/web/.next ./apps/web/.next
COPY --from=build /app/apps/web/public ./apps/web/public
COPY --from=build /app/apps/web/package.json ./apps/web/
COPY --from=build /app/apps/web/next.config.ts ./apps/web/
COPY --from=build /app/apps/web/tsconfig.json ./apps/web/
COPY --from=build /app/apps/admin/.next ./apps/admin/.next
COPY --from=build /app/apps/admin/public ./apps/admin/public
COPY --from=build /app/apps/admin/package.json ./apps/admin/
COPY --from=build /app/apps/admin/next.config.ts ./apps/admin/
COPY --from=build /app/apps/admin/tsconfig.json ./apps/admin/
COPY migrations ./migrations
COPY seeders ./seeders
COPY scripts ./scripts
COPY package.json package-lock.json .npmrc ./
RUN groupadd -r cigone && useradd -r -g cigone cigone && chown -R cigone:cigone /app
USER cigone
EXPOSE 8080 8081
CMD ["bash", "-c", "node scripts/db/migrate.mjs && node scripts/db/seed.mjs && (npm run start:web &) && npm run start:admin"]
