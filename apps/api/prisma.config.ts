import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'prisma/config';

/**
 * Единственный .env живёт в корне монорепозитория, но CLI Prisma запускается из
 * apps/api — поэтому путь задаём явно. Локальный apps/api/.env, если он есть,
 * имеет приоритет: dotenv не перезаписывает уже установленные переменные.
 */
loadEnv({ path: [resolve(__dirname, '.env'), resolve(__dirname, '../../.env')], quiet: true });

const databaseUrl = process.env.DATABASE_URL;

/**
 * Prisma 7 больше не читает `url` из datasource-блока и не подхватывает .env
 * автоматически — конфигурация CLI живёт здесь. Рантайм-подключение задаётся
 * отдельно, через driver adapter в PrismaService.
 *
 * `datasource` подставляется, только если переменная задана. Причина
 * практическая: `prisma generate` подключения не требует, но выполняется при
 * сборке Docker-образа, где базы ещё не существует. Обязательный `url` ронял бы
 * сборку на ровном месте. Командам, которым подключение действительно нужно
 * (`migrate`, `studio`), Prisma сама скажет о его отсутствии.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  ...(databaseUrl ? { datasource: { url: databaseUrl } } : {}),
});
