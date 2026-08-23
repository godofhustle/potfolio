import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="room room--light flex min-h-[100svh] items-center justify-center px-[var(--spacing-gutter)]">
      <div className="max-w-[42ch] text-center">
        <p className="t-micro t-muted">404</p>
        <h1 className="t-title mt-4">Такого зала нет</h1>
        <p className="t-read t-muted mt-4">
          Страница не найдена. Возможно, ссылка устарела — вернитесь ко входу.
        </p>
        <Link href="/ru" className="pill mt-8 inline-flex">
          На главную
        </Link>
      </div>
    </main>
  );
}
