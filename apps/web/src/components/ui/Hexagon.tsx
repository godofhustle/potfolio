import { cx } from '@/lib/utils';

interface HexagonProps {
  className?: string;
  filled?: boolean;
  title?: string;
}

/**
 * Шестиугольник — вторичная геометрия системы. Используется там, где нужен
 * счётный маркер: уровень владения технологией, указатель зала. Не декор:
 * количество закрашенных фигур всегда что-то означает.
 */
export function Hexagon({ className, filled = false, title }: HexagonProps) {
  return (
    <svg
      viewBox="0 0 24 28"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      className={cx('shrink-0', className)}
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M12 1 22.4 7v14L12 27 1.6 21V7z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 2}
      />
    </svg>
  );
}
