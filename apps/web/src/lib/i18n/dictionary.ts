import type { Locale as ApiLocale, SkillLevel } from '../gql/generated/graphql';

/** Локаль в URL — строчными, как принято в путях. */
export const LOCALES = ['ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'ru';

export const isLocale = (value: string): value is Locale =>
  (LOCALES as readonly string[]).includes(value);

/** Наружу в API уходит enum верхним регистром. */
export const toApiLocale = (locale: Locale): ApiLocale => locale.toUpperCase() as ApiLocale;

/**
 * Тексты интерфейса.
 *
 * Здесь только «хром» — подписи кнопок, названия залов, тексты состояний.
 * Содержимое резюме живёт в PostgreSQL и приходит через GraphQL: держать его
 * тут значило бы завести второй источник правды.
 *
 * Тип выведен из русского словаря, поэтому пропущенный английский ключ —
 * ошибка компиляции.
 */
const ru = {
  htmlLang: 'ru',
  localeName: 'Русский',
  switchTo: 'English',
  switchToShort: 'EN',

  nav: {
    about: 'О себе',
    stack: 'Стек',
    work: 'Работы',
    research: 'Исследование',
    card: 'Визитка',
    contact: 'Связаться',
    skipToContent: 'Перейти к содержимому',
    menu: 'Разделы',
  },

  hero: {
    saveContact: 'Сохранить контакт',
    resume: 'Резюме PDF',
    scrollHint: 'Листайте',
    availability: {
      OPEN: 'Открыт к предложениям',
      CONSIDERING: 'Рассматриваю точечно',
      CLOSED: 'Сейчас не ищу',
    },
  },

  about: {
    room: 'О себе',
    label: 'Экспликация',
    fields: {
      name: 'Имя',
      role: 'Специализация',
      location: 'География',
      age: 'Возраст',
      level: 'Уровень',
      status: 'Статус',
    },
    yearsSuffix: 'лет',
  },

  skills: {
    room: 'Стек',
    label: 'Инструменты',
    lead: 'Чем именно я работаю каждый день — и насколько уверенно.',
    levels: {
      CORE: 'ежедневно',
      STRONG: 'уверенно',
      WORKING: 'рабочий уровень',
      FAMILIAR: 'знаком',
    } satisfies Record<SkillLevel, string>,
    legend: 'Шкала: ежедневно · уверенно · рабочий уровень · знаком',
  },

  work: {
    room: 'Работы',
    label: 'Экспозиция',
    lead: 'Продукты, у которых есть живые пользователи, и собственные проекты.',
    kinds: {
      PRODUCT: 'Продукт',
      SIDE: 'Собственный проект',
      RESEARCH: 'Исследование',
      OSS: 'Open source',
    },
    meta: {
      stack: 'Стек',
      year: 'Год',
      role: 'Роль',
      kind: 'Тип',
    },
    open: 'Открыть',
    source: 'Исходники',
    more: 'Ещё проекты',
  },

  research: {
    room: 'Исследование',
    label: 'Отдельный зал',
    lead: 'Ведущий исследователь',
    artifact: 'Артефакт',
    contribution: 'Мой вклад',
    outcome: 'Результат',
  },

  card: {
    room: 'Визитка',
    label: 'На вынос',
    lead: 'Наведите камеру на код или нажмите кнопку — контакт сразу окажется в телефоне.',
    save: 'Сохранить в контакты',
    saveHint: 'Файл .vcf · откроется в «Контактах»',
    share: 'Поделиться',
    shared: 'Ссылка скопирована',
    copy: 'Скопировать',
    copied: 'Скопировано',
    qrAlt: 'QR-код со ссылкой на эту визитку',
    qrCaption: 'Наведите камеру',
    savedTimes: 'Контакт сохранили',
    times: 'раз',
    openCard: 'Открыть визитку',
  },

  education: {
    room: 'Образование',
    // Не просто «Языки»: так называется и категория навыков выше, а два
    // одинаковых заголовка на странице сбивают навигацию по скринридеру.
    languages: 'Владение языками',
    present: 'по настоящее время',
  },

  contact: {
    room: 'Связаться',
    label: 'Обратная связь',
    lead: 'Напишите, что за задача и какие сроки. Отвечу в течение суток.',
    directHint: 'Или напрямую:',
    name: 'Как вас зовут',
    email: 'Почта для ответа',
    company: 'Компания',
    companyOptional: 'необязательно',
    message: 'Сообщение',
    messagePlaceholder: 'Коротко: задача, стек, сроки.',
    send: 'Отправить',
    sending: 'Отправляю…',
    sentTitle: 'Сообщение отправлено',
    another: 'Написать ещё',
    honeypot: 'Не заполняйте это поле',
    errors: {
      generic: 'Не удалось отправить. Попробуйте ещё раз или напишите в Telegram.',
      rateLimited:
        'Слишком много попыток за короткое время. Подождите немного или напишите в Telegram.',
      network: 'Сервер не ответил. Проверьте соединение и попробуйте снова.',
    },
  },

  footer: {
    colophon: 'Колофон',
    builtWith: 'Сайт собран на',
    builtNote:
      'Контент лежит в PostgreSQL и приходит одним GraphQL-запросом. Поднимается одной командой docker compose up.',
    source: 'Исходники',
    rights: 'Все права защищены',
    print: 'Версия для печати',
    updated: 'Данные на',
  },

  theme: {
    toggle: 'Сменить тему',
    day: 'Дневной свет',
    night: 'Ночной зал',
  },

  meta: {
    title: 'Александр Лукин — Full-Stack разработчик',
    description:
      'Цифровая визитка Александра Лукина: TypeScript, Next.js, Node.js, Go. Miami Graphics — около 10 000 пользователей. Исследование архитектуры языковых моделей.',
    cardTitle: 'Визитка — Александр Лукин',
    cardDescription: 'Сохраните контакт одним нажатием: .vcf, QR-код, все ссылки.',
  },
};

/**
 * Тип словаря выводится из русского объекта — намеренно без `as const`:
 * с ним каждое значение стало бы литеральным типом, и «Work» не подошёл бы
 * под тип «Работы». Структура при этом остаётся строгой — пропущенный или
 * лишний ключ в английском словаре ловится компилятором.
 */
type Dictionary = typeof ru;

const en: Dictionary = {
  htmlLang: 'en',
  localeName: 'English',
  switchTo: 'Русский',
  switchToShort: 'RU',

  nav: {
    about: 'About',
    stack: 'Stack',
    work: 'Work',
    research: 'Research',
    card: 'Card',
    contact: 'Contact',
    skipToContent: 'Skip to content',
    menu: 'Sections',
  },

  hero: {
    saveContact: 'Save contact',
    resume: 'Résumé PDF',
    scrollHint: 'Scroll',
    availability: {
      OPEN: 'Open to offers',
      CONSIDERING: 'Considering selectively',
      CLOSED: 'Not looking right now',
    },
  },

  about: {
    room: 'About',
    label: 'Wall text',
    fields: {
      name: 'Name',
      role: 'Focus',
      location: 'Based in',
      age: 'Age',
      level: 'Level',
      status: 'Status',
    },
    yearsSuffix: 'years old',
  },

  skills: {
    room: 'Stack',
    label: 'Instruments',
    lead: 'What I actually work with day to day — and how confidently.',
    levels: {
      CORE: 'daily',
      STRONG: 'confident',
      WORKING: 'working level',
      FAMILIAR: 'familiar',
    },
    legend: 'Scale: daily · confident · working level · familiar',
  },

  work: {
    room: 'Work',
    label: 'On view',
    lead: 'Products with real users, plus projects of my own.',
    kinds: {
      PRODUCT: 'Product',
      SIDE: 'Own project',
      RESEARCH: 'Research',
      OSS: 'Open source',
    },
    meta: {
      stack: 'Stack',
      year: 'Year',
      role: 'Role',
      kind: 'Type',
    },
    open: 'Open',
    source: 'Source',
    more: 'More projects',
  },

  research: {
    room: 'Research',
    label: 'Separate room',
    lead: 'Lead researcher',
    artifact: 'Artefact',
    contribution: 'My contribution',
    outcome: 'Outcome',
  },

  card: {
    room: 'Card',
    label: 'Take away',
    lead: 'Point your camera at the code or press the button — the contact lands in your phone.',
    save: 'Save to contacts',
    saveHint: '.vcf file · opens in Contacts',
    share: 'Share',
    shared: 'Link copied',
    copy: 'Copy',
    copied: 'Copied',
    qrAlt: 'QR code linking to this card',
    qrCaption: 'Point your camera',
    savedTimes: 'Contact saved',
    times: 'times',
    openCard: 'Open the card',
  },

  education: {
    room: 'Education',
    languages: 'Languages spoken',
    present: 'present',
  },

  contact: {
    room: 'Contact',
    label: 'Get in touch',
    lead: 'Tell me what the task is and what the timeline looks like. I reply within a day.',
    directHint: 'Or reach me directly:',
    name: 'Your name',
    email: 'Email for the reply',
    company: 'Company',
    companyOptional: 'optional',
    message: 'Message',
    messagePlaceholder: 'Briefly: the task, the stack, the timeline.',
    send: 'Send',
    sending: 'Sending…',
    sentTitle: 'Message sent',
    another: 'Write another',
    honeypot: 'Leave this field empty',
    errors: {
      generic: 'Could not send. Try again or message me on Telegram.',
      rateLimited: 'Too many attempts in a short time. Wait a moment or message me on Telegram.',
      network: 'The server did not respond. Check your connection and try again.',
    },
  },

  footer: {
    colophon: 'Colophon',
    builtWith: 'This site runs on',
    builtNote:
      'Content lives in PostgreSQL and arrives in a single GraphQL request. One `docker compose up` brings it all up.',
    source: 'Source',
    rights: 'All rights reserved',
    print: 'Print version',
    updated: 'Data as of',
  },

  theme: {
    toggle: 'Switch theme',
    day: 'Daylight',
    night: 'Night gallery',
  },

  meta: {
    title: 'Aleksandr Lukin — Full-Stack Developer',
    description:
      'Digital business card of Aleksandr Lukin: TypeScript, Next.js, Node.js, Go. Miami Graphics — about 10,000 users. Research into language-model architecture.',
    cardTitle: 'Card — Aleksandr Lukin',
    cardDescription: 'Save the contact in one tap: .vcf, QR code, every link.',
  },
};

const dictionaries: Record<Locale, Dictionary> = { ru, en };

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export type { Dictionary };
