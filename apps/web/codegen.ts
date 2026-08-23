import type { CodegenConfig } from '@graphql-codegen/cli';

/**
 * Схема читается из файла, который NestJS генерирует из TypeScript-классов
 * (code-first). Получается сквозная типизация: модель Prisma → резолвер →
 * SDL → типы операций → пропсы React. Разъехаться на любом стыке нельзя —
 * сломается сборка.
 *
 * documentMode: 'string' отдаёт запросы обычными строками с приклеенным типом,
 * поэтому клиент — это `fetch`, а не рантайм Apollo на 40 КБ в бандле.
 */
const config: CodegenConfig = {
  schema: '../api/schema.gql',
  documents: ['src/**/*.{ts,tsx}', '!src/lib/gql/generated/**'],
  ignoreNoDocuments: true,
  generates: {
    './src/lib/gql/generated/': {
      preset: 'client',
      config: {
        documentMode: 'string',
        useTypeImports: true,
        enumsAsTypes: true,
        skipTypename: true,
      },
    },
  },
};

export default config;
