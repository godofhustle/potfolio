import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CardEventType, Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { CardStats } from './card.model';
import { CardService } from './card.service';

@Resolver(() => CardStats)
export class CardResolver {
  constructor(private readonly cards: CardService) {}

  @Query(() => CardStats, { description: 'Счётчики визитки. Без персональных данных.' })
  cardStats(): Promise<CardStats> {
    return this.cards.getStats();
  }

  @Mutation(() => Boolean, {
    description:
      'Отметить просмотр визитки. Вызывается один раз за сессию на клиенте; ' +
      'ничего, кроме типа события и локали, не сохраняется.',
  })
  async registerCardView(
    @LocaleArg() locale: Locale,
    @Args('source', { type: () => String, nullable: true }) source?: string,
  ): Promise<boolean> {
    await this.cards.recordEvent(CardEventType.VIEW, locale, source ?? undefined);
    return true;
  }
}
