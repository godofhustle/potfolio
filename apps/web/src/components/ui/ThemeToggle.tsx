'use client';

import { useTheme } from '@/hooks/useTheme';

interface ThemeToggleProps {
  labels: { toggle: string; day: string; night: string };
}

/**
 * Дневной свет ↔ ночной зал. До монтирования кнопка отрисована, но без
 * подписи состояния: иначе разметка сервера и клиента разошлись бы.
 */
export function ThemeToggle({ labels }: ThemeToggleProps) {
  const { theme, toggle } = useTheme();
  const isNight = theme === 'night';

  return (
    <button
      type="button"
      onClick={toggle}
      className="ghost-link t-label inline-flex items-center gap-1.5 px-1 py-1"
      aria-label={labels.toggle}
      title={theme === null ? labels.toggle : isNight ? labels.night : labels.day}
    >
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden>
        {isNight ? (
          <path d="M16 11.5A7 7 0 0 1 8.5 4a6 6 0 1 0 7.5 7.5Z" fill="currentColor" />
        ) : (
          <>
            <circle cx="10" cy="10" r="3.6" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <path d="M10 1.6v2.2M10 16.2v2.2M1.6 10h2.2M16.2 10h2.2M4 4l1.6 1.6M14.4 14.4 16 16M16 4l-1.6 1.6M5.6 14.4 4 16" />
            </g>
          </>
        )}
      </svg>
      <span className="hidden sm:inline">
        {theme === null ? '' : isNight ? labels.night : labels.day}
      </span>
    </button>
  );
}
