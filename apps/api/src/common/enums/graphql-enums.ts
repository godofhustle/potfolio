import { registerEnumType } from '@nestjs/graphql';
import {
  Availability,
  CardEventType,
  ContactStatus,
  Locale,
  ProjectKind,
  SkillLevel,
  SocialKind,
} from '../../generated/prisma/enums';

/**
 * Перечисления Prisma переиспользуются в схеме GraphQL напрямую: одна точка
 * правды вместо параллельного набора enum-ов, который неизбежно разъедется.
 */
registerEnumType(Locale, {
  name: 'Locale',
  description: 'Язык контента. RU — язык по умолчанию и запасной вариант.',
});

registerEnumType(Availability, {
  name: 'Availability',
  description: 'Готовность к предложениям.',
  valuesMap: {
    OPEN: { description: 'Открыт к предложениям' },
    CONSIDERING: { description: 'Рассматриваю точечно' },
    CLOSED: { description: 'Сейчас не ищу' },
  },
});

registerEnumType(ProjectKind, {
  name: 'ProjectKind',
  description: 'Тип проекта.',
  valuesMap: {
    PRODUCT: { description: 'Продукт с живыми пользователями' },
    SIDE: { description: 'Собственный проект' },
    RESEARCH: { description: 'Исследовательский' },
    OSS: { description: 'Open source' },
  },
});

registerEnumType(SocialKind, { name: 'SocialKind', description: 'Тип контакта.' });

registerEnumType(SkillLevel, {
  name: 'SkillLevel',
  description: 'Честная градация владения технологией — без процентов на прогресс-баре.',
  valuesMap: {
    CORE: { description: 'Ежедневный инструмент' },
    STRONG: { description: 'Уверенно' },
    WORKING: { description: 'Рабочий уровень' },
    FAMILIAR: { description: 'Знаком' },
  },
});

registerEnumType(ContactStatus, { name: 'ContactStatus', description: 'Статус сообщения.' });

registerEnumType(CardEventType, { name: 'CardEventType', description: 'Событие визитки.' });

export { Availability, CardEventType, ContactStatus, Locale, ProjectKind, SkillLevel, SocialKind };
