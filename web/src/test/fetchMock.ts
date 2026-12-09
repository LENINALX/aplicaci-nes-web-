import { vi } from 'vitest';

export interface MockRoute {
  method?: string;
  path: string;
  status: number;
  body?: unknown;
}

/** Reemplaza fetch por respuestas fijas según método y ruta. */
export function mockFetch(routes: MockRoute[]) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input));
    const method = init?.method ?? 'GET';
    const route = routes.find((r) => r.path === url.pathname && (r.method ?? 'GET') === method);
    if (!route) throw new TypeError(`Sin respuesta simulada para ${method} ${url.pathname}`);
    const body = route.body === undefined ? null : JSON.stringify(route.body);
    return new Response(route.status === 204 ? null : body, {
      status: route.status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
}

export const errorBody = (statusCode: number, message: string | string[], error: string) => ({
  statusCode,
  message,
  error,
  path: '/x',
  timestamp: new Date().toISOString(),
});
