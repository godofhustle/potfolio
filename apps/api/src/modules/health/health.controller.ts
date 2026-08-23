import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckResult,
  HealthCheckService,
  HealthIndicatorService,
  MemoryHealthIndicator,
} from '@nestjs/terminus';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly memory: MemoryHealthIndicator,
    private readonly indicator: HealthIndicatorService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Проверка для docker healthcheck и оркестратора: живо ли приложение и
   * отвечает ли база. Без неё `depends_on: service_healthy` бесполезен.
   */
  @Get()
  @HealthCheck()
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.checkDatabase(),
      () => this.memory.checkHeap('memory_heap', 512 * 1024 * 1024),
    ]);
  }

  private async checkDatabase() {
    const check = this.indicator.check('database');

    try {
      const startedAt = Date.now();
      await this.prisma.ping();
      return check.up({ responseTimeMs: Date.now() - startedAt });
    } catch (error) {
      return check.down({ message: (error as Error).message });
    }
  }
}
