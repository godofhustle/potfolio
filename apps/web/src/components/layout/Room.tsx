import type { ReactNode } from 'react';
import { cx } from '@/lib/utils';

export type RoomTone = 'light' | 'dark' | 'base';

interface RoomProps {
  id?: string;
  tone?: RoomTone;
  className?: string;
  /** Убрать вертикальные отступы — для первого экрана, который живёт по своим правилам. */
  flush?: boolean;
  /**
   * Тег зала. По умолчанию `section`, но колофон обязан быть `footer` —
   * иначе на странице нет ориентира contentinfo, и скринридер теряет опору.
   */
  as?: 'section' | 'footer';
  children: ReactNode;
}

/**
 * Зал экспозиции.
 *
 * Компонент объявляет только роль («светлый» / «тёмный»), а конкретные цвета
 * приходят из CSS-переменных. Поэтому ночная тема переопределяет три класса,
 * а не каждый компонент по отдельности.
 */
export function Room({
  id,
  tone = 'light',
  className,
  flush,
  as: Tag = 'section',
  children,
}: RoomProps) {
  return (
    <Tag
      id={id}
      className={cx(
        'room',
        `room--${tone}`,
        'relative w-full overflow-hidden',
        !flush && 'py-[var(--spacing-room)]',
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Единая ширина и поля контента во всех залах. */
export function RoomInner({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cx('mx-auto w-full max-w-[1320px] px-[var(--spacing-gutter)]', className)}>
      {children}
    </div>
  );
}
