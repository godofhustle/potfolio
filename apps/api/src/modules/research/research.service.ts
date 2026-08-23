import { Injectable } from '@nestjs/common';
import { Locale } from '../../common/enums/graphql-enums';
import { parseHighlights } from '../../common/graphql/value-objects';
import { pickTranslation, translationsFor } from '../../common/util/localization';
import { PrismaService } from '../../prisma/prisma.service';
import { Research } from './research.model';

@Injectable()
export class ResearchService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(locale: Locale): Promise<Research[]> {
    const records = await this.prisma.research.findMany({
      orderBy: { order: 'asc' },
      include: { translations: translationsFor(locale) },
    });

    return records.map((record) => {
      const t = pickTranslation(record.translations, locale, `research:${record.slug}`);

      return {
        id: record.id,
        slug: record.slug,
        year: record.year,
        lead: record.lead,
        artifact: record.artifact,
        url: record.url,
        order: record.order,
        title: t.title,
        subtitle: t.subtitle,
        role: t.role,
        abstract: t.abstract,
        contribution: t.contribution,
        outcome: t.outcome,
        highlights: parseHighlights(t.highlights, `research:${record.slug}`),
      };
    });
  }
}
