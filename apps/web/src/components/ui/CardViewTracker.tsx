'use client';

import { useEffect } from 'react';
import { gqlFetch } from '@/lib/gql/client';
import { REGISTER_CARD_VIEW_MUTATION } from '@/lib/gql/queries';
import { toApiLocale, type Locale } from '@/lib/i18n/dictionary';

const SESSION_KEY = 'cv-card-view-sent';

/**
 * Отмечает просмотр визитки — один раз за вкладку.
 *
 * Никакой аналитики со стороны: ни cookie, ни идентификатора посетителя.
 * На сервер уходит только тип события, язык и метка источника из ссылки,
 * чтобы было видно, приходят ли люди с QR-кода вообще.
 */
export function CardViewTracker({ locale }: { locale: Locale }) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Приватный режим: отправим событие один раз за монтирование.
    }

    const source = new URLSearchParams(window.location.search).get('utm_source');

    void gqlFetch(
      REGISTER_CARD_VIEW_MUTATION,
      { locale: toApiLocale(locale), source },
      { revalidate: false },
    ).catch(() => {
      // Счётчик не должен мешать посетителю. Молча пропускаем.
    });
  }, [locale]);

  return null;
}
