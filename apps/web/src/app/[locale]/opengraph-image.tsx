import { ImageResponse } from 'next/og';
import { getCv } from '@/lib/data';
import { getDictionary, isLocale, DEFAULT_LOCALE } from '@/lib/i18n/dictionary';
import { loadOgFonts } from '@/lib/og-fonts';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Александр Лукин — Full-Stack разработчик';

/**
 * Превью ссылки.
 *
 * Визитку чаще всего пересылают в мессенджере, и первое, что видит получатель, —
 * не сайт, а эта картинка. Поэтому она повторяет титульную стену: статус,
 * специализация, три числа и имя во всю ширину. Собирается из тех же данных,
 * что и страница, — расходиться нечему.
 */
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const [fonts, cv] = await Promise.all([loadOgFonts(), getCv(locale)]);
  const { profile } = cv;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#c4c3b6',
        color: '#000000',
        fontFamily: 'Inter',
        padding: '56px 64px 0',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 20,
          letterSpacing: 2.4,
          textTransform: 'uppercase',
          color: '#4a4945',
          borderBottom: '1px solid #97968c',
          paddingBottom: 20,
        }}
      >
        <span>{dict.hero.availability[profile.availability]}</span>
        <span>{profile.location}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 34 }}>
        <div style={{ fontFamily: 'Playfair Display', fontSize: 74, lineHeight: 1 }}>
          {profile.headline}
        </div>
        <div style={{ fontSize: 27, color: '#4a4945' }}>{profile.tagline}</div>

        <div style={{ display: 'flex', gap: 52, marginTop: 16 }}>
          {profile.stats.map((stat) => (
            <div key={stat.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 40, lineHeight: 1 }}>{stat.value}</span>
              <span
                style={{
                  fontSize: 17,
                  letterSpacing: 1.8,
                  textTransform: 'uppercase',
                  color: '#4a4945',
                  maxWidth: 250,
                }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Имя во всю ширину, срезанное нижним краем — как в первом экране */}
      <div
        style={{
          display: 'flex',
          fontFamily: 'Playfair Display',
          fontSize: 250,
          lineHeight: 0.84,
          letterSpacing: -6,
          marginLeft: -12,
          marginBottom: -46,
        }}
      >
        {profile.wordmark}
      </div>
    </div>,
    { ...size, fonts },
  );
}
