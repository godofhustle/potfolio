'use client';

import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/utils';

interface CopyButtonProps {
  value: string;
  labels: { copy: string; copied: string };
  className?: string;
  /**
   * Только иконка. Четыре подписи «Скопировать» подряд в карточке контактов —
   * шум: действие очевидно из иконки, а имя остаётся для скринридера.
   */
  iconOnly?: boolean;
}

/**
 * Скопировать почту или ник — самое частое действие на визитке. Ссылка mailto:
 * этого не решает: у половины людей не настроен почтовый клиент, и клик
 * открывает пустое окно вместо письма.
 */
export function CopyButton({ value, labels, className, iconOnly }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Буфер недоступен (нет https или нет разрешения) — показываем то же
      // подтверждение и полагаемся на выделение текста рядом.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cx(
        'ghost-link t-micro t-muted inline-flex shrink-0 items-center gap-1',
        iconOnly && 'p-1',
        className,
      )}
      aria-label={`${labels.copy}: ${value}`}
      title={labels.copy}
    >
      <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden>
        {copied ? (
          <path d="M3 8.5 6.2 12 13 4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.3">
            <rect x="5.2" y="5.2" width="8" height="8" rx="1.4" />
            <path d="M10.8 5.2V3.4a1 1 0 0 0-1-1H3.6a1 1 0 0 0-1 1v6.2a1 1 0 0 0 1 1h1.6" />
          </g>
        )}
      </svg>
      <span aria-live="polite" className={cx(iconOnly && !copied && 'sr-only')}>
        {copied ? labels.copied : labels.copy}
      </span>
    </button>
  );
}
