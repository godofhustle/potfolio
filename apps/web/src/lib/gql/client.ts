import type { TypedDocumentString } from './generated/graphql';

/**
 * Минимальный GraphQL-клиент поверх fetch.
 *
 * Apollo Client сюда не завезён намеренно: витрина читает данные в серверных
 * компонентах, а единственная мутация живёт в одной форме. Кэш, нормализация и
 * подписки не нужны — а 40 КБ рантайма в бандле визитки нужны ещё меньше.
 * Взамен получаем родной кэш Next.js: revalidate и теги работают из коробки.
 */

/** В контейнере сервер Next.js ходит в API по имени сервиса, браузер — по публичному адресу. */
const SERVER_ENDPOINT =
  process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const BROWSER_ENDPOINT = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export const apiBaseUrl = (): string =>
  typeof window === 'undefined' ? SERVER_ENDPOINT : BROWSER_ENDPOINT;

export interface GraphQLResponseError {
  message: string;
  path?: readonly (string | number)[];
  extensions?: {
    code?: string;
    fieldErrors?: Record<string, string[]>;
  };
}

/**
 * Ошибка GraphQL, разобранная до того вида, в котором она нужна интерфейсу:
 * `fieldErrors` уходит прямо в подсветку инпутов, `code` — в выбор текста.
 */
export class GraphQLRequestError extends Error {
  readonly code: string;
  readonly fieldErrors: Record<string, string[]>;

  constructor(errors: readonly GraphQLResponseError[]) {
    const [first] = errors;
    super(first?.message ?? 'Запрос не выполнен.');
    this.name = 'GraphQLRequestError';
    this.code = first?.extensions?.code ?? 'UNKNOWN';
    this.fieldErrors = first?.extensions?.fieldErrors ?? {};
  }
}

export interface GqlFetchOptions {
  /** Секунды жизни кэша Next.js. `false` — не кэшировать. */
  revalidate?: number | false;
  tags?: string[];
  signal?: AbortSignal;
}

export async function gqlFetch<TResult, TVariables>(
  document: TypedDocumentString<TResult, TVariables>,
  variables?: TVariables,
  options: GqlFetchOptions = {},
): Promise<TResult> {
  const { revalidate = 300, tags, signal } = options;

  const response = await fetch(`${apiBaseUrl()}/graphql`, {
    method: 'POST',
    headers: {
      // Не только сериализация: Apollo 5 c csrfPrevention принимает мутации
      // лишь с «непростым» Content-Type — это и отсекает CSRF через форму.
      'Content-Type': 'application/json',
      Accept: 'application/graphql-response+json, application/json',
    },
    body: JSON.stringify({ query: document.toString(), variables: variables ?? {} }),
    signal,
    ...(revalidate === false ? { cache: 'no-store' as const } : { next: { revalidate, tags } }),
  });

  if (!response.ok && response.status >= 500) {
    throw new Error(`API ответил ${response.status} ${response.statusText}`);
  }

  const payload = (await response.json()) as {
    data?: TResult;
    errors?: GraphQLResponseError[];
  };

  if (payload.errors?.length) {
    throw new GraphQLRequestError(payload.errors);
  }

  if (!payload.data) {
    throw new Error('API вернул пустой ответ.');
  }

  return payload.data;
}
