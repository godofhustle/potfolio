import { cx } from '@/lib/utils';

/**
 * Единственный графический знак на странице: буква в окружности, как клеймо
 * на обороте холста. Кириллическая «Л» и латинская «L» — одна и та же подпись
 * в двух алфавитах.
 */
export function Monogram({ letter, className }: { letter: string; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex h-8 w-8 items-center justify-center rounded-full border',
        'font-[family-name:var(--font-display)] text-[15px] leading-none',
        className,
      )}
      style={{ borderColor: 'color-mix(in srgb, var(--fg) 55%, transparent)' }}
      aria-hidden
    >
      {letter}
    </span>
  );
}
