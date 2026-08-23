import { Hexagon } from '@/components/ui/Hexagon';

interface RoomHeadingProps {
  /** Крупное название зала. */
  title: string;
  /** Табличка у входа: «Экспозиция», «Инструменты». */
  label: string;
  /** Одна поясняющая строка под названием. */
  lead?: string;
  /** Номер зала в анфиладе — единственное место, где нумерация честна. */
  index: string;
}

/**
 * Заголовок зала.
 *
 * Нумерация здесь оправдана: залы действительно идут в заданном порядке, и
 * номер говорит посетителю, где он находится. У проектов номеров нет — они
 * не последовательность, и «01 / 02» там были бы декорацией.
 */
export function RoomHeading({ title, label, lead, index }: RoomHeadingProps) {
  return (
    <header className="reveal mb-[clamp(2rem,5vw,4.5rem)]">
      <div className="hairline flex items-baseline justify-between gap-4 border-b pb-3">
        <span className="t-micro t-muted flex items-center gap-2">
          <Hexagon className="h-2.5 w-2.5 shrink-0" filled />
          {label}
        </span>
        <span className="t-micro t-muted tabular-nums">{index}</span>
      </div>

      <h2 className="t-room mt-[clamp(1.25rem,3vw,2.5rem)] uppercase">{title}</h2>

      {lead ? <p className="t-lead t-muted mt-4 max-w-[46ch]">{lead}</p> : null}
    </header>
  );
}
