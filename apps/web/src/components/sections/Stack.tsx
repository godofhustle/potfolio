import { Room, RoomInner } from '@/components/layout/Room';
import { RoomHeading } from '@/components/layout/RoomHeading';
import { Hexagon } from '@/components/ui/Hexagon';
import type { CvPageQuery, SkillLevel } from '@/lib/gql/generated/graphql';
import type { Dictionary } from '@/lib/i18n/dictionary';

type SkillCategory = CvPageQuery['cv']['skills'][number];
type Education = CvPageQuery['cv']['education'][number];
type LanguageSkill = CvPageQuery['cv']['languages'][number];

interface StackProps {
  categories: readonly SkillCategory[];
  education: readonly Education[];
  languages: readonly LanguageSkill[];
  dict: Dictionary;
}

/**
 * Уровень владения — четыре закрашенных шестиугольника из четырёх.
 *
 * Это осознанная замена процентам: «TypeScript 92 %» — цифра, которую никто не
 * может ни проверить, ни осмысленно назначить. Четыре ступени со словесной
 * расшифровкой в легенде читаются быстрее и не обещают лишнего.
 */
const LEVEL_WEIGHT: Record<SkillLevel, number> = {
  CORE: 4,
  STRONG: 3,
  WORKING: 2,
  FAMILIAR: 1,
};

export function Stack({ categories, education, languages, dict }: StackProps) {
  return (
    <Room id="stack" tone="light">
      <RoomInner>
        <RoomHeading
          title={dict.skills.room}
          label={dict.skills.label}
          lead={dict.skills.lead}
          index="04 / 06"
        />

        <div className="grid gap-x-[var(--spacing-gutter)] gap-y-[clamp(2rem,4vw,3rem)] sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <section key={category.id} className="reveal">
              <h3 className="t-sub hairline border-b pb-3">{category.label}</h3>
              <ul className="mt-1">
                {category.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="hairline flex items-center justify-between gap-4 border-b py-3"
                  >
                    <span className="text-[15px]">{skill.name}</span>
                    <span
                      className="flex shrink-0 items-center gap-1"
                      title={dict.skills.levels[skill.level]}
                    >
                      <span className="sr-only">{dict.skills.levels[skill.level]}</span>
                      {[1, 2, 3, 4].map((step) => (
                        <Hexagon
                          key={step}
                          className="h-3 w-3"
                          filled={step <= LEVEL_WEIGHT[skill.level]}
                        />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Легенда рисует те же фигуры, что и в списке: словесная шкала без
            образца оставляет читателя гадать, сколько шестиугольников что значит. */}
        <ul className="reveal mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
          {(Object.keys(LEVEL_WEIGHT) as SkillLevel[])
            .sort((a, b) => LEVEL_WEIGHT[b] - LEVEL_WEIGHT[a])
            .map((level) => (
              <li key={level} className="flex items-center gap-2">
                <span className="flex items-center gap-1" aria-hidden>
                  {[1, 2, 3, 4].map((step) => (
                    <Hexagon key={step} className="h-3 w-3" filled={step <= LEVEL_WEIGHT[level]} />
                  ))}
                </span>
                <span className="t-micro t-muted">{dict.skills.levels[level]}</span>
              </li>
            ))}
        </ul>

        <div className="reveal mt-[clamp(3rem,6vw,5rem)] grid gap-[clamp(2rem,4vw,3rem)] lg:grid-cols-2">
          <section>
            <h3 className="t-sub hairline border-b pb-3">{dict.education.room}</h3>
            <ul>
              {education.map((item) => (
                <li key={item.id} className="hairline border-b py-4">
                  <p className="text-[15px]">
                    {item.url ? (
                      <a
                        className="ghost-link underline decoration-1 underline-offset-4"
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.org}
                      </a>
                    ) : (
                      item.org
                    )}
                  </p>
                  <p className="t-micro t-muted mt-1.5">
                    {[
                      item.faculty,
                      item.degree,
                      item.fromYear
                        ? `${item.fromYear} — ${item.toYear ?? dict.education.present}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {item.note ? <p className="t-muted mt-2 text-[15px]">{item.note}</p> : null}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="t-sub hairline border-b pb-3">{dict.education.languages}</h3>
            <ul>
              {languages.map((language) => (
                <li
                  key={language.id}
                  className="hairline flex items-baseline justify-between gap-4 border-b py-4"
                >
                  <span className="text-[15px]">{language.name}</span>
                  <span className="t-micro t-muted text-right">
                    {/* Для родного языка код уровня дублирует примечание —
                        показываем что-то одно. */}
                    {[language.level === 'native' ? null : language.level, language.note]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </RoomInner>
    </Room>
  );
}
