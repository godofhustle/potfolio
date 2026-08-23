import { resolve } from 'node:path';
import { z } from 'zod';

/**
 * Конфигурация проверяется один раз при старте: приложение либо поднимается
 * с корректными значениями, либо падает с понятным сообщением. Никаких
 * `process.env.FOO!` в бизнес-коде.
 */
const rawSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL обязателен'),

  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  PUBLIC_WEB_URL: z.string().default('http://localhost:3000'),
  PUBLIC_API_URL: z.string().default('http://localhost:4000'),

  GRAPHQL_PLAYGROUND: z.string().optional(),
  GRAPHQL_MAX_COMPLEXITY: z.coerce.number().int().positive().default(800),

  CONTACT_HASH_SALT: z.string().default('dev-salt-not-for-production'),
  CONTACT_RATE_LIMIT: z.coerce.number().int().positive().default(3),
  CONTACT_RATE_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
});

const TRUTHY = new Set(['1', 'true', 'yes', 'on']);

export type AppConfig = ReturnType<typeof buildConfig>;

function buildConfig(env: NodeJS.ProcessEnv) {
  const parsed = rawSchema.safeParse(env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  • ${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Некорректная конфигурация окружения:\n${issues}`);
  }

  const value = parsed.data;
  const isProduction = value.NODE_ENV === 'production';

  const corsOrigins = value.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (isProduction && corsOrigins.includes('*')) {
    throw new Error('CORS_ORIGINS="*" запрещён в production — перечислите домены явно.');
  }

  if (isProduction && value.CONTACT_HASH_SALT === 'dev-salt-not-for-production') {
    throw new Error('CONTACT_HASH_SALT должен быть переопределён в production.');
  }

  const playground =
    value.GRAPHQL_PLAYGROUND === undefined
      ? !isProduction
      : TRUTHY.has(value.GRAPHQL_PLAYGROUND.toLowerCase());

  return {
    env: value.NODE_ENV,
    isProduction,
    isDevelopment: value.NODE_ENV === 'development',
    port: value.API_PORT,

    database: {
      url: value.DATABASE_URL,
    },

    http: {
      corsOrigins,
      publicWebUrl: stripTrailingSlash(value.PUBLIC_WEB_URL),
      publicApiUrl: stripTrailingSlash(value.PUBLIC_API_URL),
    },

    graphql: {
      /** Sandbox и интроспекция — одна ручка: включено вместе, выключено вместе. */
      playground,
      maxComplexity: value.GRAPHQL_MAX_COMPLEXITY,
    },

    contact: {
      hashSalt: value.CONTACT_HASH_SALT,
      rateLimit: value.CONTACT_RATE_LIMIT,
      rateTtlSeconds: value.CONTACT_RATE_TTL_SECONDS,
    },

    assets: {
      /**
       * Ассеты лежат в src/assets и копируются в dist/assets на сборке
       * (см. nest-cli.json). __dirname указывает внутрь src/config или
       * dist/config, поэтому один и тот же путь верен в обоих режимах.
       */
      dir: resolve(__dirname, '..', 'assets'),
    },
  } as const;
}

function stripTrailingSlash(url: string): string {
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

/** Загрузчик для `ConfigModule.forRoot({ load: [appConfig] })`. */
export const appConfig = (): AppConfig => buildConfig(process.env);

export { buildConfig as buildConfigForTest };
