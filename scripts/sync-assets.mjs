#!/usr/bin/env node
/**
 * Единственный источник правды для бинарных ассетов — папка /assets в корне.
 * Оба приложения потребляют их из разных мест, поэтому вместо трёх копий в git
 * мы держим одну и раскладываем её по местам назначения на postinstall.
 *
 *   assets/portrait.jpg          -> apps/web/public/portrait.jpg        (next/image оптимизирует сам)
 *   assets/aleksandr-lukin-cv-ru.pdf -> apps/web/public/…               (скачивание резюме)
 *   assets/portrait*.jpg + резюме -> apps/api/src/assets/                    (vCard, отдача файлов)
 *
 * Docker-образы копируют из /assets напрямую (контекст сборки — корень репозитория),
 * поэтому скрипт нужен только для локальной разработки.
 */
import { cp, mkdir, stat } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** @type {Array<[from: string, to: string]>} */
const MAP = [
  ['assets/portrait.jpg', 'apps/web/public/portrait.jpg'],
  ['assets/aleksandr-lukin-cv-ru.pdf', 'apps/web/public/aleksandr-lukin-cv-ru.pdf'],
  ['assets/portrait.jpg', 'apps/api/src/assets/portrait.jpg'],
  ['assets/portrait-vcard.jpg', 'apps/api/src/assets/portrait-vcard.jpg'],
  ['assets/aleksandr-lukin-cv-ru.pdf', 'apps/api/src/assets/aleksandr-lukin-cv-ru.pdf'],
];

const exists = async (p) =>
  stat(p)
    .then(() => true)
    .catch(() => false);

let copied = 0;
for (const [from, to] of MAP) {
  const src = join(root, from);
  const dest = join(root, to);

  if (!(await exists(src))) {
    console.warn(`[sync-assets] пропуск: нет исходника ${from}`);
    continue;
  }

  await mkdir(dirname(dest), { recursive: true });
  await cp(src, dest);
  copied += 1;
  console.log(`[sync-assets] ${from} → ${relative(root, dest)}`);
}

console.log(`[sync-assets] готово: ${copied}/${MAP.length}`);
