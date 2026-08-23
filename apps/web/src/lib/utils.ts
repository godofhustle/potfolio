/** Мини-замена clsx: одна функция вместо зависимости ради одной функции. */
export const cx = (...values: Array<string | false | null | undefined>): string =>
  values.filter(Boolean).join(' ');

/** «≈10 000» и подобные значения не должны разрываться переносом. */
export const nbsp = (value: string): string => value.replace(/ /g, ' ');
