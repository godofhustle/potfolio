import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Availability, SocialKind } from '../../common/enums/graphql-enums';

@ObjectType({ description: 'Способ связи. Порядок задаётся владельцем профиля.' })
export class SocialLink {
  @Field(() => ID) id!: string;
  @Field(() => SocialKind) kind!: SocialKind;
  @Field(() => String, { description: 'Название площадки: «GitHub», «Telegram».' })
  label!: string;
  @Field(() => String, { description: 'Ник или адрес в человекочитаемом виде.' })
  handle!: string;
  @Field(() => String) url!: string;
  @Field(() => Int) order!: number;
}

@ObjectType({ description: 'Число для первого экрана — то, что читается за три секунды.' })
export class ProfileStat {
  @Field(() => ID) id!: string;
  @Field(() => String) key!: string;
  @Field(() => String) value!: string;
  @Field(() => String) label!: string;
  @Field(() => Int) order!: number;
}

@ObjectType({ description: 'Профиль специалиста в запрошенной локали.' })
export class Profile {
  @Field(() => ID) id!: string;
  @Field(() => String) slug!: string;

  @Field(() => String, { description: '«Александр Лукин»' })
  fullName!: string;

  @Field(() => String, { description: 'Крупный вордмарк первого экрана: «ЛУКИН».' })
  wordmark!: string;

  @Field(() => String, { description: '«Full-Stack разработчик»' })
  headline!: string;

  @Field(() => String, { description: 'Строка-крючок под именем.' })
  tagline!: string;

  @Field(() => String, { description: 'Блок «о себе».' })
  summary!: string;

  @Field(() => String) location!: string;
  @Field(() => String) seniority!: string;

  @Field(() => Date, { description: 'Дата рождения. Возраст считается на лету — см. `age`.' })
  birthDate!: Date;

  @Field(() => Int, { description: 'Полных лет на момент запроса.' })
  age!: number;

  @Field(() => String) email!: string;
  @Field(() => String) telegram!: string;
  @Field(() => String) githubUrl!: string;
  @Field(() => String, { nullable: true }) websiteUrl!: string | null;

  @Field(() => Availability) availability!: Availability;
  @Field(() => String) availabilityNote!: string;

  @Field(() => String, { description: 'Абсолютный URL портрета.' })
  photoUrl!: string;

  @Field(() => String, { description: 'Абсолютный URL PDF-резюме в текущей локали.' })
  resumeUrl!: string;

  @Field(() => String, { description: 'Абсолютный URL файла .vcf для текущей локали.' })
  vcardUrl!: string;

  @Field(() => [SocialLink]) socials!: SocialLink[];
  @Field(() => [ProfileStat]) stats!: ProfileStat[];
}
