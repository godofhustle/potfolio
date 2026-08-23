import { Query, Resolver } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { Research } from './research.model';
import { ResearchService } from './research.service';

@Resolver(() => Research)
export class ResearchResolver {
  constructor(private readonly researchService: ResearchService) {}

  @Query(() => [Research], { description: 'Исследовательские работы.' })
  research(@LocaleArg() locale: Locale): Promise<Research[]> {
    return this.researchService.findAll(locale);
  }
}
