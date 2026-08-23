import type { MetadataRoute } from 'next';

/**
 * Визитку осмысленно добавить на домашний экран телефона: тогда она
 * открывается в один тап на встрече, без поиска ссылки в переписке.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Александр Лукин — Full-Stack разработчик',
    short_name: 'Лукин',
    description: 'Цифровая визитка: контакты, проекты, резюме.',
    start_url: '/',
    display: 'standalone',
    background_color: '#c4c3b6',
    theme_color: '#c4c3b6',
    icons: [{ src: '/icon', sizes: '512x512', type: 'image/png' }],
  };
}
