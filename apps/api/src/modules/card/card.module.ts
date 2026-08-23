import { Module } from '@nestjs/common';
import { ProfileModule } from '../profile/profile.module';
import { CardController } from './card.controller';
import { CardResolver } from './card.resolver';
import { CardService } from './card.service';

@Module({
  imports: [ProfileModule],
  controllers: [CardController],
  providers: [CardService, CardResolver],
  exports: [CardService],
})
export class CardModule {}
