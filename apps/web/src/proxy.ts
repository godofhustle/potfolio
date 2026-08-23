import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALES, isLocale } from '@/lib/i18n/dictionary';

/**
 * Корень сайта уводит на нужный язык.
 *
 * Язык выбирается по Accept-Language: англоязычный рекрутёр, открывший ссылку
 * из письма, попадает сразу на английскую версию и не ищет переключатель.
 * Ручной выбор всегда сильнее — он записан прямо в путь, и редирект его
 * не трогает.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const target = new URL(`/${pickLocale(request)}${pathname === '/' ? '' : pathname}`, request.url);
  target.search = request.nextUrl.search;

  return NextResponse.redirect(target);
}

function pickLocale(request: NextRequest): string {
  const header = request.headers.get('accept-language');
  if (!header) return DEFAULT_LOCALE;

  // Accept-Language: "en-GB,en;q=0.9,ru;q=0.8" — берём первый поддерживаемый,
  // уважая веса q.
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const quality = params.map((param) => param.trim()).find((param) => param.startsWith('q='));
      return {
        tag: (tag ?? '').toLowerCase().split('-')[0] ?? '',
        quality: quality ? Number.parseFloat(quality.slice(2)) : 1,
      };
    })
    .filter((item) => item.tag.length > 0)
    .sort((a, b) => b.quality - a.quality);

  return ranked.find((item) => isLocale(item.tag))?.tag ?? DEFAULT_LOCALE;
}

export const config = {
  // Статика, метафайлы и служебные маршруты редиректить не нужно.
  matcher: ['/((?!_next|api|favicon|icon|robots.txt|sitemap.xml|manifest.webmanifest|.*\\..*).*)'],
};
