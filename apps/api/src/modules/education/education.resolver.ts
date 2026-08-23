import { Query, Resolver } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { Education, LanguageSkill } from './education.model';
import { EducationService } from './education.service';

@Resolver(() => Education)
export class EducationResolver {
  constructor(private readonly educationService: EducationService) {}

  @Query(() => [Education], { description: 'Образование.' })
  education(@LocaleArg() locale: Locale): Promise<Education[]> {
    return this.educationService.findEducation(locale);
  }

  @Query(() => [LanguageSkill], { description: 'Владение языками.' })
  languages(@LocaleArg() locale: Locale): Promise<LanguageSkill[]> {
    return this.educationService.findLanguages(locale);
  }
}
