import type { Locale } from './dictionary';

/**
 * «1 раз», «2 раза», «5 раз» — в русском три формы, и Intl.PluralRules знает,
 * какую выбрать. Хардкод «раз(а)» в скобках выглядит как недоделка, а именно
 * так обычно и выглядят счётчики на визитках.
 */
const FORMS: Record<Locale, Partial<Record<Intl.LDMLPluralRule, string>>> = {
  ru: { one: 'раз', few: 'раза', many: 'раз', other: 'раза' },
  en: { one: 'time', other: 'times' },
};

export function pluralize(locale: Locale, count: number): string {
  const rule = new Intl.PluralRules(locale === 'ru' ? 'ru-RU' : 'en-US').select(count);
  return FORMS[locale][rule] ?? FORMS[locale].other ?? '';
}

export const formatNumber = (locale: Locale, value: number): string =>
  new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US').format(value);

export const formatDate = (locale: Locale, value: string | Date): string =>
  new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
