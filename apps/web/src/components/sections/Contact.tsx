'use client';

import { useId, useState, useTransition } from 'react';
import { Room, RoomInner } from '@/components/layout/Room';
import { RoomHeading } from '@/components/layout/RoomHeading';
import { GraphQLRequestError, gqlFetch } from '@/lib/gql/client';
import { SEND_MESSAGE_MUTATION } from '@/lib/gql/queries';
import type { CvPageQuery } from '@/lib/gql/generated/graphql';
import { toApiLocale, type Dictionary, type Locale } from '@/lib/i18n/dictionary';

type Profile = CvPageQuery['cv']['profile'];

interface ContactProps {
  profile: Profile;
  dict: Dictionary;
  locale: Locale;
}

interface FormValues {
  name: string;
  email: string;
  company: string;
  message: string;
  /** Ловушка для ботов. Человек этого поля не видит и не может заполнить. */
  website: string;
}

const EMPTY: FormValues = { name: '', email: '', company: '', message: '', website: '' };

type Status =
  | { kind: 'idle' }
  | { kind: 'sent'; message: string }
  | { kind: 'error'; message: string; fieldErrors: Record<string, string[]> };

/**
 * Форма связи.
 *
 * Запрос уходит из браузера прямо в API, а не через серверное действие Next.js.
 * Это не лень: серверное действие пришло бы в API с IP самого сервера, и
 * лимитер начал бы считать всех посетителей одним человеком — первый же спамер
 * закрыл бы форму для остальных.
 *
 * Поля управляемые, потому что React 19 очищает неуправляемую форму после
 * действия — и человек, ошибившийся в почте, терял бы весь набранный текст.
 */
export function Contact({ profile, dict, locale }: ContactProps) {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [pending, startTransition] = useTransition();
  const formId = useId();

  const fieldErrors = status.kind === 'error' ? status.fieldErrors : {};

  const update = (key: keyof FormValues) => (event: { target: { value: string } }) =>
    setValues((previous) => ({ ...previous, [key]: event.target.value }));

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    startTransition(async () => {
      try {
        const result = await gqlFetch(
          SEND_MESSAGE_MUTATION,
          {
            input: {
              name: values.name,
              email: values.email,
              company: values.company || null,
              message: values.message,
              locale: toApiLocale(locale),
              website: values.website || null,
            },
          },
          { revalidate: false },
        );

        setStatus({ kind: 'sent', message: result.sendMessage.message });
        setValues(EMPTY);
      } catch (error) {
        if (error instanceof GraphQLRequestError) {
          setStatus({
            kind: 'error',
            message:
              error.code === 'VALIDATION_FAILED'
                ? error.message
                : error.code === 'ThrottlerException'
                  ? dict.contact.errors.rateLimited
                  : (error.message ?? dict.contact.errors.generic),
            fieldErrors: error.fieldErrors,
          });
          return;
        }

        setStatus({
          kind: 'error',
          message: dict.contact.errors.network,
          fieldErrors: {},
        });
      }
    });
  }

  return (
    <Room id="contact" tone="dark">
      <RoomInner>
        <RoomHeading
          title={dict.contact.room}
          label={dict.contact.label}
          lead={dict.contact.lead}
          index="06 / 06"
        />

        <div className="grid gap-[clamp(2rem,5vw,4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <div className="reveal">
            {status.kind === 'sent' ? (
              <div role="status" className="hairline border-t pt-6">
                <p className="t-title">{dict.contact.sentTitle}</p>
                <p className="t-read t-muted mt-3 max-w-[46ch]">{status.message}</p>
                <button
                  type="button"
                  className="pill pill--ghost mt-6"
                  onClick={() => setStatus({ kind: 'idle' })}
                >
                  {dict.contact.another}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
                <Field
                  id={`${formId}-name`}
                  label={dict.contact.name}
                  value={values.name}
                  onChange={update('name')}
                  errors={fieldErrors.name}
                  autoComplete="name"
                  required
                />
                <Field
                  id={`${formId}-email`}
                  label={dict.contact.email}
                  type="email"
                  value={values.email}
                  onChange={update('email')}
                  errors={fieldErrors.email}
                  autoComplete="email"
                  inputMode="email"
                  required
                />
                <Field
                  id={`${formId}-company`}
                  label={dict.contact.company}
                  hint={dict.contact.companyOptional}
                  value={values.company}
                  onChange={update('company')}
                  errors={fieldErrors.company}
                  autoComplete="organization"
                />
                <Field
                  id={`${formId}-message`}
                  label={dict.contact.message}
                  placeholder={dict.contact.messagePlaceholder}
                  value={values.message}
                  onChange={update('message')}
                  errors={fieldErrors.message}
                  multiline
                  required
                />

                {/* Honeypot: спрятан от людей, но не через display:none — часть
                    ботов такие поля пропускает именно потому, что они скрыты так. */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-9999px',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                  }}
                >
                  <label htmlFor={`${formId}-website`}>{dict.contact.honeypot}</label>
                  <input
                    id={`${formId}-website`}
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={update('website')}
                  />
                </div>

                {status.kind === 'error' ? (
                  <p role="alert" className="t-read max-w-[46ch]">
                    {status.message}
                  </p>
                ) : null}

                <div>
                  <button type="submit" className="pill" disabled={pending}>
                    {pending ? dict.contact.sending : dict.contact.send}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside className="reveal">
            <p className="t-micro t-muted hairline border-b pb-3">{dict.contact.directHint}</p>
            <ul>
              {profile.socials.map((social) => (
                <li key={social.id} className="hairline border-b py-3.5">
                  <a
                    href={social.url}
                    className="ghost-link flex items-baseline justify-between gap-3"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="t-micro t-muted">{social.label}</span>
                    <span className="truncate text-[15px]">{social.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </RoomInner>
    </Room>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: { target: { value: string } }) => void;
  errors?: string[];
  hint?: string;
  type?: string;
  placeholder?: string;
  multiline?: boolean;
  required?: boolean;
  autoComplete?: string;
  inputMode?: 'email' | 'text';
}

function Field({
  id,
  label,
  value,
  onChange,
  errors,
  hint,
  type = 'text',
  placeholder,
  multiline,
  required,
  autoComplete,
  inputMode,
}: FieldProps) {
  const errorId = `${id}-error`;
  const hasError = Boolean(errors?.length);

  const shared = {
    id,
    name: id,
    value,
    onChange,
    placeholder,
    required,
    autoComplete,
    className: 'field',
    'aria-invalid': hasError,
    'aria-describedby': hasError ? errorId : undefined,
  } as const;

  return (
    <div>
      <label htmlFor={id} className="t-micro t-muted flex items-baseline gap-2">
        {label}
        {hint ? <span className="opacity-70">({hint})</span> : null}
      </label>

      {multiline ? (
        <textarea {...shared} rows={5} className="field resize-y" />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} />
      )}

      {hasError ? (
        // Не капителью: сообщение об ошибке читают целиком, а прописные буквы
        // замедляют чтение — ровно там, где человек уже раздражён.
        <p id={errorId} className="mt-2 text-[13px] leading-snug">
          {errors?.join(' ')}
        </p>
      ) : null}
    </div>
  );
}
