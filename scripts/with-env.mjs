#!/usr/bin/env node
/**
 * Запускает команду с переменными из корневого .env.
 *
 * Зачем: у dev-скриптов есть настройки, которые нужны ДО того, как приложение
 * успеет прочитать .env самостоятельно, — например порт, на который встаёт
 * next dev. Без обёртки `--port ${WEB_PORT}` разворачивается в пустую строку,
 * и сервер молча садится на 3000, игнорируя настройку.
 *
 *   node scripts/with-env.mjs pnpm --filter @cv/web dev
 */
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

loadEnv({ path: [resolve(root, '.env'), resolve(root, '.env.example')], quiet: true });

const [command, ...args] = process.argv.slice(2);

if (!command) {
  console.error('Использование: node scripts/with-env.mjs <команда> [аргументы…]');
  process.exit(1);
}

const child = spawn(command, args, { stdio: 'inherit', env: process.env, shell: false });

// Сигналы пробрасываем вниз, иначе Ctrl+C оставит дочерний процесс сиротой
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}

child.on('exit', (code, signal) => {
  process.exit(signal ? 1 : (code ?? 0));
});
