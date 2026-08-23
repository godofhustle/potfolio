import Link from 'next/link';
import { Room, RoomInner } from '@/components/layout/Room';
import { Monogram } from '@/components/ui/Monogram';
import type { Dictionary, Locale } from '@/lib/i18n/dictionary';
import { formatDate } from '@/lib/i18n/plural';

interface FooterProps {
  dict: Dictionary;
  locale: Locale;
  name: string;
  monogram: string;
  githubUrl: string;
  generatedAt: string;
}

/**
 * Колофон.
 *
 * В книге колофон рассказывает, каким шрифтом и на какой бумаге она набрана.
 * Здесь — из чего собран сайт. На визитке разработчика это не самолюбование:
 * стек и есть предмет разговора, а ссылка на исходники — единственное
 * доказательство, которое проверяется за минуту.
 */
const STACK = [
  { label: 'TypeScript', href: 'https://www.typescriptlang.org' },
  { label: 'NestJS', href: 'https://nestjs.com' },
  { label: 'GraphQL', href: 'https://graphql.org' },
  { label: 'Prisma', href: 'https://www.prisma.io' },
  { label: 'PostgreSQL', href: 'https://www.postgresql.org' },
  { label: 'Next.js', href: 'https://nextjs.org' },
  { label: 'Docker', href: 'https://www.docker.com' },
];

export function Footer({ dict, locale, name, monogram, githubUrl, generatedAt }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <Room as="footer" tone="base" className="py-[clamp(3rem,6vw,5rem)]">
      <RoomInner>
        <div className="hairline t-micro t-muted flex items-center justify-between gap-4 border-b pb-3">
          <span>{dict.footer.colophon}</span>
          <span>
            {dict.footer.updated} {formatDate(locale, generatedAt)}
          </span>
        </div>

        <div className="mt-8 grid gap-[clamp(2rem,4vw,3rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
          <div>
            <p className="t-sub">
              {dict.footer.builtWith}{' '}
              {STACK.map((item, index) => (
                <span key={item.label}>
                  <a
                    className="ghost-link underline decoration-1 underline-offset-4"
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                  </a>
                  {index < STACK.length - 1 ? <span aria-hidden> · </span> : null}
                </span>
              ))}
            </p>
            <p className="t-muted mt-4 max-w-[58ch] text-[15px]">{dict.footer.builtNote}</p>
          </div>

          <nav aria-label={dict.nav.menu} className="print-hidden">
            <ul className="grid grid-cols-2 gap-x-6">
              {[
                { href: '#about', label: dict.nav.about },
                { href: '#work', label: dict.nav.work },
                { href: '#research', label: dict.nav.research },
                { href: '#stack', label: dict.nav.stack },
                { href: '#card', label: dict.nav.card },
                { href: '#contact', label: dict.nav.contact },
              ].map((item) => (
                <li key={item.href} className="hairline border-t py-2.5">
                  <a href={item.href} className="ghost-link t-label">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="hairline mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
          <div className="flex items-center gap-3">
            <Monogram letter={monogram} />
            <span className="t-micro t-muted">
              © {year} {name}
            </span>
          </div>

          <div className="t-label flex flex-wrap items-center gap-5">
            <a className="ghost-link" href={githubUrl} target="_blank" rel="noopener noreferrer">
              {dict.footer.source}
            </a>
            <Link className="ghost-link" href={`/${locale === 'ru' ? 'en' : 'ru'}`}>
              {dict.switchTo}
            </Link>
          </div>
        </div>
      </RoomInner>
    </Room>
  );
}
