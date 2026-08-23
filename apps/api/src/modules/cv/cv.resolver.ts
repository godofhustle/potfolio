import { Args, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { Education, LanguageSkill } from '../education/education.model';
import { EducationService } from '../education/education.service';
import { Profile } from '../profile/profile.model';
import { ProfileService } from '../profile/profile.service';
import { Project } from '../projects/projects.model';
import { ProjectsService } from '../projects/projects.service';
import { Research } from '../research/research.model';
import { ResearchService } from '../research/research.service';
import { SkillCategory } from '../skills/skills.model';
import { SkillsService } from '../skills/skills.service';
import { Cv, CvRoot } from './cv.model';

@Resolver(() => Cv)
export class CvResolver {
  constructor(
    private readonly profiles: ProfileService,
    private readonly skills: SkillsService,
    private readonly projects: ProjectsService,
    private readonly research: ResearchService,
    private readonly education: EducationService,
  ) {}

  @Query(() => Cv, {
    description:
      'Корень визитки. Поля резолвятся лениво: запрашивайте только нужные блоки — ' +
      'в базу уйдут запросы ровно за ними.',
  })
  cv(@LocaleArg() locale: Locale): CvRoot {
    return { locale, generatedAt: new Date() };
  }

  @ResolveField(() => Profile)
  profile(@Parent() cv: CvRoot): Promise<Profile> {
    return this.profiles.getProfile(cv.locale);
  }

  @ResolveField(() => [SkillCategory], { name: 'skills' })
  skillCategories(@Parent() cv: CvRoot): Promise<SkillCategory[]> {
    return this.skills.getCategories(cv.locale);
  }

  @ResolveField(() => [Project], { name: 'projects' })
  projectList(
    @Parent() cv: CvRoot,
    @Args('featuredOnly', { type: () => Boolean, defaultValue: false }) featuredOnly: boolean,
  ): Promise<Project[]> {
    return this.projects.findAll(cv.locale, featuredOnly);
  }

  @ResolveField(() => [Research], { name: 'research' })
  researchList(@Parent() cv: CvRoot): Promise<Research[]> {
    return this.research.findAll(cv.locale);
  }

  @ResolveField(() => [Education], { name: 'education' })
  educationList(@Parent() cv: CvRoot): Promise<Education[]> {
    return this.education.findEducation(cv.locale);
  }

  @ResolveField(() => [LanguageSkill])
  languages(@Parent() cv: CvRoot): Promise<LanguageSkill[]> {
    return this.education.findLanguages(cv.locale);
  }
}
