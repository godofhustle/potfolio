import { Injectable } from '@nestjs/common';
import { Locale } from '../../common/enums/graphql-enums';
import { yearsSinceYear } from '../../common/util/dates';
import { pickTranslation, translationsFor } from '../../common/util/localization';
import { PrismaService } from '../../prisma/prisma.service';
import { SkillCategory } from './skills.model';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCategories(locale: Locale): Promise<SkillCategory[]> {
    const records = await this.prisma.skillCategory.findMany({
      orderBy: { order: 'asc' },
      include: {
        translations: translationsFor(locale),
        skills: { orderBy: [{ order: 'asc' }, { name: 'asc' }] },
      },
    });

    return records.map((category) => ({
      id: category.id,
      key: category.key,
      label: pickTranslation(category.translations, locale, `skillCategory:${category.key}`).label,
      order: category.order,
      skills: category.skills.map((skill) => ({
        id: skill.id,
        name: skill.name,
        level: skill.level,
        since: skill.since,
        years: skill.since === null ? null : yearsSinceYear(skill.since),
        order: skill.order,
      })),
    }));
  }
}
