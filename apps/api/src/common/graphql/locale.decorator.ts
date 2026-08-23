import { Args } from '@nestjs/graphql';
import { Locale } from '../enums/graphql-enums';

/**
 * `locale` повторяется в каждом запросе — выносим объявление аргумента,
 * чтобы описание и значение по умолчанию были одинаковыми во всей схеме.
 */
export const LocaleArg = (): ParameterDecorator =>
  Args('locale', {
    type: () => Locale,
    defaultValue: Locale.RU,
    description: 'Язык контента. Если перевода нет — вернётся русская версия.',
  });
