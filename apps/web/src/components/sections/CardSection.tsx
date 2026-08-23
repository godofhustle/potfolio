import { Room, RoomInner } from '@/components/layout/Room';
import { RoomHeading } from '@/components/layout/RoomHeading';
import { BusinessCard } from '@/components/ui/BusinessCard';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import type { Dictionary, Locale } from '@/lib/i18n/dictionary';
import { formatNumber, pluralize } from '@/lib/i18n/plural';

interface CardSectionProps {
  profile: CvPageQuery['cv']['profile'];
  dict: Dictionary;
  locale: Locale;
  qrSvg: string | null;
  shareUrl: string;
  saveCount: number;
}

/** Ниже этого счётчик не показываем: «сохранили 1 раз» — не социальное доказательство, а грусть. */
const MIN_COUNT_TO_SHOW = 5;

export function CardSection({
  profile,
  dict,
  locale,
  qrSvg,
  shareUrl,
  saveCount,
}: CardSectionProps) {
  return (
    <Room id="card" tone="base">
      <RoomInner>
        <RoomHeading
          title={dict.card.room}
          label={dict.card.label}
          lead={dict.card.lead}
          index="05 / 06"
        />

        <div className="reveal">
          <BusinessCard
            profile={profile}
            dict={dict}
            locale={locale}
            qrSvg={qrSvg}
            shareUrl={shareUrl}
            className="mx-auto max-w-[54rem]"
          />

          {saveCount >= MIN_COUNT_TO_SHOW ? (
            <p className="t-micro t-muted print-hidden mt-5 text-center">
              {dict.card.savedTimes} {formatNumber(locale, saveCount)}{' '}
              {pluralize(locale, saveCount)}
            </p>
          ) : null}
        </div>
      </RoomInner>
    </Room>
  );
}
