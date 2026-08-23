import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Highlight } from '../../common/graphql/value-objects';

@ObjectType({ description: 'Исследовательская работа в запрошенной локали.' })
export class Research {
  @Field(() => ID) id!: string;
  @Field(() => String) slug!: string;
  @Field(() => Int) year!: number;

  @Field(() => String, { nullable: true, description: 'Ведущий исследователь.' })
  lead!: string | null;

  @Field(() => String, { nullable: true, description: 'Артефакт: прототип, модель, отчёт.' })
  artifact!: string | null;

  @Field(() => String, { nullable: true }) url!: string | null;
  @Field(() => Int) order!: number;

  @Field(() => String) title!: string;
  @Field(() => String) subtitle!: string;
  @Field(() => String, { description: 'Роль в работе.' }) role!: string;
  @Field(() => String) abstract!: string;

  @Field(() => String, { description: 'Личный вклад — то, что отделяет автора от команды.' })
  contribution!: string;

  @Field(() => String, { nullable: true }) outcome!: string | null;
  @Field(() => [Highlight]) highlights!: Highlight[];
}
