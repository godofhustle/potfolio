import { NextResponse } from 'next/server';
import { apiBaseUrl } from '@/lib/gql/client';

export const dynamic = 'force-dynamic';

/**
 * Проверка для docker healthcheck: фронтенд считается живым, только если он
 * действительно дотягивается до API. Иначе контейнер отрапортует «healthy»,
 * отдавая посетителям страницу ошибки.
 */
export async function GET() {
  const startedAt = Date.now();

  try {
    const response = await fetch(`${apiBaseUrl()}/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      return NextResponse.json({ status: 'degraded', api: response.status }, { status: 503 });
    }

    return NextResponse.json({
      status: 'ok',
      api: 'up',
      latencyMs: Date.now() - startedAt,
    });
  } catch (error) {
    return NextResponse.json(
      { status: 'degraded', api: 'unreachable', reason: (error as Error).message },
      { status: 503 },
    );
  }
}
