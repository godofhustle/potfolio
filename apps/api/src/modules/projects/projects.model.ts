import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { ProjectKind } from '../../common/enums/graphql-enums';
import { Metric } from '../../common/graphql/value-objects';

@ObjectType({ description: 'Проект в запрошенной локали.' })
export class Project {
  @Field(() => ID) id!: string;
  @Field(() => String) slug!: string;
  @Field(() => ProjectKind) kind!: ProjectKind;

  @Field(() => Int, { nullable: true }) year!: number | null;
  @Field(() => String, { nullable: true, description: 'Живая версия.' }) url!: string | null;
  @Field(() => String, { nullable: true, description: 'Исходники.' }) repoUrl!: string | null;

  @Field(() => [String], { description: 'Технологический стек.' })
  stack!: string[];

  @Field(() => Boolean) featured!: boolean;
  @Field(() => Int) order!: number;

  @Field(() => String) title!: string;
  @Field(() => String, { description: 'Роль в проекте.' }) role!: string;
  @Field(() => String, { description: 'Одно предложение для карточки.' }) summary!: string;
  @Field(() => String, { description: 'Развёрнутое описание.' }) body!: string;

  @Field(() => [String]) highlights!: string[];
  @Field(() => [Metric]) metrics!: Metric[];
}
