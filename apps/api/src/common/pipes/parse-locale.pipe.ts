import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { Locale } from '../enums/graphql-enums';

/**
 * В URL локаль выглядит как `/card/ru/...` — приводим её к enum Prisma и
 * отвергаем всё остальное, чтобы значение не утекло в запрос к базе как есть.
 */
@Injectable()
export class ParseLocalePipe implements PipeTransform<string, Locale> {
  transform(value: string): Locale {
    const normalized = String(value).toUpperCase();

    if (normalized in Locale) {
      return Locale[normalized as keyof typeof Locale];
    }

    throw new BadRequestException(
      `Неизвестная локаль «${value}». Доступны: ${Object.keys(Locale).join(', ').toLowerCase()}.`,
    );
  }
}
