import 'server-only';
import { apiBaseUrl, gqlFetch } from './gql/client';
import { CARD_STATS_QUERY, CV_PAGE_QUERY } from './gql/queries';
import type { CvPageQuery } from './gql/generated/graphql';
import { toApiLocale, type Locale } from './i18n/dictionary';

/**
 * Контент визитки меняется редко, поэтому страница рендерится один раз и живёт
 * пять минут. Счётчики обновляются чаще — у них своё, более короткое окно.
 */
const CONTENT_TTL_SECONDS = 300;
const STATS_TTL_SECONDS = 60;

export type Cv = CvPageQuery['cv'];

export async function getCv(locale: Locale): Promise<Cv> {
  const data = await gqlFetch(
    CV_PAGE_QUERY,
    { locale: toApiLocale(locale) },
    { revalidate: CONTENT_TTL_SECONDS, tags: ['cv', `cv:${locale}`] },
  );

  return data.cv;
}

export async function getSaveCount(): Promise<number> {
  try {
    const data = await gqlFetch(CARD_STATS_QUERY, {}, { revalidate: STATS_TTL_SECONDS });
    return data.cardStats.vcardDownloads;
  } catch {
    // Счётчик — украшение. Если он недоступен, страница обязана открыться.
    return 0;
  }
}

/**
 * QR приезжает с API готовой разметкой и встраивается в HTML.
 *
 * Вариант с <img src="…/qr.svg"> стоил бы лишнего запроса на каждой загрузке
 * ради картинки, которая меняется раз в никогда, — и оставлял бы дыру в вёрстке,
 * пока она едет.
 */
export async function getQrSvg(locale: Locale): Promise<string | null> {
  try {
    const response = await fetch(`${apiBaseUrl()}/card/qr.svg?locale=${locale}&utm_source=site`, {
      next: { revalidate: 3600, tags: ['qr'] },
    });

    if (!response.ok) return null;

    const svg = await response.text();
    return svg.startsWith('<svg') ? svg : null;
  } catch {
    return null;
  }
}
