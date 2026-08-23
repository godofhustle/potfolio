import { NotFoundException } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { Locale } from '../../common/enums/graphql-enums';
import { LocaleArg } from '../../common/graphql/locale.decorator';
import { Project } from './projects.model';
import { ProjectsService } from './projects.service';

@Resolver(() => Project)
export class ProjectsResolver {
  constructor(private readonly projectsService: ProjectsService) {}

  @Query(() => [Project], { description: 'Проекты — сначала избранные, затем по порядку.' })
  projects(
    @LocaleArg() locale: Locale,
    @Args('featuredOnly', {
      type: () => Boolean,
      defaultValue: false,
      description: 'Только витринные проекты.',
    })
    featuredOnly: boolean,
  ): Promise<Project[]> {
    return this.projectsService.findAll(locale, featuredOnly);
  }

  @Query(() => Project, { description: 'Один проект по slug.' })
  async project(
    @Args('slug', { type: () => String }) slug: string,
    @LocaleArg() locale: Locale,
  ): Promise<Project> {
    const project = await this.projectsService.findBySlug(slug, locale);
    if (!project) {
      throw new NotFoundException(`Проект «${slug}» не найден.`);
    }
    return project;
  }
}
