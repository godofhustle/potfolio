import { Query, Resolver } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { SkillCategory } from './skills.model';
import { SkillsService } from './skills.service';

@Resolver(() => SkillCategory)
export class SkillsResolver {
  constructor(private readonly skillsService: SkillsService) {}

  @Query(() => [SkillCategory], { description: 'Навыки, сгруппированные по категориям.' })
  skills(@LocaleArg() locale: Locale): Promise<SkillCategory[]> {
    return this.skillsService.getCategories(locale);
  }
}
