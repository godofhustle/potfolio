/**
 * Сборка vCard 3.0 (RFC 2426).
 *
 * Почему 3.0, а не 4.0: у 3.0 самая широкая поддержка — iOS, Android, Outlook,
 * Google Contacts читают её без оговорок, тогда как 4.0 местами игнорируется.
 * Для визитки совместимость важнее новизны формата.
 *
 * Две вещи, на которых обычно ломаются самодельные генераторы:
 *   1. Экранирование `\`, `;`, `,` и переводов строки в значениях.
 *   2. Сворачивание длинных строк по 75 ОКТЕТОВ, а не символов. Для кириллицы
 *      это принципиально: наивный slice по символам режет UTF-8 посередине
 *      кодовой точки, и часть контактов приезжает «кракозябрами».
 */

export interface VCardUrl {
  label: string;
  url: string;
}

export interface VCardPhoto {
  /** JPEG | PNG — как требует параметр TYPE в vCard 3.0. */
  type: 'JPEG' | 'PNG';
  base64: string;
}

export interface VCardInput {
  uid: string;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  organization?: string;
  note?: string;
  email: string;
  urls?: VCardUrl[];
  /** Ник в Telegram без «@» — уезжает в IMPP и X-SOCIALPROFILE. */
  telegram?: string;
  city?: string;
  country?: string;
  photo?: VCardPhoto;
  revision?: Date;
}

const CRLF = '\r\n';
const MAX_OCTETS = 75;

/** RFC 2426 §5: обратный слэш, точка с запятой, запятая и перевод строки. */
function escapeValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Сворачивает строку по границе 75 октетов, никогда не разрывая кодовую точку.
 * Продолжение начинается с одного пробела — так предписывает RFC.
 */
export function foldLine(line: string): string {
  const chunks: string[] = [];
  let current = '';
  let currentOctets = 0;
  // Первая строка вмещает 75 октетов, продолжения — на один меньше из-за пробела.
  let limit = MAX_OCTETS;

  for (const char of line) {
    const octets = Buffer.byteLength(char, 'utf8');

    if (currentOctets + octets > limit) {
      chunks.push(current);
      current = '';
      currentOctets = 0;
      limit = MAX_OCTETS - 1;
    }

    current += char;
    currentOctets += octets;
  }

  chunks.push(current);
  return chunks.join(`${CRLF} `);
}

export function buildVCard(input: VCardInput): string {
  const revision = (input.revision ?? new Date()).toISOString().replace(/\.\d{3}Z$/, 'Z');

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeValue(input.lastName)};${escapeValue(input.firstName)};;;`,
    `FN:${escapeValue(input.fullName)}`,
    `TITLE:${escapeValue(input.title)}`,
  ];

  if (input.organization) {
    lines.push(`ORG:${escapeValue(input.organization)}`);
  }

  lines.push(`EMAIL;TYPE=INTERNET,PREF:${escapeValue(input.email)}`);

  if (input.city || input.country) {
    // ADR: почтовый ящик;доп.;улица;город;регион;индекс;страна
    lines.push(
      `ADR;TYPE=WORK:;;;${escapeValue(input.city ?? '')};;;${escapeValue(input.country ?? '')}`,
    );
  }

  for (const { url } of input.urls ?? []) {
    lines.push(`URL:${escapeValue(url)}`);
  }

  if (input.telegram) {
    const handle = input.telegram.replace(/^@/, '');
    lines.push(`IMPP;X-SERVICE-TYPE=Telegram:telegram:${escapeValue(handle)}`);
    lines.push(`X-SOCIALPROFILE;TYPE=telegram:${escapeValue(`https://t.me/${handle}`)}`);
  }

  if (input.note) {
    lines.push(`NOTE:${escapeValue(input.note)}`);
  }

  if (input.photo) {
    // Base64 не экранируется: в нём нет спецсимволов vCard.
    lines.push(`PHOTO;ENCODING=b;TYPE=${input.photo.type}:${input.photo.base64}`);
  }

  lines.push(`UID:${escapeValue(input.uid)}`);
  lines.push(`REV:${revision}`);
  lines.push('END:VCARD');

  return `${lines.map(foldLine).join(CRLF)}${CRLF}`;
}
