import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { validationExceptionFactory } from './common/validation/validation.exception';
import type { AppConfig } from './config/app-config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService<AppConfig, true>);
  const logger = new Logger('Bootstrap');

  const { port } = { port: config.get('port', { infer: true }) };
  const http = config.get('http', { infer: true });
  const graphql = config.get('graphql', { infer: true });
  const isProduction = config.get('isProduction', { infer: true });

  // За обратным прокси (docker, nginx, Vercel) req.ip без этого равен адресу
  // прокси — и лимитер начинает считать всех посетителей одним человеком.
  app.set('trust proxy', 1);

  app.use(
    helmet({
      // Sandbox Apollo подгружает скрипты со своего CDN. Он живёт только там,
      // где включена интроспекция, поэтому и послабление ровно там же.
      contentSecurityPolicy: graphql.playground ? false : undefined,
      crossOriginEmbedderPolicy: false,
      // Файлы визитки должны открываться со страницы фронтенда на другом порту.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(compression());

  app.enableCors({
    origin: http.corsOrigins.includes('*') ? true : http.corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'OPTIONS'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
      // Ошибки уходят наружу структурой «поле → сообщения», а не одной строкой.
      exceptionFactory: validationExceptionFactory,
    }),
  );

  app.enableShutdownHooks();

  await app.listen(port, '0.0.0.0');

  logger.log(`API: http://localhost:${port}`);
  logger.log(
    `GraphQL: http://localhost:${port}/graphql${graphql.playground ? ' (sandbox открыт)' : ''}`,
  );
  logger.log(`Health: http://localhost:${port}/health`);
  logger.log(`Режим: ${isProduction ? 'production' : config.get('env', { infer: true })}`);
}

void bootstrap();
