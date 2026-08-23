import { Room, RoomInner } from '@/components/layout/Room';
import { RoomHeading } from '@/components/layout/RoomHeading';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import type { Dictionary } from '@/lib/i18n/dictionary';

type Project = CvPageQuery['cv']['projects'][number];

interface WorkProps {
  projects: readonly Project[];
  dict: Dictionary;
}

/**
 * Зал работ.
 *
 * Каждый проект — работа с этикеткой: тип, год, роль, стек. Порядковых номеров
 * нет намеренно: проекты не последовательность и не хронология, «01 / 02 / 03»
 * здесь означали бы ровно ничего. Иерархию задаёт другое — витринные проекты
 * получают разворот и цифры, остальные идут списком.
 */
export function Work({ projects, dict }: WorkProps) {
  const featured = projects.filter((project) => project.featured);
  const rest = projects.filter((project) => !project.featured);

  return (
    <Room id="work" tone="light">
      <RoomInner>
        <RoomHeading
          title={dict.work.room}
          label={dict.work.label}
          lead={dict.work.lead}
          index="02 / 06"
        />

        <div className="flex flex-col gap-[clamp(3rem,7vw,6rem)]">
          {featured.map((project) => (
            <FeaturedProject key={project.id} project={project} dict={dict} />
          ))}
        </div>

        {rest.length > 0 ? (
          <div className="reveal mt-[clamp(3rem,6vw,5rem)]">
            <h3 className="t-micro t-muted hairline border-b pb-3">{dict.work.more}</h3>
            <ul className="mt-2">
              {rest.map((project) => (
                <li
                  key={project.id}
                  className="hairline flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b py-4"
                >
                  <span className="t-sub">{project.title}</span>
                  <span className="t-muted min-w-[12rem] flex-1 text-[15px]">
                    {project.summary}
                  </span>
                  <span className="t-micro t-muted">{project.stack.join(' · ')}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </RoomInner>
    </Room>
  );
}

function FeaturedProject({ project, dict }: { project: Project; dict: Dictionary }) {
  const meta: Array<[string, string]> = [
    [dict.work.meta.kind, dict.work.kinds[project.kind]],
    ...(project.year
      ? ([[dict.work.meta.year, String(project.year)]] as Array<[string, string]>)
      : []),
    [dict.work.meta.role, project.role],
    [dict.work.meta.stack, project.stack.join(' · ')],
  ];

  return (
    <article className="reveal grid gap-[clamp(1.5rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <div>
        <h3 className="t-title">{project.title}</h3>
        <p className="t-lead t-muted mt-3 max-w-[42ch]">{project.summary}</p>
        <p className="t-read mt-6 max-w-[62ch]">{project.body}</p>

        {project.highlights.length > 0 ? (
          <ul className="mt-7 flex flex-col">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="hairline flex gap-3 border-t py-3 text-[15px]">
                <span
                  className="t-muted mt-[0.35em] block h-px w-4 shrink-0 bg-current"
                  aria-hidden
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {(project.url ?? project.repoUrl) ? (
          <div className="mt-7 flex flex-wrap gap-3">
            {project.url ? (
              <a href={project.url} className="pill" target="_blank" rel="noopener noreferrer">
                {dict.work.open}
                <Arrow />
              </a>
            ) : null}
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                className="pill pill--ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                {dict.work.source}
                <Arrow />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-6">
        {/* Витринные цифры — на тёмной карточке со срезанными углами:
            единственный «объект» в зале, всё остальное набрано на стене. */}
        {project.metrics.length > 0 ? (
          <div
            className="room room--dark p-[clamp(1.25rem,2.5vw,1.75rem)]"
            style={{
              backgroundColor: 'var(--bg)',
              borderRadius: '9px',
              clipPath:
                'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 22px 100%, 0 calc(100% - 22px))',
            }}
          >
            <dl className="flex flex-col gap-5">
              {project.metrics.map((metric) => (
                <div key={metric.label}>
                  <dt className="sr-only">{metric.label}</dt>
                  <dd className="t-lead font-[family-name:var(--font-sans)] font-medium tabular-nums">
                    {metric.value}
                  </dd>
                  <p className="t-micro t-muted mt-1">{metric.label}</p>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        <dl className="grid grid-cols-2 gap-x-[var(--spacing-gutter)] lg:grid-cols-1">
          {meta.map(([term, value]) => (
            <div key={term} className="hairline border-t py-3">
              <dt className="t-micro t-muted">{term}</dt>
              <dd className="mt-1 text-[15px] leading-snug">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 14 14" className="h-3 w-3" aria-hidden>
      <path
        d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
