import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { RevealObserver } from '@/components/ui/RevealObserver';
import { ThemeScript } from '@/components/ui/ThemeScript';
import { getDictionary, isLocale, LOCALES, type Locale } from '@/lib/i18n/dictionary';
import '../globals.css';

/**
 * Playfair Display — витринная антиква с кириллицей: у большинства дидонов
 * (Canela, GT Super, Tiempos Headline) кириллицы нет, а половина сайта на
 * русском. Inter закрывает служебный текст на обоих алфавитах.
 *
 * Оба грузятся через next/font: файлы уезжают на наш же домен, поэтому нет
 * ни запроса к Google, ни скачка вёрстки при подмене шрифта.
 */
const playfair = Playfair_Display({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-inter',
  display: 'swap',
});

/**
 * Страницы НЕ пререндерятся на сборке — и это осознанно.
 *
 * Контент приезжает из API, а на этапе `docker compose build` API ещё не
 * существует: контейнер поднимется позже. Пререндер в такой схеме означал бы
 * либо падающую сборку, либо пустую страницу в образе. Поэтому используется
 * ISR по запросу: первый посетитель отрисовывает страницу, следующие получают
 * её из кэша (см. `revalidate` в page.tsx).
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#c4c3b6' },
    { media: '(prefers-color-scheme: dark)', color: '#111110' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const dict = getDictionary(locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: dict.meta.title,
      template: `%s — ${dict.meta.title.split(' — ')[0]}`,
    },
    description: dict.meta.description,
    applicationName: dict.meta.title,
    authors: [{ name: dict.meta.title.split(' — ')[0], url: 'https://github.com/godofhustle' }],
    creator: dict.meta.title.split(' — ')[0],
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(LOCALES.map((item) => [item, `/${item}`])),
    },
    openGraph: {
      type: 'profile',
      locale: locale === 'ru' ? 'ru_RU' : 'en_US',
      alternateLocale: locale === 'ru' ? 'en_US' : 'ru_RU',
      url: `/${locale}`,
      title: dict.meta.title,
      description: dict.meta.description,
      siteName: dict.meta.title,
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.title,
      description: dict.meta.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);

  return (
    <html
      lang={dict.htmlLang}
      suppressHydrationWarning
      className={`${playfair.variable} ${inter.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <a href="#main" className="skip-link print-hidden">
          {dict.nav.skipToContent}
        </a>
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
