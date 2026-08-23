'use client';

import { useEffect } from 'react';

/**
 * Граница ошибок раздела.
 *
 * Страница целиком зависит от внешнего API. Если он недоступен, посетитель
 * должен увидеть не белый экран со стектрейсом, а понятное сообщение и живые
 * контакты — ради них он сюда и пришёл. Текст без словаря: словарь тоже
 * приходит по локали, а на этом уровне её может уже не быть.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[cv] Не удалось отрисовать страницу:', error);
  }, [error]);

  return (
    <main className="room room--light flex min-h-[100svh] items-center justify-center px-[var(--spacing-gutter)]">
      <div className="max-w-[42ch] text-center">
        <p className="t-micro t-muted">Ошибка</p>
        <h1 className="t-title mt-4">Страница не загрузилась</h1>
        <p className="t-read t-muted mt-4">
          Сервис с данными сейчас недоступен. Попробуйте обновить страницу — или напишите напрямую.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" className="pill" onClick={reset}>
            Обновить
          </button>
          <a className="pill pill--ghost" href="https://t.me/godofhustlee">
            Telegram
          </a>
          <a className="pill pill--ghost" href="mailto:zvasdj.7666@gmail.com">
            Почта
          </a>
        </div>

        {error.digest ? <p className="t-micro t-muted mt-8">Код ошибки: {error.digest}</p> : null}
      </div>
    </main>
  );
}
