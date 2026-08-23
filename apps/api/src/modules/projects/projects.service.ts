import { Injectable } from '@nestjs/common';
import { Locale } from '../../common/enums/graphql-enums';
import { parseMetrics } from '../../common/graphql/value-objects';
import { pickTranslation, translationsFor } from '../../common/util/localization';
import type { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { Project } from './projects.model';

/**
 * Форма выборки объявлена один раз — из неё выводится тип записи, который
 * принимает `toModel`. Если include в запросе разойдётся с этим типом,
 * компилятор скажет об этом раньше, чем резолвер вернёт undefined.
 */
type ProjectRecord = Prisma.ProjectGetPayload<{ include: { translations: true } }>;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(locale: Locale, featuredOnly = false): Promise<Project[]> {
    const records = await this.prisma.project.findMany({
      where: featuredOnly ? { featured: true } : undefined,
      orderBy: [{ featured: 'desc' }, { order: 'asc' }],
      include: { translations: translationsFor(locale) },
    });

    return records.map((record) => this.toModel(record, locale));
  }

  async findBySlug(slug: string, locale: Locale): Promise<Project | null> {
    const record = await this.prisma.project.findUnique({
      where: { slug },
      include: { translations: translationsFor(locale) },
    });

    return record ? this.toModel(record, locale) : null;
  }

  private toModel(record: ProjectRecord, locale: Locale): Project {
    const t = pickTranslation(record.translations, locale, `project:${record.slug}`);

    return {
      id: record.id,
      slug: record.slug,
      kind: record.kind,
      year: record.year,
      url: record.url,
      repoUrl: record.repoUrl,
      stack: record.stack,
      featured: record.featured,
      order: record.order,
      title: t.title,
      role: t.role,
      summary: t.summary,
      body: t.body,
      highlights: t.highlights,
      metrics: parseMetrics(t.metrics, `project:${record.slug}`),
    };
  }
}
