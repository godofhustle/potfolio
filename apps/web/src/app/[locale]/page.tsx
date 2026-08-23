import { notFound } from 'next/navigation';
import { Footer } from '@/components/layout/Footer';
import { Header, type NavSection } from '@/components/layout/Header';
import { About } from '@/components/sections/About';
import { CardSection } from '@/components/sections/CardSection';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { Research } from '@/components/sections/Research';
import { Stack } from '@/components/sections/Stack';
import { Work } from '@/components/sections/Work';
import { getCv, getQrSvg, getSaveCount } from '@/lib/data';
import { getDictionary, isLocale } from '@/lib/i18n/dictionary';
import { JsonLd } from '@/components/seo/JsonLd';

export const revalidate = 300;

export default async function CvPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  // Три независимых источника — забираем параллельно: последовательный await
  // сложил бы задержки, хотя ни один запрос не зависит от другого.
  const [cv, qrSvg, saveCount] = await Promise.all([
    getCv(locale),
    getQrSvg(locale),
    getSaveCount(),
  ]);

  const { profile } = cv;
  const monogram = profile.wordmark.charAt(0);

  // Первый экран участвует в отслеживании, но не в меню: до первой прокрутки
  // шапка должна взять его тон, иначе светлый текст ляжет на светлый фон.
  const sections: NavSection[] = [
    { id: 'top', label: '', tone: 'light' },
    { id: 'about', label: dict.nav.about, tone: 'dark' },
    { id: 'work', label: dict.nav.work, tone: 'light' },
    { id: 'research', label: dict.nav.research, tone: 'dark' },
    { id: 'stack', label: dict.nav.stack, tone: 'light' },
    { id: 'card', label: dict.nav.card, tone: 'base' },
    { id: 'contact', label: dict.nav.contact, tone: 'dark' },
  ];

  return (
    <>
      <Header
        locale={locale}
        dict={dict}
        monogram={monogram}
        name={profile.fullName}
        sections={sections}
      />

      <main id="main">
        <Hero profile={profile} dict={dict} locale={locale} />
        <About profile={profile} dict={dict} />
        <Work projects={cv.projects} dict={dict} />
        <Research items={cv.research} dict={dict} />
        <Stack
          categories={cv.skills}
          education={cv.education}
          languages={cv.languages}
          dict={dict}
        />
        <CardSection
          profile={profile}
          dict={dict}
          locale={locale}
          qrSvg={qrSvg}
          shareUrl={`${siteUrl}/${locale}/card`}
          saveCount={saveCount}
        />
        <Contact profile={profile} dict={dict} locale={locale} />
      </main>

      <Footer
        dict={dict}
        locale={locale}
        name={profile.fullName}
        monogram={monogram}
        githubUrl={profile.githubUrl}
        generatedAt={cv.generatedAt as string}
      />

      <JsonLd cv={cv} locale={locale} siteUrl={siteUrl} />
    </>
  );
}
