import { Field, ObjectType } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { Education, LanguageSkill } from '../education/education.model';
import { Profile } from '../profile/profile.model';
import { Project } from '../projects/projects.model';
import { Research } from '../research/research.model';
import { SkillCategory } from '../skills/skills.model';

/**
 * Агрегат «резюме целиком».
 *
 * Страница визитки — это один экран с шестью блоками. Шесть отдельных запросов
 * дали бы водопад на сервере Next.js, поэтому корневой `cv` собирает всё за
 * один round-trip. При этом каждое поле — отдельный резолвер: если клиенту
 * нужен только профиль (страница /card), запросы за проектами и исследованиями
 * не выполняются вовсе. Экономия без потери гранулярности.
 */
@ObjectType({ description: 'Всё содержимое визитки в одной локали, за один запрос.' })
export class Cv {
  @Field(() => Locale, { description: 'Локаль, в которой отдан контент.' })
  locale!: Locale;

  @Field(() => Date, { description: 'Момент сборки ответа — удобно для отладки кэша.' })
  generatedAt!: Date;

  @Field(() => Profile)
  profile!: Profile;

  @Field(() => [SkillCategory])
  skills!: SkillCategory[];

  @Field(() => [Project])
  projects!: Project[];

  @Field(() => [Research])
  research!: Research[];

  @Field(() => [Education])
  education!: Education[];

  @Field(() => [LanguageSkill])
  languages!: LanguageSkill[];
}

/** То, что резолвер корня реально возвращает; остальное досоздают field-резолверы. */
export type CvRoot = Pick<Cv, 'locale' | 'generatedAt'>;
