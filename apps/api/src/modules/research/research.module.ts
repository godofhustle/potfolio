import { Module } from '@nestjs/common';
import { ResearchResolver } from './research.resolver';
import { ResearchService } from './research.service';

@Module({
  providers: [ResearchService, ResearchResolver],
  exports: [ResearchService],
})
export class ResearchModule {}
