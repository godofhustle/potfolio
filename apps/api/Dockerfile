# syntax=docker/dockerfile:1.7
#
# Контекст сборки — корень репозитория: в монорепозитории с pnpm-воркспейсами
# lock-файл один на всех, и без него `--frozen-lockfile` невозможен.
#
# Prisma 7 работает через driver adapter, поэтому в образе нет ни бинарников
# Rust-движка, ни зависимости от версии openssl — на alpine это обычно первая
# и самая раздражающая проблема.

# ── Общая база ───────────────────────────────────────────────────────────────
FROM node:22-alpine AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /app

# ── Зависимости для сборки ───────────────────────────────────────────────────
FROM base AS deps
# .npmrc обязателен: в нём отключена авто-установка peer-зависимостей,
# и без него lockfile не сойдётся с настройками (ERR_PNPM_LOCKFILE_CONFIG_MISMATCH).
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY scripts ./scripts
COPY assets ./assets
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter @cv/api...

# ── Сборка ───────────────────────────────────────────────────────────────────
FROM deps AS build
COPY apps/api ./apps/api
# prebuild сам вызывает prisma generate — клиент попадает в dist вместе с кодом
RUN pnpm --filter @cv/api build

# ── Миграции ─────────────────────────────────────────────────────────────────
# Отдельный образ с CLI Prisma и tsx. Так production-образ остаётся без
# инструментов разработки, а миграции всё равно выполняются автоматически —
# в compose это одноразовый сервис, от которого зависит API.
FROM build AS migrator
WORKDIR /app/apps/api
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && pnpm exec prisma db seed"]

# ── Только production-зависимости ────────────────────────────────────────────
#
# Ни `pnpm install --prod`, ни `pnpm deploy` здесь не подходят: оба честно
# воспроизводят lockfile, а в нём `@prisma/client` привязан к своим
# необязательным peer-ам — CLI Prisma и TypeScript. Вместе с ними в образ
# приезжают Prisma Studio, pglite и effect: около 400 МБ кода, который в
# рантайме не выполняется ни разу.
#
# Поэтому манифест для рантайма собирается отдельно: только объявленные
# production-зависимости, с точными версиями из уже разрешённого дерева.
# npm ставит по нему ровно эти пакеты и необязательные peer-ы не подтягивает.
FROM deps AS prod-deps
RUN mkdir -p /prod && node scripts/runtime-manifest.mjs apps/api > /prod/package.json
RUN cd /prod && npm install --omit=dev --omit=optional --ignore-scripts --no-audit --no-fund

# ── Рантайм ──────────────────────────────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production

# Свой пользователь: root внутри контейнера — лишний риск без единой выгоды
RUN addgroup -g 1001 -S nodejs && adduser -u 1001 -S nestjs -G nodejs

WORKDIR /app
COPY --from=prod-deps --chown=nestjs:nodejs /prod/node_modules ./node_modules
COPY --from=prod-deps --chown=nestjs:nodejs /prod/package.json ./package.json
COPY --from=build --chown=nestjs:nodejs /app/apps/api/dist ./dist

USER nestjs
EXPOSE 4000

CMD ["node", "dist/main.js"]
