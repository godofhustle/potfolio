import { fullYearsSince, yearsSinceYear } from './dates';

describe('fullYearsSince', () => {
  const birth = new Date(Date.UTC(2008, 7, 1));

  it('считает полные годы', () => {
    expect(fullYearsSince(birth, new Date(Date.UTC(2026, 7, 23)))).toBe(18);
  });

  it('не засчитывает год до дня рождения', () => {
    expect(fullYearsSince(birth, new Date(Date.UTC(2026, 6, 31)))).toBe(17);
  });

  it('засчитывает ровно в день рождения', () => {
    expect(fullYearsSince(birth, new Date(Date.UTC(2026, 7, 1)))).toBe(18);
  });

  it('не уходит в минус на будущей дате', () => {
    expect(fullYearsSince(birth, new Date(Date.UTC(2000, 0, 1)))).toBe(0);
  });
});

describe('yearsSinceYear', () => {
  it('считает разницу лет', () => {
    expect(yearsSinceYear(2021, new Date(Date.UTC(2026, 0, 1)))).toBe(5);
  });

  it('не уходит в минус', () => {
    expect(yearsSinceYear(2030, new Date(Date.UTC(2026, 0, 1)))).toBe(0);
  });
});
