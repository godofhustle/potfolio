import { join } from 'node:path';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ThrottlerModule } from '@nestjs/throttler';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { GraphQLFormattedError } from 'graphql';
import { ComplexityPlugin } from './common/graphql/complexity.plugin';
import {
  extractValidationPayload,
  VALIDATION_ERROR_CODE,
} from './common/validation/validation.exception';
import './common/enums/graphql-enums';
import { appConfig, type AppConfig } from './config/app-config';
import { PrismaModule } from './prisma/prisma.module';
import { CardModule } from './modules/card/card.module';
import { ContactModule } from './modules/contact/contact.module';
import { CvModule } from './modules/cv/cv.module';
import { EducationModule } from './modules/education/education.module';
import { HealthModule } from './modules/health/health.module';
import { ProfileModule } from './modules/profile/profile.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ResearchModule } from './modules/research/research.module';
import { SkillsModule } from './modules/skills/skills.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [appConfig],
      // Единственный .env лежит в корне монорепозитория; локальный apps/api/.env
      // имеет приоритет и удобен для отладки одного сервиса.
      envFilePath: [join(__dirname, '..', '.env'), join(__dirname, '..', '..', '..', '.env')],
    }),

    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const contact = config.get('contact', { infer: true });

        return {
          throttlers: [
            // Общий потолок: защищает от простого перебора по всему API.
            { name: 'default', ttl: 60_000, limit: 120 },
            // Отправка формы — отдельный, гораздо более узкий лимит.
            {
              name: 'contact',
              ttl: contact.rateTtlSeconds * 1_000,
              limit: contact.rateLimit,
            },
          ],
          errorMessage:
            'Слишком много запросов. Если сообщение важное — напишите напрямую в Telegram.',
        };
      },
    }),

    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const graphql = config.get('graphql', { infer: true });
        const isProduction = config.get('isProduction', { infer: true });

        return {
          /*
           * Code-first: схема выводится из TypeScript-классов, поэтому
           * рассинхронизация типов и схемы физически невозможна.
           *
           * В разработке SDL пишется в файл: его читает кодогенератор витрины,
           * и он же лежит в репозитории как контракт, изменения которого видны
           * в диффе. В production схема остаётся в памяти — контейнеру незачем
           * писать на диск, а каталог приложения там принадлежит не тому
           * пользователю, под которым работает процесс. Это не обход проблемы:
           * запись файла на старте production-сервиса и была бы проблемой.
           */
          autoSchemaFile: isProduction ? true : join(process.cwd(), 'schema.gql'),
          sortSchema: true,
          path: '/graphql',
          // Sandbox и интроспекция включаются одной ручкой — в production обе выключены.
          introspection: graphql.playground,
          playground: false,
          /*
           * @apollo/server v5 публикует и CJS-, и ESM-сборку. При резолвинге в
           * стиле node10 подпуть `@apollo/server/plugin/...` может приехать из
           * другой сборки, чем типы драйвера, — и структурно одинаковые типы
           * перестают совпадать из-за приватного поля внутри HeaderMap.
           * Рантайму это безразлично: приведение локализует расхождение в одной
           * строке вместо перевода всего приложения на node16-резолвинг.
           */
          plugins: (graphql.playground
            ? [ApolloServerPluginLandingPageLocalDefault({ footer: false })]
            : []) as ApolloDriverConfig['plugins'],
          // Apollo 5 требует у мутаций непростой Content-Type — это отсекает
          // CSRF через <form> и <img> без единой строки кода на клиенте.
          csrfPrevention: true,
          context: ({ req, res }: { req: unknown; res: unknown }) => ({ req, res }),
          formatError: (
            formatted: GraphQLFormattedError,
            error: unknown,
          ): GraphQLFormattedError => {
            // Ошибки валидации доезжают до клиента разобранными по полям —
            // иначе форма не сможет подсветить нужный инпут.
            const validation = extractValidationPayload(error);

            if (validation) {
              return {
                message: validation.message,
                path: formatted.path,
                extensions: {
                  code: VALIDATION_ERROR_CODE,
                  fieldErrors: validation.fieldErrors,
                },
              };
            }

            if (!isProduction) return formatted;

            // Наружу — только код и сообщение: стектрейсы и внутренние пути
            // клиенту не нужны, а злоумышленнику полезны.
            const code = formatted.extensions?.code ?? 'INTERNAL_SERVER_ERROR';

            return {
              message:
                code === 'INTERNAL_SERVER_ERROR' ? 'Внутренняя ошибка сервера.' : formatted.message,
              path: formatted.path,
              extensions: { code },
            };
          },
        };
      },
    }),

    PrismaModule,

    ProfileModule,
    SkillsModule,
    ProjectsModule,
    ResearchModule,
    EducationModule,
    CvModule,
    ContactModule,
    CardModule,
    HealthModule,
  ],
  providers: [ComplexityPlugin],
})
export class AppModule {}
