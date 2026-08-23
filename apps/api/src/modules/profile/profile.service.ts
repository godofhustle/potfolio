import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../../config/app-config';
import { Locale } from '../../common/enums/graphql-enums';
import { fullYearsSince } from '../../common/util/dates';
import { pickTranslation, translationsFor } from '../../common/util/localization';
import { PrismaService } from '../../prisma/prisma.service';
import { Profile } from './profile.model';

/** Единственный профиль инсталляции. Slug оставляет дверь для второго. */
export const PRIMARY_PROFILE_SLUG = 'main';

@Injectable()
export class ProfileService {
  private readonly publicApiUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<AppConfig, true>,
  ) {
    this.publicApiUrl = config.get('http', { infer: true }).publicApiUrl;
  }

  /**
   * Весь профиль одним запросом: переводы, контакты и цифры приезжают
   * вместе с корнем, поэтому field-резолверы не ходят в базу повторно.
   */
  async getProfile(locale: Locale): Promise<Profile> {
    const record = await this.prisma.profile.findUnique({
      where: { slug: PRIMARY_PROFILE_SLUG },
      include: {
        translations: translationsFor(locale),
        socials: { orderBy: { order: 'asc' } },
        stats: {
          orderBy: { order: 'asc' },
          include: { translations: translationsFor(locale) },
        },
      },
    });

    if (!record) {
      throw new NotFoundException(
        `Профиль «${PRIMARY_PROFILE_SLUG}» не найден. Запустите заполнение базы: pnpm db:seed`,
      );
    }

    const t = pickTranslation(record.translations, locale, `profile:${record.slug}`);
    const localeSegment = locale.toLowerCase();

    return {
      id: record.id,
      slug: record.slug,
      fullName: t.fullName,
      wordmark: t.wordmark,
      headline: t.headline,
      tagline: t.tagline,
      summary: t.summary,
      location: t.location,
      seniority: t.seniority,
      birthDate: record.birthDate,
      age: fullYearsSince(record.birthDate),
      email: record.email,
      telegram: record.telegram,
      githubUrl: record.githubUrl,
      websiteUrl: record.websiteUrl,
      availability: record.availability,
      availabilityNote: t.availabilityNote,
      photoUrl: `${this.publicApiUrl}/card/portrait.jpg`,
      resumeUrl: `${this.publicApiUrl}/card/${localeSegment}/resume.pdf`,
      vcardUrl: `${this.publicApiUrl}/card/${localeSegment}/vcard.vcf`,
      socials: record.socials.map((social) => ({
        id: social.id,
        kind: social.kind,
        label: social.label,
        handle: social.handle,
        url: social.url,
        order: social.order,
      })),
      stats: record.stats.map((stat) => ({
        id: stat.id,
        key: stat.key,
        value: stat.value,
        label: pickTranslation(stat.translations, locale, `stat:${stat.key}`).label,
        order: stat.order,
      })),
    };
  }

  /** Сырая запись — нужна генератору vCard, которому важны файлы, а не URL. */
  async getRawProfile(locale: Locale) {
    const record = await this.prisma.profile.findUnique({
      where: { slug: PRIMARY_PROFILE_SLUG },
      include: {
        translations: translationsFor(locale),
        socials: { orderBy: { order: 'asc' } },
      },
    });

    if (!record) {
      throw new NotFoundException(`Профиль «${PRIMARY_PROFILE_SLUG}» не найден.`);
    }

    return {
      ...record,
      translation: pickTranslation(record.translations, locale, `profile:${record.slug}`),
    };
  }
}
