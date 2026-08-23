#!/usr/bin/env node
/**
 * Проверка контраста палитры.
 *
 * Оформительская система задаёт цвета залов, но не гарантирует читаемость:
 * исходный «graphite #595855» на putty даёт всего 4.01:1 и не проходит WCAG AA
 * для обычного текста. Поэтому приглушённый тон в проекте свой, а этот скрипт
 * не даёт молча вернуть недоступную пару — он падает в CI.
 *
 * Значения дублируют globals.css сознательно: тест не должен доверять тому же
 * источнику, который проверяет.
 */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (h) => {
  const [r, g, b] = hex(h).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

/** WCAG 2.1 AA: 4.5:1 для обычного текста. */
const AA_NORMAL = 4.5;

const ROOMS = [
  ['день · светлый зал', { bg: '#c4c3b6', fg: '#000000', muted: '#4a4945' }],
  ['день · тёмный зал', { bg: '#000000', fg: '#ffffff', muted: '#8f8e88' }],
  ['день · основание', { bg: '#ebebeb', fg: '#000000', muted: '#4a4945' }],
  ['ночь · светлый зал', { bg: '#111110', fg: '#e9e6dc', muted: '#9b998f' }],
  ['ночь · тёмный зал', { bg: '#c4c3b6', fg: '#000000', muted: '#4a4945' }],
  ['ночь · основание', { bg: '#0a0a09', fg: '#ddd9cd', muted: '#918f86' }],
  ['карточка визитки', { bg: '#e7e5e4', fg: '#000000', muted: '#4a4945' }],
];

let failed = 0;

for (const [name, room] of ROOMS) {
  for (const [role, color] of [
    ['основной', room.fg],
    ['приглушённый', room.muted],
  ]) {
    const value = contrast(color, room.bg);
    const ok = value >= AA_NORMAL;
    if (!ok) failed += 1;
    console.log(
      `${ok ? '✓' : '✗'} ${name.padEnd(20)} ${role.padEnd(14)} ${value.toFixed(2).padStart(5)}:1`,
    );
  }
}

if (failed > 0) {
  console.error(`\n${failed} пар(а) не проходит WCAG AA (${AA_NORMAL}:1). Поправьте токены.`);
  process.exit(1);
}

console.log('\nВсе пары цветов проходят WCAG 2.1 AA для обычного текста.');
