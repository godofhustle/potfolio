'use client';

import { useEffect, useRef, useState } from 'react';

interface ShareButtonProps {
  url: string;
  title: string;
  text: string;
  labels: { share: string; shared: string };
}

/**
 * На телефоне открывает системный «Поделиться» — визитку чаще всего
 * пересылают в мессенджере, а не сохраняют себе. На десктопе, где Web Share
 * обычно недоступен, тихо откатывается на копирование ссылки.
 */
export function ShareButton({ url, title, text, labels }: ShareButtonProps) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleShare() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // Пользователь закрыл системный лист — это не ошибка, молчим.
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Нет буфера — ссылка всё равно видна в адресной строке.
    }
    setDone(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2000);
  }

  return (
    <button type="button" onClick={handleShare} className="pill pill--ghost">
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="M8 10.5V2.4M5.2 5.2 8 2.4l2.8 2.8" />
          <path d="M3.2 8.6v4.2a.8.8 0 0 0 .8.8h8a.8.8 0 0 0 .8-.8V8.6" />
        </g>
      </svg>
      <span aria-live="polite">{done ? labels.shared : labels.share}</span>
    </button>
  );
}
