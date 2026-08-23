import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { Locale } from '../../common/enums/graphql-enums';

@InputType({ description: 'Сообщение из формы обратной связи.' })
export class SendMessageInput {
  @Field(() => String)
  @IsString()
  @Length(2, 120, { message: 'Имя должно быть длиной от 2 до 120 символов.' })
  name!: string;

  @Field(() => String)
  @IsEmail({}, { message: 'Похоже, в адресе опечатка.' })
  @MaxLength(254)
  email!: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  company?: string;

  @Field(() => String)
  @IsString()
  @Length(10, 4000, { message: 'Сообщение должно быть длиной от 10 до 4000 символов.' })
  message!: string;

  @Field(() => Locale, { defaultValue: Locale.RU })
  @IsEnum(Locale)
  locale!: Locale;

  /**
   * Honeypot. Поле спрятано от людей через CSS и aria-hidden; боты заполняют
   * всё подряд. Так спам отсекается без капчи — а капчу пользователи ненавидят
   * сильнее, чем любую другую часть формы.
   */
  @Field(() => String, {
    nullable: true,
    description: 'Служебное поле. Всегда оставляйте пустым.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

@ObjectType({ description: 'Подтверждение приёма сообщения.' })
export class ContactReceipt {
  @Field(() => String, { description: 'Идентификатор обращения — можно назвать при переписке.' })
  id!: string;

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => String, { description: 'Текст подтверждения в языке сообщения.' })
  message!: string;
}
