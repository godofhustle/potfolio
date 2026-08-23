import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: 'Образование в запрошенной локали.' })
export class Education {
  @Field(() => ID) id!: string;
  @Field(() => String) key!: string;
  @Field(() => Int, { nullable: true }) fromYear!: number | null;
  @Field(() => Int, { nullable: true }) toYear!: number | null;
  @Field(() => String, { nullable: true }) url!: string | null;
  @Field(() => Int) order!: number;

  @Field(() => String) org!: string;
  @Field(() => String, { nullable: true }) faculty!: string | null;
  @Field(() => String) degree!: string;
  @Field(() => String, { nullable: true }) note!: string | null;
}

@ObjectType({ description: 'Владение языком.' })
export class LanguageSkill {
  @Field(() => ID) id!: string;
  @Field(() => String, { description: 'ISO 639-1.' }) code!: string;
  @Field(() => String, { description: 'CEFR или «native».' }) level!: string;
  @Field(() => Int) order!: number;
  @Field(() => String) name!: string;
  @Field(() => String, { nullable: true }) note!: string | null;
}
