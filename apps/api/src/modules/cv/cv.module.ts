import { Module } from '@nestjs/common';
import { EducationModule } from '../education/education.module';
import { ProfileModule } from '../profile/profile.module';
import { ProjectsModule } from '../projects/projects.module';
import { ResearchModule } from '../research/research.module';
import { SkillsModule } from '../skills/skills.module';
import { CvResolver } from './cv.resolver';

@Module({
  imports: [ProfileModule, SkillsModule, ProjectsModule, ResearchModule, EducationModule],
  providers: [CvResolver],
})
export class CvModule {}
