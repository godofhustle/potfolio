import { Room, RoomInner } from '@/components/layout/Room';
import { RoomHeading } from '@/components/layout/RoomHeading';
import { Hexagon } from '@/components/ui/Hexagon';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import type { Dictionary } from '@/lib/i18n/dictionary';

type ResearchItem = CvPageQuery['cv']['research'][number];

interface ResearchProps {
  items: readonly ResearchItem[];
  dict: Dictionary;
}

/**
 * Отдельный зал для исследования.
 *
 * Тезисы вписаны в окружности — та же форма, что у портрета: система знает
 * ровно две формы изображения, полосу во всю ширину и круг. Здесь круг несёт
 * смысл: это три независимых наблюдения, а не шаги процесса, поэтому у них
 * нет стрелок между собой.
 */
export function Research({ items, dict }: ResearchProps) {
  if (items.length === 0) return null;

  return (
    <Room id="research" tone="dark">
      <RoomInner>
        <RoomHeading title={dict.research.room} label={dict.research.label} index="03 / 06" />

        {items.map((item) => (
          <article key={item.id} className="flex flex-col gap-[clamp(2rem,5vw,4rem)]">
            <div className="reveal grid gap-[clamp(1.5rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
              <div>
                <h3 className="t-title">
                  {item.title}
                  <span className="t-muted"> — {item.subtitle}</span>
                </h3>
                <p className="t-read mt-6 max-w-[64ch]">{item.abstract}</p>
              </div>

              <dl className="flex flex-col">
                <Meta term={dict.work.meta.role} value={item.role} />
                {item.lead ? <Meta term={dict.research.lead} value={item.lead} /> : null}
                {item.artifact ? (
                  <Meta term={dict.research.artifact} value={item.artifact} />
                ) : null}
                <Meta term={dict.work.meta.year} value={String(item.year)} />
              </dl>
            </div>

            {item.highlights.length > 0 ? (
              <ul className="reveal grid gap-[clamp(1.75rem,4vw,3rem)] sm:grid-cols-2 lg:grid-cols-3">
                {item.highlights.map((highlight) => (
                  <li key={highlight.order} className="flex flex-col items-center text-center">
                    <div
                      className="hairline flex aspect-square w-[clamp(8rem,16vw,12.5rem)] items-center justify-center rounded-full border p-6"
                      style={{ backgroundColor: 'color-mix(in srgb, var(--fg) 6%, transparent)' }}
                    >
                      <span className="t-sub leading-tight">{highlight.title}</span>
                    </div>
                    <Hexagon className="mt-5 h-3 w-3" />
                    <p className="t-muted mt-4 max-w-[38ch] text-[15px]">{highlight.body}</p>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="reveal grid gap-[clamp(1.5rem,4vw,3rem)] lg:grid-cols-2">
              <div className="hairline border-t pt-5">
                <h4 className="t-micro t-muted">{dict.research.contribution}</h4>
                <p className="t-read mt-3 max-w-[52ch]">{item.contribution}</p>
              </div>
              {item.outcome ? (
                <div className="hairline border-t pt-5">
                  <h4 className="t-micro t-muted">{dict.research.outcome}</h4>
                  <p className="t-read mt-3 max-w-[52ch]">{item.outcome}</p>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </RoomInner>
    </Room>
  );
}

function Meta({ term, value }: { term: string; value: string }) {
  return (
    <div className="hairline border-t py-3">
      <dt className="t-micro t-muted">{term}</dt>
      <dd className="mt-1 text-[15px] leading-snug">{value}</dd>
    </div>
  );
}
