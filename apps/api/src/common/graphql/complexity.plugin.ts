import type { ApolloServerPlugin, GraphQLRequestListener } from '@apollo/server';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { Plugin } from '@nestjs/apollo';
import { GraphQLError } from 'graphql';
import { fieldExtensionsEstimator, getComplexity, simpleEstimator } from 'graphql-query-complexity';
import type { AppConfig } from '../../config/app-config';

/**
 * Публичный GraphQL-эндпоинт без ограничения сложности — это приглашение
 * положить базу одним запросом. Схема здесь ациклична, поэтому «бесконечной
 * вложенности» быть не может, но комбинаторный взрыв на списках — вполне.
 * Считаем стоимость до выполнения и отклоняем дорогие запросы.
 */
@Plugin()
@Injectable()
export class ComplexityPlugin implements ApolloServerPlugin {
  private readonly maxComplexity: number;

  constructor(
    private readonly schemaHost: GraphQLSchemaHost,
    config: ConfigService<AppConfig, true>,
  ) {
    this.maxComplexity = config.get('graphql', { infer: true }).maxComplexity;
  }

  requestDidStart(): Promise<GraphQLRequestListener<Record<string, never>>> {
    const { schema } = this.schemaHost;
    const maxComplexity = this.maxComplexity;

    // Подсчёт синхронный, но контракт плагина требует промис.
    return Promise.resolve({
      didResolveOperation({ request, document }) {
        const complexity = getComplexity({
          schema,
          operationName: request.operationName,
          query: document,
          variables: request.variables,
          estimators: [fieldExtensionsEstimator(), simpleEstimator({ defaultComplexity: 1 })],
        });

        if (complexity > maxComplexity) {
          throw new GraphQLError(
            `Запрос слишком тяжёлый: стоимость ${complexity} при лимите ${maxComplexity}.`,
            { extensions: { code: 'QUERY_TOO_COMPLEX', complexity, maxComplexity } },
          );
        }

        return Promise.resolve();
      },
    });
  }
}
