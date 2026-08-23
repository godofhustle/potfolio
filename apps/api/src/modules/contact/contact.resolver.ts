import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { GqlThrottlerGuard } from '../../common/guards/gql-throttler.guard';
import { ContactReceipt, SendMessageInput } from './contact.dto';
import { ContactService } from './contact.service';

@Resolver(() => ContactReceipt)
export class ContactResolver {
  constructor(private readonly contact: ContactService) {}

  /**
   * Единственная мутация, меняющая состояние по инициативе анонима, — поэтому
   * на ней и лимитер, и honeypot, и валидация длин. Всё остальное в схеме
   * доступно только на чтение.
   */
  @Mutation(() => ContactReceipt, { description: 'Отправить сообщение владельцу визитки.' })
  @UseGuards(GqlThrottlerGuard)
  @Throttle({ contact: {} })
  sendMessage(
    @Args('input') input: SendMessageInput,
    @Context('req') req: Request,
  ): Promise<ContactReceipt> {
    return this.contact.send(input, {
      ip: req?.ip,
      userAgent: req?.get?.('user-agent'),
    });
  }
}
