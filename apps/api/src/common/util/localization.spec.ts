import { Locale } from '../../generated/prisma/enums';
import { FALLBACK_LOCALE, pickTranslation, translationsFor } from './localization';

describe('translationsFor', () => {
  it('для запасного языка не дублирует его в фильтре', () => {
    expect(translationsFor(Locale.RU)).toEqual({ where: { locale: { in: [Locale.RU] } } });
  });

  it('для остальных языков забирает перевод и запасной за один запрос', () => {
    expect(translationsFor(Locale.EN)).toEqual({
      where: { locale: { in: [Locale.EN, FALLBACK_LOCALE] } },
    });
  });
});

describe('pickTranslation', () => {
  const ru = { locale: Locale.RU, title: 'Русский' };
  const en = { locale: Locale.EN, title: 'English' };

  it('берёт точное совпадение', () => {
    expect(pickTranslation([ru, en], Locale.EN, 'test')).toBe(en);
  });

  it('откатывается на запасной язык, если перевода нет', () => {
    expect(pickTranslation([ru], Locale.EN, 'test')).toBe(ru);
  });

  it('берёт первый доступный, если нет даже запасного', () => {
    expect(pickTranslation([en], Locale.RU, 'test')).toBe(en);
  });

  it('падает, если переводов нет вовсе — это дефект данных, а не пустая карточка', () => {
    expect(() => pickTranslation([], Locale.RU, 'project:x')).toThrow(/project:x/);
  });
});
