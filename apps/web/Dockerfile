# syntax=docker/dockerfile:1.7
#
# Next.js собирается в режиме standalone: в образ попадает сервер и ровно те
# файлы node_modules, которые он действительно требует. Копировать весь
# node_modules монорепозитория ради витрины было бы расточительно.

FROM node:22-alpine AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /app

# ── Зависимости ──────────────────────────────────────────────────────────────
FROM base AS deps
# .npmrc обязателен: в нём отключена авто-установка peer-зависимостей,
# и без него lockfile не сойдётся с настройками (ERR_PNPM_LOCKFILE_CONFIG_MISMATCH).
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY scripts ./scripts
COPY assets ./assets
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter @cv/web...

# ── Сборка ───────────────────────────────────────────────────────────────────
FROM deps AS build

# NEXT_PUBLIC_* вшиваются в клиентский бандл во время сборки, поэтому приходят
# аргументами, а не переменными окружения контейнера: подменить их потом
# уже нельзя, и молчаливое расхождение хуже явного аргумента.
ARG NEXT_PUBLIC_API_URL=http://localhost:4000
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_TELEMETRY_DISABLED=1

COPY apps/web ./apps/web
# Схема GraphQL нужна кодогенератору: типы операций выводятся из неё,
# и без файла сборка честно упадёт, а не соберёт витрину со старыми типами.
COPY apps/api/schema.gql ./apps/api/schema.gql

RUN pnpm --filter @cv/web codegen && pnpm --filter @cv/web build

# ── Рантайм ──────────────────────────────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1

RUN addgroup -g 1001 -S nodejs && adduser -u 1001 -S nextjs -G nodejs

COPY --from=build --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public
COPY --from=build --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static

USER nextjs
WORKDIR /app/apps/web
EXPOSE 3000
ENV PORT=3000 HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
