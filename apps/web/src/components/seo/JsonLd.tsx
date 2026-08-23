import type { Cv } from '@/lib/data';
import type { Locale } from '@/lib/i18n/dictionary';

/**
 * Разметка schema.org Person.
 *
 * Поисковик и агрегаторы вакансий читают не вёрстку, а структурированные
 * данные: без них «Full-Stack разработчик, Краснодар» остаётся просто текстом.
 * Всё, что здесь есть, уже показано на странице — скрытых утверждений нет.
 */
export function JsonLd({ cv, locale, siteUrl }: { cv: Cv; locale: Locale; siteUrl: string }) {
  const { profile } = cv;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/${locale}#person`,
    name: profile.fullName,
    jobTitle: profile.headline,
    description: profile.summary,
    url: `${siteUrl}/${locale}`,
    image: `${siteUrl}/portrait.jpg`,
    email: `mailto:${profile.email}`,
    sameAs: profile.socials.map((social) => social.url),
    knowsAbout: cv.skills.flatMap((category) => category.skills.map((skill) => skill.name)),
    knowsLanguage: cv.languages.map((language) => ({
      '@type': 'Language',
      name: language.name,
      alternateName: language.code,
    })),
    alumniOf: cv.education.map((item) => ({
      '@type': 'EducationalOrganization',
      name: item.org,
      ...(item.url ? { url: item.url } : {}),
    })),
    seeks: {
      '@type': 'Demand',
      name: profile.seniority,
    },
    subjectOf: cv.projects.map((project) => ({
      '@type': 'CreativeWork',
      name: project.title,
      abstract: project.summary,
      ...(project.url ? { url: project.url } : {}),
    })),
  };

  return (
    <script
      type="application/ld+json"
      // Данные собраны нами из ответа API и сериализованы JSON.stringify —
      // произвольной разметки сюда попасть не может.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
