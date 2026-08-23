'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Monogram } from '@/components/ui/Monogram';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import type { Dictionary, Locale } from '@/lib/i18n/dictionary';
import type { RoomTone } from '@/components/layout/Room';
import { cx } from '@/lib/utils';

export interface NavSection {
  id: string;
  /** Пустая подпись — зал отслеживается для перекраски шапки, но в меню не показан. */
  label: string;
  tone: RoomTone;
}

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
  monogram: string;
  name: string;
  sections: NavSection[];
}

/** Высота полосы; по этой линии определяется, над каким залом она висит. */
const HEADER_HEIGHT = 56;

/**
 * Верхняя полоса.
 *
 * В покое здесь только знак и две служебные ссылки — оформительская система
 * не терпит навигационного «хрома». Но одностраничное резюме без указателя
 * заставляет рекрутёра листать вслепую, поэтому указатель залов появляется,
 * когда посетитель ушёл из первого экрана.
 *
 * Здесь два разных «текущих зала», и это не дублирование:
 *
 *   • подсветка в меню — зал, который человек ЧИТАЕТ (середина экрана);
 *   • цвет полосы — зал, который под ней ЛЕЖИТ (линия HEADER_HEIGHT).
 *
 * На стыке залов это разные секции. Если взять для цвета «читаемый» зал,
 * светлый текст ляжет на светлый фон — контраст падает до 1.8:1, и полоса
 * на секунду исчезает. Поэтому цвет считается по геометрии, а не наблюдателем.
 */
export function Header({ locale, dict, monogram, name, sections }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [readingId, setReadingId] = useState<string>(sections[0]?.id ?? '');
  const [toneId, setToneId] = useState<string>(sections[0]?.id ?? '');
  const navSections = sections.filter((section) => section.label.length > 0);

  // Цвет полосы: зал под линией шапки. Считается из позиций, а не наблюдателем.
  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const line = window.scrollY + HEADER_HEIGHT;
      let current = sections[0]?.id ?? '';

      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= line) current = section.id;
      }

      setToneId(current);
      setScrolled(window.scrollY > window.innerHeight * 0.6);
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Подсветка пункта меню: зал, который занимает середину экрана.
  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (targets.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]) setReadingId(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0, 0.15, 0.5] },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections]);

  const tone = sections.find((section) => section.id === toneId)?.tone ?? 'light';
  const otherLocale: Locale = locale === 'ru' ? 'en' : 'ru';

  return (
    <header
      className={cx(
        'room print-hidden fixed inset-x-0 top-0 z-50',
        `room--${tone}`,
        scrolled ? 'border-b' : 'border-b-0',
      )}
      style={{
        backgroundColor: scrolled ? 'var(--bg)' : 'transparent',
        transition: 'background-color 240ms ease, border-color 240ms ease, color 240ms ease',
      }}
    >
      <div
        className="mx-auto flex w-full max-w-[1320px] items-center gap-3 px-[var(--spacing-gutter)]"
        style={{ height: HEADER_HEIGHT }}
      >
        <Link
          href={`/${locale}`}
          className="ghost-link flex shrink-0 items-center gap-2.5"
          aria-label={name}
        >
          <Monogram letter={monogram} />
          <span
            className={cx(
              't-label hidden whitespace-nowrap transition-opacity duration-300 sm:inline',
              scrolled ? 'opacity-100' : 'opacity-0',
            )}
            aria-hidden={!scrolled}
          >
            {name}
          </span>
        </Link>

        <nav
          aria-label={dict.nav.menu}
          className={cx(
            'min-w-0 flex-1 transition-opacity duration-300',
            scrolled ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          // Скрытое меню не должно ловить фокус клавиатурой раньше времени
          {...(scrolled ? {} : { inert: '' as unknown as boolean })}
        >
          <ul
            className="flex items-center gap-4 overflow-x-auto md:justify-center"
            style={{ scrollbarWidth: 'none' }}
          >
            {navSections.map((section) => (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  aria-current={readingId === section.id ? 'true' : undefined}
                  className={cx(
                    'ghost-link t-micro whitespace-nowrap py-1',
                    readingId === section.id ? 'opacity-100 underline' : 'opacity-70',
                  )}
                  style={{ textUnderlineOffset: '0.4em' }}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <ThemeToggle labels={dict.theme} />
          <Link
            href={`/${otherLocale}`}
            className="ghost-link t-label"
            hrefLang={otherLocale}
            lang={otherLocale}
          >
            {dict.switchToShort}
          </Link>
        </div>
      </div>
    </header>
  );
}
