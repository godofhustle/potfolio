import { cx } from '@/lib/utils';

export interface WallLabelEntry {
  term: string;
  value: string;
  /** Значение-ссылка: открывается в новой вкладке. */
  href?: string;
}

/**
 * Настенная этикетка.
 *
 * В музее рядом с работой висит табличка: автор, техника, год, происхождение.
 * Здесь тот же приём для человека и для проекта — метаданные, набранные
 * капителью через волосяную линию. Это не украшение: каждая строка отвечает
 * на вопрос, который посетитель всё равно задаст.
 */
export function WallLabel({
  entries,
  className,
  columns = 2,
}: {
  entries: WallLabelEntry[];
  className?: string;
  columns?: 1 | 2;
}) {
  return (
    <dl
      className={cx(
        'grid gap-x-[var(--spacing-gutter)] gap-y-0',
        columns === 2 ? 'sm:grid-cols-2' : '',
        className,
      )}
    >
      {entries.map((entry) => (
        <div key={entry.term} className="hairline border-t py-3">
          <dt className="t-micro t-muted">{entry.term}</dt>
          <dd className="mt-1.5 text-[15px] leading-snug">
            {entry.href ? (
              <a
                className="ghost-link underline decoration-1 underline-offset-4"
                href={entry.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {entry.value}
              </a>
            ) : (
              entry.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
