'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY } from '@/components/ui/ThemeScript';

export type Theme = 'day' | 'night';

/**
 * Тема живёт в атрибуте data-theme на <html>, который выставляет встроенный
 * скрипт ещё до первой отрисовки. React здесь — не владелец состояния, а
 * читатель, поэтому используется useSyncExternalStore, а не useState+useEffect:
 * последний вызвал бы лишний каскад рендеров и рассинхрон с тем, что браузер
 * уже нарисовал.
 *
 * На сервере снимок равен null — в этот момент предпочтение посетителя ещё
 * неизвестно, и подпись состояния не рисуется вовсе. Так разметка сервера и
 * клиента совпадают, и гидратация проходит без предупреждений.
 */
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'night' ? 'night' : 'day';

const getServerSnapshot = (): Theme | null => null;

function subscribe(onChange: () => void): () => void {
  const root = document.documentElement;

  // 1. Кто-то (эта же кнопка или другая вкладка) поменял атрибут
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // 2. Система переключилась на тёмную тему — следуем за ней, но только если
  //    посетитель не сделал выбор руками: ручной выбор всегда сильнее.
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemChange = (event: MediaQueryListEvent) => {
    try {
      if (localStorage.getItem(THEME_STORAGE_KEY)) return;
    } catch {
      // Приватный режим — считаем, что выбора не было.
    }
    root.dataset.theme = event.matches ? 'night' : 'day';
  };
  media.addEventListener('change', onSystemChange);

  // 3. Выбор сделали в соседней вкладке
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY || !event.newValue) return;
    root.dataset.theme = event.newValue === 'night' ? 'night' : 'day';
  };
  window.addEventListener('storage', onStorage);

  return () => {
    observer.disconnect();
    media.removeEventListener('change', onSystemChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function useTheme(): { theme: Theme | null; toggle: () => void } {
  const theme = useSyncExternalStore(subscribe, readTheme, getServerSnapshot);

  const toggle = useCallback(() => {
    const next: Theme = readTheme() === 'night' ? 'day' : 'night';
    document.documentElement.dataset.theme = next;

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Приватный режим: переключение работает до перезагрузки.
    }
  }, []);

  return { theme, toggle };
}
