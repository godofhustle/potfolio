import Image from 'next/image';
import { Room, RoomInner } from '@/components/layout/Room';
import { RoomHeading } from '@/components/layout/RoomHeading';
import { WallLabel, type WallLabelEntry } from '@/components/ui/WallLabel';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import type { Dictionary } from '@/lib/i18n/dictionary';

interface AboutProps {
  profile: CvPageQuery['cv']['profile'];
  dict: Dictionary;
}

/**
 * Экспликация.
 *
 * Раскладка повторяет музейную развеску: слева работа, справа текст на стене и
 * этикетка под ним. Портрет липнет к верху экрана, пока читается текст, —
 * в галерее вы тоже не теряете картину из виду, дочитывая подпись.
 */
export function About({ profile, dict }: AboutProps) {
  const entries: WallLabelEntry[] = [
    { term: dict.about.fields.name, value: profile.fullName },
    { term: dict.about.fields.role, value: profile.headline },
    { term: dict.about.fields.location, value: profile.location },
    { term: dict.about.fields.age, value: `${profile.age} ${dict.about.yearsSuffix}` },
    { term: dict.about.fields.level, value: profile.seniority },
    { term: dict.about.fields.status, value: profile.availabilityNote },
  ];

  return (
    <Room id="about" tone="dark">
      <RoomInner>
        <RoomHeading title={dict.about.room} label={dict.about.label} index="01 / 06" />

        <div className="grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          <div className="reveal lg:sticky lg:top-24 lg:self-start">
            {/* Круглый кроп — основная форма изображения в системе */}
            <div
              className="hairline relative aspect-square w-[clamp(9rem,26vw,17rem)] overflow-hidden rounded-full border"
              style={{ backgroundColor: 'color-mix(in srgb, var(--fg) 8%, transparent)' }}
            >
              <Image
                src="/portrait.jpg"
                alt={profile.fullName}
                fill
                sizes="(max-width: 1024px) 26vw, 272px"
                className="object-cover"
                priority
              />
            </div>
          </div>

          <div className="reveal">
            <p className="t-read max-w-[62ch] whitespace-pre-line">{profile.summary}</p>
            <WallLabel entries={entries} className="mt-[clamp(2rem,4vw,3rem)]" />
          </div>
        </div>
      </RoomInner>
    </Room>
  );
}
