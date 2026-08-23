/**
 * Единственный источник контента визитки.
 *
 * Каждая переводимая строка объявлена как `{ ru, en }`, поэтому забыть перевод
 * физически нельзя: отсутствующее поле — ошибка компиляции, а не пустая
 * карточка на живом сайте. Всё, что не переводится (названия технологий,
 * ссылки, имена собственные), лежит обычной строкой.
 */

/** Локализованная строка. Оба языка обязательны. */
export interface L {
  ru: string;
  en: string;
}

export interface MetricSeed {
  value: L;
  label: L;
}

export interface HighlightSeed {
  title: L;
  body: L;
}

export const content = {
  profile: {
    slug: 'main',
    birthDate: '2008-08-01',
    email: 'zvasdj.7666@gmail.com',
    telegram: 'godofhustlee',
    githubUrl: 'https://github.com/godofhustle',
    websiteUrl: null,
    photoFile: 'portrait.jpg',
    photoFileVcard: 'portrait-vcard.jpg',
    resumeFileRu: 'aleksandr-lukin-cv-ru.pdf',
    resumeFileEn: null,
    availability: 'OPEN',

    fullName: { ru: 'Александр Лукин', en: 'Aleksandr Lukin' },
    wordmark: { ru: 'ЛУКИН', en: 'LUKIN' },
    headline: { ru: 'Full-Stack разработчик', en: 'Full-Stack Developer' },
    tagline: {
      ru: 'TypeScript, Next.js, Node.js, Go — от интерфейса до базы данных',
      en: 'TypeScript, Next.js, Node.js, Go — from interface to database',
    },
    summary: {
      ru:
        'Full-stack разработчик, студент КубГТУ. Делаю веб-приложения на TypeScript-стеке: ' +
        'React и Next.js на фронте, Node.js на бэке, сервисы на Go. Разработчик Miami Graphics — ' +
        'лаунчера модов для GTA V, которым пользуются около 10 000 человек; ещё четыре ' +
        'собственных проекта на том же стеке. Второй исследователь в R&D-проекте DSR — ' +
        'гибридной архитектуре языковой модели. Коммерческого опыта пока нет: весь опыт — ' +
        'в собственных продуктах, которыми пользуются живые люди.',
      en:
        'Full-stack developer and a student at Kuban State Technological University. I build web ' +
        'applications on the TypeScript stack: React and Next.js on the front end, Node.js on the ' +
        'back end, services in Go. Developer of Miami Graphics — a GTA V mod launcher used by ' +
        'around 10,000 people — plus four more products of my own on the same stack. Second ' +
        'researcher on DSR, an R&D project into a hybrid language-model architecture. No ' +
        'commercial experience yet: everything I know comes from products with real users.',
    },
    location: { ru: 'Краснодар · удалённо', en: 'Krasnodar · remote' },
    city: { ru: 'Краснодар', en: 'Krasnodar' },
    country: { ru: 'Россия', en: 'Russia' },
    seniority: {
      ru: 'Рассчитываю на позицию уровня middle',
      en: 'Targeting a middle-level position',
    },
    availabilityNote: {
      ru: 'Открыт к предложениям · готов приступить сразу',
      en: 'Open to offers · available immediately',
    },
  },

  stats: [
    {
      key: 'users',
      value: { ru: '~10 000', en: '~10,000' },
      label: { ru: 'пользователей Miami Graphics', en: 'Miami Graphics users' },
    },
    {
      key: 'products',
      value: { ru: '5', en: '5' },
      label: { ru: 'собственных продуктов', en: 'products of my own' },
    },
    {
      key: 'research',
      value: { ru: '1', en: '1' },
      label: { ru: 'исследование архитектуры LLM', en: 'LLM architecture study' },
    },
  ],

  socials: [
    {
      kind: 'GITHUB',
      label: 'GitHub',
      handle: 'godofhustle',
      url: 'https://github.com/godofhustle',
      inVcard: true,
    },
    {
      kind: 'TELEGRAM',
      label: 'Telegram',
      handle: '@godofhustlee',
      url: 'https://t.me/godofhustlee',
      inVcard: true,
    },
    {
      kind: 'EMAIL',
      label: 'Email',
      handle: 'zvasdj.7666@gmail.com',
      url: 'mailto:zvasdj.7666@gmail.com',
      inVcard: false,
    },
    // Miami Graphics здесь сознательно нет: это продукт, а не способ связаться
    // с автором. Ссылка на него живёт в разделе работ, где у неё есть контекст.
  ],

  skillCategories: [
    {
      key: 'languages',
      label: { ru: 'Языки', en: 'Languages' },
      skills: [
        { name: 'TypeScript', level: 'CORE' },
        { name: 'JavaScript', level: 'CORE' },
        { name: 'Go', level: 'STRONG' },
      ],
    },
    {
      key: 'frontend',
      label: { ru: 'Фронтенд', en: 'Frontend' },
      skills: [
        { name: 'React', level: 'CORE' },
        { name: 'Next.js · App Router', level: 'CORE' },
        { name: 'HTML5', level: 'CORE' },
        { name: 'CSS', level: 'STRONG' },
      ],
    },
    {
      key: 'backend',
      label: { ru: 'Бэкенд', en: 'Backend' },
      skills: [
        { name: 'Node.js', level: 'CORE' },
        { name: 'REST API', level: 'STRONG' },
        { name: 'Go', level: 'STRONG' },
        { name: 'NestJS', level: 'WORKING' },
        { name: 'GraphQL', level: 'WORKING' },
      ],
    },
    {
      key: 'data',
      label: { ru: 'Данные', en: 'Data' },
      skills: [
        { name: 'PostgreSQL', level: 'WORKING' },
        { name: 'Prisma', level: 'WORKING' },
      ],
    },
    {
      key: 'tools',
      label: { ru: 'Инструменты', en: 'Tooling' },
      skills: [
        { name: 'Git', level: 'CORE' },
        { name: 'Docker', level: 'WORKING' },
      ],
    },
  ],

  projects: [
    {
      slug: 'miami-graphics',
      kind: 'PRODUCT',
      year: 2024,
      url: 'https://miami-graphics.com',
      repoUrl: null,
      stack: ['TypeScript', 'React', 'Next.js', 'Node.js'],
      featured: true,
      title: { ru: 'Miami Graphics', en: 'Miami Graphics' },
      role: { ru: 'Разработчик', en: 'Developer' },
      summary: {
        ru: 'Десктопный лаунчер графических модов для GTA V: установка в один клик вместо ручной правки файлов игры.',
        en: 'A desktop launcher for GTA V graphics mods: one-click install instead of editing game files by hand.',
      },
      body: {
        ru:
          'До лаунчера установка графического мода на RP-сервере означала ручную правку файлов игры — ' +
          'по инструкции из видео, с риском сломать установку. Miami Graphics превращает это в один клик: ' +
          'каталог сборок (Redux, ганпаки, прицелы, броня), проверка совместимости, откат. ' +
          'Десктопное приложение и сайт, локализация на пять языков.',
        en:
          'Before the launcher, installing a graphics mod on an RP server meant editing game files by hand, ' +
          'following a video guide and risking a broken install. Miami Graphics turns that into one click: ' +
          'a catalogue of builds (Redux, gun packs, crosshairs, armour), compatibility checks and rollback. ' +
          'A desktop app plus a website, localised into five languages.',
      },
      highlights: [
        {
          ru: 'Установка мода в один клик вместо ручной правки файлов игры',
          en: 'One-click mod install instead of hand-editing game files',
        },
        {
          ru: 'Каталог сборок для RP-серверов: Redux, ганпаки, прицелы, броня',
          en: 'A build catalogue for RP servers: Redux, gun packs, crosshairs, armour',
        },
        {
          ru: 'Десктопное приложение и сайт под одной учётной записью',
          en: 'Desktop app and website behind a single account',
        },
        {
          ru: 'Локализация на пять языков: русский, английский, польский, немецкий, украинский',
          en: 'Localised into five languages: Russian, English, Polish, German, Ukrainian',
        },
      ],
      metrics: [
        {
          value: { ru: '~10 000', en: '~10,000' },
          label: { ru: 'пользователей', en: 'users' },
        },
        {
          value: { ru: '5', en: '5' },
          label: { ru: 'языков интерфейса', en: 'interface languages' },
        },
        {
          value: { ru: '1 клик', en: '1 click' },
          label: { ru: 'вместо ручной установки', en: 'instead of a manual install' },
        },
      ],
    },
    {
      slug: 'hustle',
      kind: 'SIDE',
      year: 2025,
      url: null,
      repoUrl: null,
      stack: ['Next.js', 'TypeScript', 'Go'],
      featured: true,
      title: { ru: 'Hustle', en: 'Hustle' },
      role: { ru: 'Автор', en: 'Author' },
      summary: {
        ru: 'Мессенджер: фронтенд на Next.js и TypeScript, бэкенд на Go.',
        en: 'A messenger: Next.js and TypeScript on the front end, Go on the back end.',
      },
      body: {
        ru: 'Собственный мессенджер. Интерфейс на Next.js и TypeScript, серверная часть — сервис на Go.',
        en: 'A messenger of my own. Next.js and TypeScript for the interface, a Go service behind it.',
      },
      highlights: [
        { ru: 'Фронтенд на Next.js и TypeScript', en: 'Front end on Next.js and TypeScript' },
        { ru: 'Бэкенд — сервис на Go', en: 'Back end — a service written in Go' },
      ],
      metrics: [],
    },
    {
      slug: 'brainspark',
      kind: 'SIDE',
      year: 2025,
      url: null,
      repoUrl: null,
      stack: ['Next.js', 'TypeScript'],
      featured: true,
      title: { ru: 'Brainspark', en: 'Brainspark' },
      role: { ru: 'Автор', en: 'Author' },
      summary: {
        ru: 'Роутер запросов к языковым моделям — аналог OpenRouter.',
        en: 'A request router for language models — an OpenRouter analogue.',
      },
      body: {
        ru: 'Единая точка входа к нескольким языковым моделям: запрос уходит в подходящего провайдера. Next.js, TypeScript.',
        en: 'A single entry point to several language models: each request goes to a suitable provider. Next.js, TypeScript.',
      },
      highlights: [
        {
          ru: 'Единый интерфейс поверх нескольких провайдеров моделей',
          en: 'One interface on top of several model providers',
        },
      ],
      metrics: [],
    },
    {
      slug: 'digital-card',
      kind: 'OSS',
      year: 2026,
      url: null,
      repoUrl: 'https://github.com/godofhustle',
      stack: ['TypeScript', 'NestJS', 'GraphQL', 'Prisma', 'PostgreSQL', 'Next.js', 'Docker'],
      featured: true,
      title: { ru: 'Эта визитка', en: 'This card' },
      role: { ru: 'Автор', en: 'Author' },
      summary: {
        ru: 'Сайт, который вы читаете: NestJS + GraphQL + Prisma в Docker, фронтенд на Next.js.',
        en: 'The site you are reading: NestJS + GraphQL + Prisma in Docker, Next.js on the front.',
      },
      body: {
        ru:
          'Весь контент этой страницы лежит в PostgreSQL и приезжает одним GraphQL-запросом из ' +
          'NestJS-приложения. Двуязычность решена таблицами переводов, .vcf и QR-код генерируются ' +
          'на сервере, форма связи защищена honeypot-полем и лимитером. Поднимается одной командой ' +
          'docker compose up.',
        en:
          'Every word on this page lives in PostgreSQL and arrives in a single GraphQL request from ' +
          'a NestJS application. Bilingual content is handled by translation tables, the .vcf file ' +
          'and the QR code are generated server-side, and the contact form is guarded by a honeypot ' +
          'and a rate limiter. One `docker compose up` brings the whole thing up.',
      },
      highlights: [
        {
          ru: 'Code-first GraphQL: схема выводится из TypeScript, разъехаться не может',
          en: 'Code-first GraphQL: the schema is derived from TypeScript and cannot drift',
        },
        {
          ru: 'Двуязычие через таблицы переводов, а не через поля-близнецы',
          en: 'Bilingual content via translation tables, not twin columns',
        },
        {
          ru: 'vCard 3.0 и QR-код генерируются на сервере из тех же данных',
          en: 'vCard 3.0 and the QR code are generated server-side from the same data',
        },
        {
          ru: 'Docker Compose: база, API и фронтенд одной командой',
          en: 'Docker Compose: database, API and front end in one command',
        },
      ],
      metrics: [
        {
          value: { ru: '1', en: '1' },
          label: { ru: 'запрос на страницу', en: 'request per page' },
        },
        {
          value: { ru: '17', en: '17' },
          label: { ru: 'моделей в схеме данных', en: 'models in the data schema' },
        },
      ],
    },
    {
      slug: 'soundjet',
      kind: 'SIDE',
      year: 2025,
      url: null,
      repoUrl: null,
      stack: ['Next.js', 'TypeScript'],
      featured: false,
      title: { ru: 'Soundjet', en: 'Soundjet' },
      role: { ru: 'Автор', en: 'Author' },
      summary: { ru: 'Музыкальный сервис.', en: 'A music service.' },
      body: {
        ru: 'Музыкальный сервис на Next.js и TypeScript.',
        en: 'A music service built with Next.js and TypeScript.',
      },
      highlights: [],
      metrics: [],
    },
    {
      slug: 'monroe',
      kind: 'SIDE',
      year: 2025,
      url: null,
      repoUrl: null,
      stack: ['Next.js', 'TypeScript'],
      featured: false,
      title: { ru: 'Monroe', en: 'Monroe' },
      role: { ru: 'Автор', en: 'Author' },
      summary: { ru: 'Музыкальный сервис.', en: 'A music service.' },
      body: {
        ru: 'Музыкальный сервис на Next.js и TypeScript.',
        en: 'A music service built with Next.js and TypeScript.',
      },
      highlights: [],
      metrics: [],
    },
  ],

  research: [
    {
      slug: 'dsr',
      year: 2026,
      lead: 'Егор Цыб',
      artifact: 'DSR Etude 1 · 35B A4B',
      url: null,
      title: { ru: 'DSR', en: 'DSR' },
      subtitle: {
        ru: 'Гибридная архитектура языковой модели',
        en: 'A hybrid language-model architecture',
      },
      role: { ru: 'Второй исследователь', en: 'Second researcher' },
      abstract: {
        ru:
          'Гибрид линейных GDN-слоёв и attention в соотношении 75/25. В стандартной гибридной схеме ' +
          'модель опирается на attention, и работа с контекстом упирается в его окно. Ставка DSR — ' +
          'намеренно зажать attention, чтобы контекст обрабатывался GDN-слоями, где состояние ' +
          'обновляется по векторам и не зависит от длины входа.',
        en:
          'A hybrid of linear GDN layers and attention in a 75/25 ratio. In the standard hybrid ' +
          'setup the model leans on attention, so working with context runs into the attention ' +
          'window. The DSR bet is to deliberately constrain attention so that context is handled by ' +
          'GDN layers, where state is updated vector-wise and does not depend on input length.',
      },
      contribution: {
        ru:
          'Закрыл детерминированный поиск и стабилизировал его работу по дневным сессиям: модель ' +
          'различает, в какой день получила факт — «имя X узнала три дня назад».',
        en:
          'Closed out deterministic retrieval and stabilised it across day-scoped sessions: the model ' +
          'can tell which day a fact arrived on — “I learned name X three days ago”.',
      },
      outcome: {
        ru: 'Технический отчёт v1.3 (январь 2026), версии на русском и английском.',
        en: 'Technical report v1.3 (January 2026), Russian and English editions.',
      },
      highlights: [
        {
          title: { ru: 'DSR Memory', en: 'DSR Memory' },
          body: {
            ru:
              'При нехватке информации модель первыми генеративными токенами сама формирует запрос ' +
              'в память; полученные факты дописываются в контекст, GDN обновляет векторы состояния.',
            en:
              'When information is missing, the model uses its first generated tokens to build a ' +
              'query into memory; the retrieved facts are appended to the context and GDN updates ' +
              'its state vectors.',
          },
        },
        {
          title: {
            ru: 'Ранний прототип, 294M параметров',
            en: 'Early prototype, 294M parameters',
          },
          body: {
            ru:
              '135M замороженных и 56,6M динамических; память на Sparse Distributed Memory ' +
              'с доступом за O(1) вместо O(N²) у attention.',
            en:
              '135M frozen and 56.6M dynamic; memory built on Sparse Distributed Memory with O(1) ' +
              'access instead of attention’s O(N²).',
          },
        },
        {
          title: { ru: 'Needle-in-haystack', en: 'Needle-in-a-haystack' },
          body: {
            ru:
              '100 % recall при поиске целевого чанка среди 7 812 шумовых, выборка меньше 0,1 с; ' +
              '21,6M токенов контекста в 200 МБ RAM.',
            en:
              '100% recall locating the target chunk among 7,812 distractors, retrieval under 0.1 s; ' +
              '21.6M context tokens in 200 MB of RAM.',
          },
        },
      ],
    },
  ],

  education: [
    {
      key: 'kubgtu',
      fromYear: null,
      toYear: null,
      url: 'https://kubstu.ru',
      org: {
        ru: 'Кубанский государственный технологический университет',
        en: 'Kuban State Technological University',
      },
      faculty: { ru: 'ФИТК', en: 'Faculty of Information Technologies' },
      degree: { ru: 'Студент', en: 'Student' },
      note: null,
    },
  ],

  languages: [
    {
      code: 'ru',
      level: 'native',
      name: { ru: 'Русский', en: 'Russian' },
      note: { ru: 'Родной', en: 'Native' },
    },
    {
      code: 'en',
      level: 'B1',
      name: { ru: 'Английский', en: 'English' },
      note: {
        ru: 'Читаю техническую документацию',
        en: 'Read technical documentation',
      },
    },
  ],
} as const;

export type Content = typeof content;
