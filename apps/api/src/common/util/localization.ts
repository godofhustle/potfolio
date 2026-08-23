import { Locale } from '../../generated/prisma/enums';

/** RU — язык оригинала: на него откатываемся, если перевода нет. */
export const FALLBACK_LOCALE: Locale = Locale.RU;

/**
 * Prisma-фильтр, который забирает нужный перевод и запасной одним запросом.
 * Благодаря ему на всё дерево контента уходит ровно один SELECT на сущность —
 * DataLoader здесь был бы решением несуществующей проблемы.
 */
export function translationsFor(locale: Locale) {
  const locales = locale === FALLBACK_LOCALE ? [FALLBACK_LOCALE] : [locale, FALLBACK_LOCALE];
  return { where: { locale: { in: locales } } } as const;
}

/**
 * Выбирает перевод: точное совпадение → запасной язык → первый доступный.
 * Бросает исключение, только если переводов нет вообще — это дефект данных,
 * и молча отдавать пустую карточку хуже, чем упасть.
 */
export function pickTranslation<T extends { locale: Locale }>(
  translations: readonly T[],
  locale: Locale,
  context: string,
): T {
  const exact = translations.find((item) => item.locale === locale);
  if (exact) return exact;

  const fallback = translations.find((item) => item.locale === FALLBACK_LOCALE);
  if (fallback) return fallback;

  const [first] = translations;
  if (first) return first;

  throw new Error(`Нет ни одного перевода для «${context}» (запрошен ${locale}).`);
}
