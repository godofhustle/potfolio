import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Шрифты для ImageResponse.
 *
 * next/font отдаёт CSS-переменные для браузера, но Satori нужен сам файл, —
 * поэтому TTF лежат в репозитории и читаются с диска. Подмножество включает
 * кириллицу: без неё имя на превью превратилось бы в прямоугольники.
 */
const FONT_DIR = join(process.cwd(), 'src', 'assets', 'fonts');

export interface OgFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500;
  style: 'normal';
}

const toArrayBuffer = (buffer: Buffer): ArrayBuffer =>
  buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;

export async function loadOgFonts(): Promise<OgFont[]> {
  const [display, sans] = await Promise.all([
    readFile(join(FONT_DIR, 'PlayfairDisplay-Medium.ttf')),
    readFile(join(FONT_DIR, 'Inter-Medium.ttf')),
  ]);

  return [
    { name: 'Playfair Display', data: toArrayBuffer(display), weight: 500, style: 'normal' },
    { name: 'Inter', data: toArrayBuffer(sans), weight: 500, style: 'normal' },
  ];
}
