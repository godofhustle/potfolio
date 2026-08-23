import Link from 'next/link';
import { Hexagon } from '@/components/ui/Hexagon';
import { Room, RoomInner } from '@/components/layout/Room';
import { Wordmark } from '@/components/ui/Wordmark';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import type { Dictionary, Locale } from '@/lib/i18n/dictionary';

type Profile = CvPageQuery['cv']['profile'];

interface HeroProps {
  profile: Profile;
  dict: Dictionary;
  locale: Locale;
}

/**
 * Первый экран — титульная стена выставки.
 *
 * Порядок продиктован тем, как читают резюме: сначала статус (ищет ли человек
 * работу вообще), затем специализация, затем три числа, которые отвечают на
 * «а что он реально сделал», и только потом действие. Имя набрано во всю
 * ширину и обрезано полями — так подписывают не человека, а экспозицию.
 */
export function Hero({ profile, dict, locale }: HeroProps) {
  const year = new Date().getFullYear();

  return (
    <Room
      id="top"
      tone="light"
      flush
      className="flex min-h-[100svh] flex-col justify-between pt-[4.5rem] pb-0"
    >
      {/* Табличка у входа */}
      <RoomInner>
        <div className="hairline t-micro t-muted flex items-center justify-between gap-4 border-b pb-3">
          <span>
            {locale === 'ru' ? 'Цифровая визитка' : 'Digital business card'} · {year}
          </span>
          <span className="hidden sm:inline">{profile.location}</span>
        </div>
      </RoomInner>

      <RoomInner className="flex min-h-0 flex-1 flex-col items-center justify-center py-[clamp(1rem,3vw,2.5rem)] text-center">
        <p className="t-micro flex items-center gap-2">
          <Hexagon className="h-2.5 w-2.5" filled />
          {dict.hero.availability[profile.availability]}
        </p>

        <h1 className="t-title mt-5 max-w-[18ch]">{profile.headline}</h1>

        <p className="t-muted mt-3.5 max-w-[52ch] text-[15px]">{profile.tagline}</p>

        {/* Три числа: то, что должно остаться в голове через тридцать секунд */}
        <dl className="mt-[clamp(1.5rem,3.5vw,2.75rem)] grid w-full max-w-[52rem] grid-cols-3 gap-[var(--spacing-gutter)]">
          {profile.stats.map((stat) => (
            <div key={stat.id} className="flex flex-col items-center gap-1.5">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="t-lead font-[family-name:var(--font-sans)] font-medium tabular-nums">
                {stat.value}
              </dd>
              <p className="t-micro t-muted max-w-[16ch] leading-snug">{stat.label}</p>
            </div>
          ))}
        </dl>

        <div className="print-hidden mt-[clamp(1.5rem,3.5vw,2.5rem)] flex flex-wrap items-center justify-center gap-3">
          <Link href={`/${locale}/card`} className="pill" prefetch>
            <Hexagon className="h-3 w-3" filled />
            {dict.hero.saveContact}
          </Link>
          <a href={profile.resumeUrl} className="pill pill--ghost" target="_blank" rel="noopener">
            {dict.hero.resume}
          </a>
        </div>
      </RoomInner>

      <Wordmark text={profile.wordmark} />
    </Room>
  );
}
