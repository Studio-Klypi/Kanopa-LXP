import { App } from '@kanopa/types';

interface Options {
  body?: Record<string, unknown>;
  query?: Record<string, unknown>;
  headers?: Record<string, string | number>;
  signal?: AbortSignal;
}

export default function useApiOptions(options?: Options) {
  const alias = useSubdomain().value;

  return {
    credentials: 'include' as RequestCredentials,
    headers: {
      ...(options?.headers || {}),
      'x-app': App.Builder,
      ...(alias && { 'x-organization': alias }),
    },
    ...(options?.query && { query: options.query }),
    ...(options?.body && { body: options.body }),
    ...(options?.signal && { signal: options.signal }),
  };
}
