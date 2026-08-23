import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/dictionary';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const lastModified = new Date();

  const languages = Object.fromEntries(LOCALES.map((locale) => [locale, `${siteUrl}/${locale}`]));

  return LOCALES.flatMap((locale) => [
    {
      url: `${siteUrl}/${locale}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 1,
      alternates: { languages },
    },
    {
      url: `${siteUrl}/${locale}/card`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
  ]);
}
