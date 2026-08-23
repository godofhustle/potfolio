import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BusinessCard } from '@/components/ui/BusinessCard';
import { CardViewTracker } from '@/components/ui/CardViewTracker';
import { Monogram } from '@/components/ui/Monogram';
import { getCv, getQrSvg } from '@/lib/data';
import { getDictionary, isLocale, LOCALES } from '@/lib/i18n/dictionary';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const dict = getDictionary(locale);

  return {
    // Шаблон из корневого layout сам допишет имя — иначе получится
    // «Визитка — Александр Лукин — Александр Лукин».
    title: dict.card.room,
    description: dict.meta.cardDescription,
    alternates: {
      canonical: `/${locale}/card`,
      languages: Object.fromEntries(LOCALES.map((item) => [item, `/${item}/card`])),
    },
    openGraph: {
      title: dict.meta.cardTitle,
      description: dict.meta.cardDescription,
      url: `/${locale}/card`,
    },
  };
}

/**
 * Отдельная страница визитки — та, на которую ведёт QR-код.
 *
 * Всё лишнее убрано: человек только что навёл камеру, стоя перед собеседником,
 * и ему нужны две вещи — сохранить контакт и понять, кто это. Полное резюме
 * лежит на одну ссылку ниже.
 */
export default async function CardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const [cv, qrSvg] = await Promise.all([getCv(locale), getQrSvg(locale)]);
  const { profile } = cv;
  const monogram = profile.wordmark.charAt(0);

  return (
    <main
      id="main"
      className="room room--light flex min-h-[100svh] flex-col items-center justify-center py-[clamp(2.5rem,7vw,5rem)]"
    >
      <div className="w-full max-w-[54rem] px-[var(--spacing-gutter)]">
        <div className="hairline t-micro t-muted flex items-center justify-between gap-4 border-b pb-3">
          <Link href={`/${locale}`} className="ghost-link flex items-center gap-2.5">
            <Monogram letter={monogram} />
            <span>{locale === 'ru' ? 'Полное резюме' : 'Full CV'}</span>
          </Link>
          <Link href={`/${locale === 'ru' ? 'en' : 'ru'}/card`} className="ghost-link">
            {dict.switchToShort}
          </Link>
        </div>

        <h1 className="t-room mt-[clamp(1.5rem,4vw,2.5rem)] uppercase">{dict.card.room}</h1>
        <p className="t-lead t-muted mt-3 max-w-[42ch]">{dict.card.lead}</p>

        <BusinessCard
          profile={profile}
          dict={dict}
          locale={locale}
          qrSvg={qrSvg}
          shareUrl={`${siteUrl}/${locale}/card`}
          className="mt-[clamp(1.5rem,4vw,2.5rem)]"
        />

        <div className="print-hidden mt-8 flex flex-wrap items-center justify-between gap-4">
          <Link href={`/${locale}`} className="pill pill--ghost">
            {locale === 'ru' ? 'Открыть резюме целиком' : 'Open the full CV'}
          </Link>
          <a href={profile.resumeUrl} className="ghost-link t-label" target="_blank" rel="noopener">
            {dict.hero.resume}
          </a>
        </div>
      </div>

      <CardViewTracker locale={locale} />
    </main>
  );
}
