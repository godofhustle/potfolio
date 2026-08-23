import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({
  description:
    'Обезличенная статистика визитки. Ни IP, ни cookie не хранятся — только счётчики событий.',
})
export class CardStats {
  @Field(() => Int, { description: 'Сколько раз скачали .vcf.' })
  vcardDownloads!: number;

  @Field(() => Int, { description: 'Сколько раз скачали PDF-резюме.' })
  resumeDownloads!: number;

  @Field(() => Int, { description: 'Сколько раз отрисовали QR-код.' })
  qrRenders!: number;

  @Field(() => Int, { description: 'Просмотры визитки.' })
  views!: number;
}
