#!/usr/bin/env node
/**
 * Проверяет, что шрифты OG-картинки покрывают все символы контента.
 *
 * Зачем. Превью ссылки рисует Satori, а он берёт TTF с диска — подмножество
 * latin + cyrillic. Браузер в такой ситуации молча подставит системный шрифт,
 * Satori же нарисует пустой прямоугольник. Ровно так «≈10 000» в первом экране
 * превратилось в «▯10 000» на картинке, которую видит получатель ссылки, —
 * и заметить это можно было только глазами.
 *
 * Скрипт закрывает дыру: он берёт весь текст из файла контента и проверяет
 * каждый символ по таблице cmap обоих шрифтов.
 */
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const FONTS = [
  'apps/web/src/assets/fonts/Inter-Medium.ttf',
  'apps/web/src/assets/fonts/PlayfairDisplay-Medium.ttf',
];

const CONTENT = 'apps/api/prisma/content.ts';

/** Символы, которых в контенте нет, но которые рисует сама разметка картинки. */
const EXTRA_CHARACTERS = '·—';

// ── Разбор cmap ──────────────────────────────────────────────────────────────

function readCoveredCodepoints(buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const tableCount = view.getUint16(4);

  let cmapOffset = null;
  for (let i = 0; i < tableCount; i += 1) {
    const record = 12 + i * 16;
    const tag = String.fromCharCode(...buffer.subarray(record, record + 4));
    if (tag === 'cmap') cmapOffset = view.getUint32(record + 8);
  }

  if (cmapOffset === null) throw new Error('В шрифте нет таблицы cmap.');

  const covered = new Set();
  const subtableCount = view.getUint16(cmapOffset + 2);

  for (let i = 0; i < subtableCount; i += 1) {
    const record = cmapOffset + 4 + i * 8;
    const subtable = cmapOffset + view.getUint32(record + 4);
    const format = view.getUint16(subtable);

    if (format === 4) {
      const segCount = view.getUint16(subtable + 6) / 2;
      for (let seg = 0; seg < segCount; seg += 1) {
        const end = view.getUint16(subtable + 14 + seg * 2);
        const start = view.getUint16(subtable + 16 + segCount * 2 + seg * 2);
        if (start === 0xffff) continue;
        for (let cp = start; cp <= end; cp += 1) covered.add(cp);
      }
    } else if (format === 12) {
      const groups = view.getUint32(subtable + 12);
      for (let g = 0; g < groups; g += 1) {
        const offset = subtable + 16 + g * 12;
        const start = view.getUint32(offset);
        const end = view.getUint32(offset + 4);
        for (let cp = start; cp <= end; cp += 1) covered.add(cp);
      }
    }
  }

  return covered;
}

// ── Проверка ─────────────────────────────────────────────────────────────────

const content = await readFile(join(root, CONTENT), 'utf8');

/** Берём только строковые литералы: имена полей и код рисовать не придётся. */
const literals = content.match(/'(?:[^'\\]|\\.)*'/g) ?? [];
const used = new Set(
  [...literals.join(''), ...EXTRA_CHARACTERS].filter((char) => {
    const cp = char.codePointAt(0) ?? 0;
    // Управляющие символы и пробел шрифту рисовать не нужно
    return cp > 32 && cp !== 0x7f;
  }),
);

let failed = false;

for (const fontPath of FONTS) {
  const covered = readCoveredCodepoints(await readFile(join(root, fontPath)));
  const missing = [...used].filter((char) => !covered.has(char.codePointAt(0)));

  const name = fontPath.split('/').pop();
  if (missing.length === 0) {
    console.log(`✓ ${name.padEnd(28)} покрывает все ${used.size} символов контента`);
    continue;
  }

  failed = true;
  const detail = missing
    .map((char) => `${char} (U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')})`)
    .join(', ');
  console.error(`✗ ${name.padEnd(28)} не содержит: ${detail}`);
}

if (failed) {
  console.error(
    '\nЭти символы превратятся в пустые прямоугольники на OG-картинке.\n' +
      'Либо замените их в apps/api/prisma/content.ts, либо возьмите шрифт с более\n' +
      'широким покрытием (см. apps/web/src/assets/fonts/README.md).',
  );
  process.exit(1);
}
