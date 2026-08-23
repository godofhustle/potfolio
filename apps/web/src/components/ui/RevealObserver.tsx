'use client';

import { useEffect } from 'react';

/**
 * Появление блоков при прокрутке.
 *
 * Без библиотеки анимаций: IntersectionObserver плюс два CSS-класса. Флаг
 * data-reveal-ready ставит встроенный скрипт до отрисовки, здесь мы только
 * подписываемся. Если наблюдателя нет или пользователь просил меньше движения,
 * флаг снимается — и всё содержимое просто остаётся на месте.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;

    if (typeof IntersectionObserver === 'undefined') {
      root.removeAttribute('data-reveal-ready');
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.removeAttribute('data-reveal-ready');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = 'true';
          observer.unobserve(entry.target);
        }
      },
      // Небольшой отрицательный отступ снизу: блок проявляется, когда он
      // действительно вошёл в кадр, а не касается его нижним краем.
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    elements.forEach((element, index) => {
      // Лёгкая каскадность внутри одного экрана — без индивидуальных задержек в разметке.
      element.style.transitionDelay = `${Math.min(index % 6, 5) * 55}ms`;
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
