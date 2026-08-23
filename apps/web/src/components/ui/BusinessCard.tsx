import type { CSSProperties } from 'react';
import Image from 'next/image';
import { CopyButton } from '@/components/ui/CopyButton';
import { Hexagon } from '@/components/ui/Hexagon';
import { ShareButton } from '@/components/ui/ShareButton';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import type { Dictionary, Locale } from '@/lib/i18n/dictionary';
import { cx } from '@/lib/utils';

type Profile = CvPageQuery['cv']['profile'];

interface BusinessCardProps {
  profile: Profile;
  dict: Dictionary;
  locale: Locale;
  /** Разметка QR-кода, полученная с API. */
  qrSvg: string | null;
  shareUrl: string;
  className?: string;
}

/**
 * Собственно визитка: всё, что человек может унести с собой.
 *
 * Карточка всегда светлая, даже в ночной теме. Причина техническая, а не
 * вкусовая: QR читается стабильно только тёмными модулями на светлом фоне —
 * инвертированный код часть сканеров не берёт. Раз уж фон фиксирован,
 * логично зафиксировать и всю карточку — она выглядит как отпечатанный
 * картон, приколотый к стене зала.
 */
export function BusinessCard({
  profile,
  dict,
  locale,
  qrSvg,
  shareUrl,
  className,
}: BusinessCardProps) {
  const contacts = [
    ...profile.socials.map((social) => ({
      id: social.id,
      label: social.label,
      value: social.handle,
      href: social.url,
    })),
  ];

  return (
    <div
      className={cx('card overflow-hidden p-[clamp(1.5rem,4vw,2.75rem)]', className)}
      /*
       * Карточка не участвует в смене темы, поэтому объявляет собственный набор
       * токенов. Так дочерние компоненты — кнопки, ссылки, приглушённый текст —
       * остаются корректными: они читают --fg/--muted и не должны знать,
       * что попали в островок дневного света посреди ночного зала.
       */
      style={
        {
          '--bg': 'var(--color-bone)',
          '--fg': 'var(--color-ink)',
          '--muted': 'var(--muted-light)',
          '--card': 'var(--color-paper)',
          '--accent-bg': 'var(--color-ink)',
          '--accent-fg': 'var(--color-paper)',
          backgroundColor: 'var(--color-bone)',
          color: 'var(--color-ink)',
          borderColor: 'var(--color-vellum)',
        } as CSSProperties
      }
    >
      <div className="grid gap-[clamp(1.75rem,4vw,3rem)] md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <div className="flex items-center gap-4">
            <div
              className="relative aspect-square w-[clamp(3.5rem,9vw,5rem)] shrink-0 overflow-hidden rounded-full border"
              style={{ borderColor: 'var(--color-vellum)' }}
            >
              <Image src="/portrait.jpg" alt="" fill sizes="80px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="t-sub leading-tight">{profile.fullName}</p>
              <p className="t-micro t-muted mt-1.5">{profile.headline}</p>
            </div>
          </div>

          <dl className="mt-7">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1 border-t py-3 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
                style={{ borderColor: 'var(--color-vellum)' }}
              >
                <dt className="t-micro t-muted col-span-2 sm:col-span-1">{contact.label}</dt>
                {/* Ник и почта не переносятся по словам — рвём по символам,
                    иначе длинный адрес растянет карточку за край экрана. */}
                <dd className="min-w-0 text-[15px] [overflow-wrap:anywhere]">
                  <a
                    className="ghost-link"
                    href={contact.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {contact.value}
                  </a>
                </dd>
                <CopyButton
                  value={contact.value}
                  labels={{ copy: dict.card.copy, copied: dict.card.copied }}
                  className="print-hidden justify-self-end"
                  iconOnly
                />
              </div>
            ))}
            <div
              className="grid grid-cols-1 gap-x-3 gap-y-1 border-t py-3 sm:grid-cols-[5.5rem_minmax(0,1fr)]"
              style={{ borderColor: 'var(--color-vellum)' }}
            >
              <dt className="t-micro t-muted">{dict.about.fields.location}</dt>
              <dd className="min-w-0 text-[15px]">{profile.location}</dd>
            </div>
          </dl>

          <div className="print-hidden mt-7 flex flex-wrap items-center gap-3">
            {/*
              Обычная ссылка, а не fetch: сервер отдаёт Content-Disposition:
              attachment, и телефон сам открывает системные «Контакты».
              Скачивание считается на стороне API — клиенту незачем об этом знать.
            */}
            <a
              href={`${profile.vcardUrl}?utm_source=card`}
              className="pill"
              data-testid="save-vcard"
            >
              <Hexagon className="h-3 w-3" filled />
              {dict.card.save}
            </a>
            <ShareButton
              url={shareUrl}
              title={`${profile.fullName} — ${profile.headline}`}
              text={profile.tagline}
              labels={{ share: dict.card.share, shared: dict.card.shared }}
            />
          </div>

          <p className="t-micro t-muted print-hidden mt-3">{dict.card.saveHint}</p>
        </div>

        {qrSvg ? (
          <figure className="flex flex-col items-center gap-3 self-start">
            <div
              className="w-[clamp(9rem,22vw,12rem)] border p-3"
              style={{
                borderColor: 'var(--color-vellum)',
                backgroundColor: 'var(--color-paper)',
                borderRadius: '9px',
              }}
              /*
               * Разметка приходит с нашего же API и собрана библиотекой qrcode
               * из строки, которую мы сами составили: пользовательского ввода
               * в ней нет. Встраиваем инлайн, чтобы не тратить лишний запрос
               * и не зависеть от CORS для картинки.
               */
              dangerouslySetInnerHTML={{ __html: qrSvg }}
              role="img"
              aria-label={dict.card.qrAlt}
            />
            <figcaption className="t-micro t-muted">{dict.card.qrCaption}</figcaption>
          </figure>
        ) : null}
      </div>

      <p className="sr-only">{`${dict.card.openCard}: ${shareUrl}`}</p>
      <span hidden lang={locale} />
    </div>
  );
}
