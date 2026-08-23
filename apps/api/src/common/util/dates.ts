/**
 * Возраст и стаж считаются на лету, а не хранятся числом: иначе визитка
 * «стареет» в базе и однажды покажет неверные цифры.
 */
export function fullYearsSince(date: Date, now: Date = new Date()): number {
  let years = now.getUTCFullYear() - date.getUTCFullYear();

  const monthDelta = now.getUTCMonth() - date.getUTCMonth();
  const dayDelta = now.getUTCDate() - date.getUTCDate();
  if (monthDelta < 0 || (monthDelta === 0 && dayDelta < 0)) {
    years -= 1;
  }

  return Math.max(0, years);
}

/** Приблизительный стаж по году начала — «с 2021» превращается в «4 года». */
export function yearsSinceYear(year: number, now: Date = new Date()): number {
  return Math.max(0, now.getUTCFullYear() - year);
}
