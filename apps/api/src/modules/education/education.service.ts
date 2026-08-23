import { Injectable } from '@nestjs/common';
import { Locale } from '../../common/enums/graphql-enums';
import { pickTranslation, translationsFor } from '../../common/util/localization';
import { PrismaService } from '../../prisma/prisma.service';
import { Education, LanguageSkill } from './education.model';

@Injectable()
export class EducationService {
  constructor(private readonly prisma: PrismaService) {}

  async findEducation(locale: Locale): Promise<Education[]> {
    const records = await this.prisma.education.findMany({
      orderBy: { order: 'asc' },
      include: { translations: translationsFor(locale) },
    });

    return records.map((record) => {
      const t = pickTranslation(record.translations, locale, `education:${record.key}`);

      return {
        id: record.id,
        key: record.key,
        fromYear: record.fromYear,
        toYear: record.toYear,
        url: record.url,
        order: record.order,
        org: t.org,
        faculty: t.faculty,
        degree: t.degree,
        note: t.note,
      };
    });
  }

  async findLanguages(locale: Locale): Promise<LanguageSkill[]> {
    const records = await this.prisma.languageSkill.findMany({
      orderBy: { order: 'asc' },
      include: { translations: translationsFor(locale) },
    });

    return records.map((record) => {
      const t = pickTranslation(record.translations, locale, `language:${record.code}`);

      return {
        id: record.id,
        code: record.code,
        level: record.level,
        order: record.order,
        name: t.name,
        note: t.note,
      };
    });
  }
}
