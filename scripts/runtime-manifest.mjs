#!/usr/bin/env node
/**
 * Собирает минимальный package.json для production-образа API.
 *
 * Зачем это нужно. `@prisma/client` объявляет `prisma` и `typescript`
 * необязательными peer-зависимостями. Раз оба пакета есть в devDependencies
 * того же приложения, pnpm фиксирует в lockfile вариант клиента, привязанный
 * к этим peer-ам, — и любая установка по этому lockfile обязана их принести.
 * В образ приезжают CLI Prisma, Prisma Studio, pglite, effect и TypeScript:
 * около 400 МБ кода, который в рантайме не выполняется ни разу. Ни `--prod`,
 * ни `pnpm deploy` этого не меняют: они честно воспроизводят lockfile.
 *
 * Что делает скрипт. Берёт список production-зависимостей приложения и
 * подставляет ТОЧНЫЕ версии, которые pnpm уже разрешил в дереве сборки.
 * По такому манифесту npm ставит ровно эти пакеты: необязательные peer-ы он,
 * в отличие от pnpm, не подтягивает.
 *
 * Прямые зависимости зафиксированы точно, поэтому сборка воспроизводима в той
 * же мере, что и обычный `npm ci` по lockfile прямых версий.
 *
 *   node scripts/runtime-manifest.mjs apps/api > /prod/package.json
 */
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const packageDir = resolve(process.argv[2] ?? 'apps/api');

const manifest = JSON.parse(await readFile(join(packageDir, 'package.json'), 'utf8'));
const declared = Object.keys(manifest.dependencies ?? {});

if (declared.length === 0) {
  throw new Error(`У пакета в ${packageDir} нет production-зависимостей — нечего собирать.`);
}

/** Точные версии из уже разрешённого дерева pnpm. */
const listed = JSON.parse(
  execFileSync('pnpm', ['list', '--prod', '--depth', '0', '--json'], {
    cwd: packageDir,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  }),
);

const resolved = listed[0]?.dependencies ?? {};
const dependencies = {};
const missing = [];

for (const name of declared.sort()) {
  const version = resolved[name]?.version;
  if (!version) {
    missing.push(name);
    continue;
  }
  dependencies[name] = version;
}

if (missing.length > 0) {
  throw new Error(
    `Не удалось определить версии для: ${missing.join(', ')}. ` +
      'Похоже, зависимости не установлены — запустите pnpm install.',
  );
}

process.stdout.write(
  `${JSON.stringify(
    {
      name: `${manifest.name}-runtime`,
      version: manifest.version,
      private: true,
      description: 'Сгенерированный манифест production-зависимостей. Не редактируйте вручную.',
      engines: manifest.engines,
      dependencies,
    },
    null,
    2,
  )}\n`,
);
