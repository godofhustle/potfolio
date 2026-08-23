/**
 * Заполнение базы контентом визитки.
 *
 * Скрипт идемпотентен: контентные таблицы очищаются и создаются заново, поэтому
 * `pnpm db:seed` можно запускать сколько угодно раз. Пользовательские данные —
 * входящие сообщения и события визитки — НЕ трогаются: seed отвечает за
 * справочный контент, а не за то, что накопили посетители.
 */
import { resolve } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { config as loadEnv } from 'dotenv';
import { PrismaClient } from '../src/generated/prisma/client';
import {
  Availability,
  Locale,
  ProjectKind,
  SkillLevel,
  SocialKind,
} from '../src/generated/prisma/enums';
import { content, type HighlightSeed, type L, type MetricSeed } from './content';

loadEnv({
  path: [resolve(__dirname, '..', '.env'), resolve(__dirname, '../../..', '.env')],
  quiet: true,
});

const LOCALES = [
  { locale: Locale.RU, lang: 'ru' },
  { locale: Locale.EN, lang: 'en' },
] as const;

type Lang = (typeof LOCALES)[number]['lang'];

/** Разворачивает `{ ru, en }` в две строки таблицы переводов. */
function translations<T extends Record<string, unknown>>(
  build: (lang: Lang) => T,
): Array<T & { locale: Locale }> {
  return LOCALES.map(({ locale, lang }) => ({ locale, ...build(lang) }));
}

const text = (value: L | null | undefined, lang: Lang): string | null =>
  value ? value[lang] : null;

const metrics = (items: readonly MetricSeed[], lang: Lang) =>
  items.map((metric) => ({ value: metric.value[lang], label: metric.label[lang] }));

const highlights = (items: readonly HighlightSeed[], lang: Lang) =>
  items.map((item) => ({ title: item.title[lang], body: item.body[lang] }));

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL не задан — заполнять нечего.');
  }

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    await prisma.$transaction(async (tx) => {
      // Каскады из схемы сами уносят таблицы переводов.
      await tx.profile.deleteMany();
      await tx.skillCategory.deleteMany();
      await tx.project.deleteMany();
      await tx.research.deleteMany();
      await tx.education.deleteMany();
      await tx.languageSkill.deleteMany();

      const p = content.profile;

      await tx.profile.create({
        data: {
          slug: p.slug,
          birthDate: new Date(`${p.birthDate}T00:00:00.000Z`),
          email: p.email,
          telegram: p.telegram,
          githubUrl: p.githubUrl,
          websiteUrl: p.websiteUrl,
          photoFile: p.photoFile,
          photoFileVcard: p.photoFileVcard,
          resumeFileRu: p.resumeFileRu,
          resumeFileEn: p.resumeFileEn,
          availability: p.availability as Availability,
          translations: {
            create: translations((lang) => ({
              fullName: p.fullName[lang],
              wordmark: p.wordmark[lang],
              headline: p.headline[lang],
              tagline: p.tagline[lang],
              summary: p.summary[lang],
              location: p.location[lang],
              city: p.city[lang],
              country: p.country[lang],
              seniority: p.seniority[lang],
              availabilityNote: p.availabilityNote[lang],
            })),
          },
          socials: {
            create: content.socials.map((social, index) => ({
              kind: social.kind as SocialKind,
              label: social.label,
              handle: social.handle,
              url: social.url,
              inVcard: social.inVcard,
              order: index,
            })),
          },
          stats: {
            create: content.stats.map((stat, index) => ({
              key: stat.key,
              value: stat.value.ru,
              order: index,
              translations: {
                create: translations((lang) => ({ label: stat.label[lang] })),
              },
            })),
          },
        },
      });

      for (const [index, category] of content.skillCategories.entries()) {
        await tx.skillCategory.create({
          data: {
            key: category.key,
            order: index,
            translations: {
              create: translations((lang) => ({ label: category.label[lang] })),
            },
            skills: {
              create: category.skills.map((skill, skillIndex) => ({
                name: skill.name,
                level: skill.level as SkillLevel,
                order: skillIndex,
              })),
            },
          },
        });
      }

      for (const [index, project] of content.projects.entries()) {
        await tx.project.create({
          data: {
            slug: project.slug,
            kind: project.kind as ProjectKind,
            year: project.year,
            url: project.url,
            repoUrl: project.repoUrl,
            stack: [...project.stack],
            featured: project.featured,
            order: index,
            translations: {
              create: translations((lang) => ({
                title: project.title[lang],
                role: project.role[lang],
                summary: project.summary[lang],
                body: project.body[lang],
                highlights: project.highlights.map((item) => item[lang]),
                metrics: metrics(project.metrics, lang),
              })),
            },
          },
        });
      }

      for (const [index, study] of content.research.entries()) {
        await tx.research.create({
          data: {
            slug: study.slug,
            year: study.year,
            lead: study.lead,
            artifact: study.artifact,
            url: study.url,
            order: index,
            translations: {
              create: translations((lang) => ({
                title: study.title[lang],
                subtitle: study.subtitle[lang],
                role: study.role[lang],
                abstract: study.abstract[lang],
                contribution: study.contribution[lang],
                outcome: text(study.outcome, lang),
                highlights: highlights(study.highlights, lang),
              })),
            },
          },
        });
      }

      for (const [index, item] of content.education.entries()) {
        await tx.education.create({
          data: {
            key: item.key,
            fromYear: item.fromYear,
            toYear: item.toYear,
            url: item.url,
            order: index,
            translations: {
              create: translations((lang) => ({
                org: item.org[lang],
                faculty: text(item.faculty, lang),
                degree: item.degree[lang],
                note: text(item.note, lang),
              })),
            },
          },
        });
      }

      for (const [index, language] of content.languages.entries()) {
        await tx.languageSkill.create({
          data: {
            code: language.code,
            level: language.level,
            order: index,
            translations: {
              create: translations((lang) => ({
                name: language.name[lang],
                note: text(language.note, lang),
              })),
            },
          },
        });
      }
    });

    const [projects, skills, research] = await Promise.all([
      prisma.project.count(),
      prisma.skill.count(),
      prisma.research.count(),
    ]);

    console.log(
      `[seed] Готово: 1 профиль, ${projects} проектов, ${skills} навыков, ${research} исследование — по две локали каждое.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('[seed] Не удалось заполнить базу:', error);
  process.exit(1);
});
