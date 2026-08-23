import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Точечный сброс кэша витрины.
 *
 * Страница живёт по ISR: контент кэшируется на пять минут. Это правильный
 * компромисс для обычного посетителя, но плохой — для владельца визитки:
 * поправив текст в базе, он не должен ждать пять минут и гадать, применилось ли.
 *
 * Эндпоинт закрывает этот разрыв: он сбрасывает ровно те теги, которыми
 * помечены запросы в lib/data.ts, — а не весь кэш целиком.
 *
 *   curl -X POST https://example.com/api/revalidate \
 *     -H "Authorization: Bearer $REVALIDATE_TOKEN" \
 *     -H "Content-Type: application/json" \
 *     -d '{"tags":["cv"]}'
 */
const KNOWN_TAGS = ['cv', 'cv:ru', 'cv:en', 'qr'] as const;

export async function POST(request: NextRequest) {
  const token = process.env.REVALIDATE_TOKEN;

  // Без токена эндпоинт выключен, а не открыт всем: забытая переменная
  // окружения не должна превращаться в публичную кнопку сброса кэша.
  if (!token) {
    return NextResponse.json(
      { error: 'REVALIDATE_TOKEN не задан — эндпоинт отключён.' },
      { status: 503 },
    );
  }

  if (request.headers.get('authorization') !== `Bearer ${token}`) {
    return NextResponse.json({ error: 'Требуется авторизация.' }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const requested = Array.isArray(body.tags) ? body.tags.filter((t) => typeof t === 'string') : [];

  // Разрешаем только известные теги: иначе endpoint превращается в способ
  // сбрасывать произвольные ключи кэша, о которых мы ничего не знаем.
  const unknown = requested.filter(
    (tag) => !KNOWN_TAGS.includes(tag as (typeof KNOWN_TAGS)[number]),
  );
  if (unknown.length > 0) {
    return NextResponse.json(
      { error: `Неизвестные теги: ${unknown.join(', ')}. Доступны: ${KNOWN_TAGS.join(', ')}.` },
      { status: 400 },
    );
  }

  const tags = requested.length > 0 ? requested : [...KNOWN_TAGS];

  /*
   * `{ expire: 0 }`, а не рекомендованный профиль 'max'.
   *
   * 'max' помечает данные устаревшими и отдаёт их ещё раз, пока свежие
   * подгружаются в фоне. Для блога это правильно, а здесь сценарий другой:
   * владелец поправил текст и тут же открыл страницу проверить. Увидеть старую
   * версию — ровно то, чего он не ждёт. Нулевой expire делает следующий запрос
   * промахом кэша: чуть медленнее, зато результат виден сразу.
   */
  tags.forEach((tag) => revalidateTag(tag, { expire: 0 }));

  return NextResponse.json({ revalidated: tags });
}
