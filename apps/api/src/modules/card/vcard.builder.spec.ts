import { buildVCard, foldLine } from './vcard.builder';

/**
 * vCard — единственный артефакт проекта, который читает не браузер, а
 * системное приложение «Контакты» на чужом телефоне. Отладить его на месте
 * нельзя, поэтому проверяем ровно те места, где самодельные генераторы ломаются.
 */
describe('foldLine', () => {
  it('не трогает строку короче 75 октетов', () => {
    expect(foldLine('FN:Ivan')).toBe('FN:Ivan');
  });

  it('сворачивает длинную латиницу через CRLF и пробел', () => {
    const line = `NOTE:${'a'.repeat(200)}`;
    const folded = foldLine(line);

    expect(folded).toContain('\r\n ');
    for (const segment of folded.split('\r\n')) {
      expect(Buffer.byteLength(segment, 'utf8')).toBeLessThanOrEqual(75);
    }
  });

  it('не разрывает кириллическую кодовую точку посередине', () => {
    // Каждая буква — два октета: наивная нарезка по символам развалила бы UTF-8
    const line = `NOTE:${'я'.repeat(120)}`;
    const folded = foldLine(line);

    for (const segment of folded.split('\r\n')) {
      expect(Buffer.byteLength(segment, 'utf8')).toBeLessThanOrEqual(75);
    }

    // Склеиваем обратно так, как это сделает читающий клиент
    const unfolded = folded.split('\r\n ').join('');
    expect(unfolded).toBe(line);
  });

  it('переживает эмодзи вне BMP', () => {
    const line = `NOTE:${'👨‍💻'.repeat(20)}`;
    const folded = foldLine(line);

    expect(folded.split('\r\n ').join('')).toBe(line);
  });
});

describe('buildVCard', () => {
  const base = {
    uid: 'urn:uuid:test',
    firstName: 'Александр',
    lastName: 'Лукин',
    fullName: 'Александр Лукин',
    title: 'Full-Stack разработчик',
    email: 'test@example.com',
    revision: new Date('2026-08-23T10:00:00.000Z'),
  };

  it('собирает обязательный каркас vCard 3.0', () => {
    const card = buildVCard(base);

    expect(card.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n')).toBe(true);
    expect(card.trimEnd().endsWith('END:VCARD')).toBe(true);
    expect(card).toContain('N:Лукин;Александр;;;');
    expect(card).toContain('FN:Александр Лукин');
  });

  it('экранирует спецсимволы значений', () => {
    const card = buildVCard({
      ...base,
      title: 'Разработчик, архитектор; ведущий\\наставник',
      note: 'Первая строка\nВторая строка',
    });

    // Сравниваем на развёрнутой карточке: длинное значение к этому моменту уже
    // свёрнуто, и посимвольное совпадение со свёрнутой строкой ничего не докажет.
    const unfolded = card.split('\r\n ').join('');

    expect(unfolded).toContain('TITLE:Разработчик\\, архитектор\\; ведущий\\\\наставник');
    // Перевод строки уезжает как литерал \n, а не как настоящий CRLF
    expect(unfolded).toContain('NOTE:Первая строка\\nВторая строка');

    const noteLine = unfolded.split('\r\n').find((line) => line.startsWith('NOTE:'));
    expect(noteLine).toBe('NOTE:Первая строка\\nВторая строка');
  });

  it('использует CRLF как разделитель строк', () => {
    const card = buildVCard(base);

    expect(card.includes('\r\n')).toBe(true);
    expect(card.replace(/\r\n/g, '').includes('\n')).toBe(false);
  });

  it('раскладывает телеграм в IMPP и X-SOCIALPROFILE, срезая «@»', () => {
    const card = buildVCard({ ...base, telegram: '@godofhustlee' });

    expect(card).toContain('IMPP;X-SERVICE-TYPE=Telegram:telegram:godofhustlee');
    expect(card).toContain('X-SOCIALPROFILE;TYPE=telegram:https://t.me/godofhustlee');
  });

  it('кладёт фото в base64 и сворачивает его по тем же правилам', () => {
    const card = buildVCard({
      ...base,
      photo: { type: 'JPEG', base64: 'A'.repeat(500) },
    });

    expect(card).toContain('PHOTO;ENCODING=b;TYPE=JPEG:');
    for (const segment of card.split('\r\n')) {
      expect(Buffer.byteLength(segment, 'utf8')).toBeLessThanOrEqual(75);
    }
  });

  it('пишет REV без миллисекунд — их не понимают старые клиенты', () => {
    const card = buildVCard(base);

    expect(card).toContain('REV:2026-08-23T10:00:00Z');
  });

  it('не добавляет ADR, если адреса нет', () => {
    expect(buildVCard(base)).not.toContain('ADR');
    expect(buildVCard({ ...base, city: 'Краснодар', country: 'Россия' })).toContain(
      'ADR;TYPE=WORK:;;;Краснодар;;;Россия',
    );
  });
});
