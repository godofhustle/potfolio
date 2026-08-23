import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import type { AppConfig } from '../config/app-config';
import { PrismaClient } from '../generated/prisma/client';

/**
 * Логи Prisma уходят событиями, а не в stdout, чтобы формат совпадал с общим
 * логгером Nest. Тип массива объявлен явно: из него Prisma выводит, какие
 * события разрешено слушать в `$on`.
 */
type PrismaLog = [{ emit: 'event'; level: 'warn' }, { emit: 'event'; level: 'error' }];

const PRISMA_LOG: PrismaLog = [
  { emit: 'event', level: 'warn' },
  { emit: 'event', level: 'error' },
];

/** Полный набор опций конструктора — Prisma выводит из него типы событий. */
type PrismaOptions = { adapter: PrismaPg; log: PrismaLog };

/**
 * Prisma 7 подключается только через driver adapter — Rust-движок больше не
 * участвует. Побочный, но приятный эффект: в Docker-образ не нужно тащить
 * бинарники движка и возиться с openssl на alpine.
 */
@Injectable()
export class PrismaService
  extends PrismaClient<PrismaOptions>
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService<AppConfig, true>) {
    const adapter = new PrismaPg({
      connectionString: config.get('database', { infer: true }).url,
    });

    super({ adapter, log: PRISMA_LOG });
  }

  async onModuleInit(): Promise<void> {
    this.$on('warn', (event) => this.logger.warn(event.message));
    this.$on('error', (event) => this.logger.error(event.message));

    await this.$connect();
    this.logger.log('Подключение к PostgreSQL установлено');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Подключение к PostgreSQL закрыто');
  }

  /** Лёгкая проверка живости для health-эндпоинта. */
  async ping(): Promise<void> {
    await this.$queryRaw`SELECT 1`;
  }
}
