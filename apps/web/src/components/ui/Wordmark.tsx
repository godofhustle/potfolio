'use client';

import { useEffect, useRef } from 'react';

/**
 * Имя во всю стену.
 *
 * Единственный по-настоящему громкий элемент страницы — и потому единственный,
 * которому позволено выйти за поля. Кегль привязан к ширине окна, а не к пикселям:
 * на любом экране слово упирается в края, как надпись на фасаде, и обрезается.
 *
 * При прокрутке буквы уезжают на несколько процентов — ровно настолько, чтобы
 * стена ощущалась плоскостью, по которой движется взгляд. Слушатель пассивный
 * и работает через requestAnimationFrame; при prefers-reduced-motion его нет вовсе.
 */
export function Wordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const progress = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
      node.style.transform = `translate3d(${(-progress * 3.5).toFixed(2)}%, 0, 0)`;
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hero-wordmark relative w-full select-none overflow-hidden" aria-hidden>
      <div
        ref={ref}
        className="t-wordmark whitespace-nowrap text-center"
        style={{
          // 26vw × ~3.6em ширины пятибуквенного слова ≈ 94vw: слово всегда
          // почти во всю ширину, а на узких экранах уходит под обрез.
          fontSize: 'clamp(3.5rem, 26vw, 374px)',
          marginInline: 'calc(var(--spacing-gutter) * -1)',
          marginBottom: '-0.14em',
          willChange: 'transform',
        }}
      >
        {text}
      </div>
    </div>
  );
}
