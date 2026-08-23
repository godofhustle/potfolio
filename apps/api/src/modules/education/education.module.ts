import { Module } from '@nestjs/common';
import { EducationResolver } from './education.resolver';
import { EducationService } from './education.service';

@Module({
  providers: [EducationService, EducationResolver],
  exports: [EducationService],
})
export class EducationModule {}
