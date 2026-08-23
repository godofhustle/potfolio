import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * ThrottlerGuard из коробки достаёт req/res из HTTP-контекста, которого у
 * GraphQL-резолвера нет. Достаём их из контекста Apollo — он прокидывается
 * в GraphQLModule (`context: ({ req, res }) => ({ req, res })`).
 */
@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  protected override getRequestResponse(context: ExecutionContext): {
    req: Record<string, unknown>;
    res: Record<string, unknown>;
  } {
    const gqlContext = GqlExecutionContext.create(context).getContext<{
      req: Record<string, unknown>;
      res: Record<string, unknown>;
    }>();

    return { req: gqlContext.req, res: gqlContext.res };
  }
}
