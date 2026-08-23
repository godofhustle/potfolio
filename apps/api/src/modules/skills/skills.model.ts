import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { SkillLevel } from '../../common/enums/graphql-enums';

@ObjectType({ description: 'Технология. Название — имя собственное, поэтому не переводится.' })
export class Skill {
  @Field(() => ID) id!: string;
  @Field(() => String) name!: string;
  @Field(() => SkillLevel) level!: SkillLevel;

  @Field(() => Int, { nullable: true, description: 'Год начала работы с технологией.' })
  since!: number | null;

  @Field(() => Int, {
    nullable: true,
    description: 'Полных лет с технологией на момент запроса. Считается из `since`.',
  })
  years!: number | null;

  @Field(() => Int) order!: number;
}

@ObjectType({ description: 'Группа навыков: «Языки», «Бэкенд», «Инфраструктура».' })
export class SkillCategory {
  @Field(() => ID) id!: string;
  @Field(() => String) key!: string;
  @Field(() => String) label!: string;
  @Field(() => Int) order!: number;
  @Field(() => [Skill]) skills!: Skill[];
}
