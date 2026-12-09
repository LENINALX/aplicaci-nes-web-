import { API_URL } from '../config';
import { ApiError, toApiError } from './errors';
import type { ApiResult, PaginationMeta } from './types';

/**
 * Cliente HTTP centralizado (Fetch API).
 *
 * Todas las pantallas deben usar `http.get/post/patch/delete`; ningún
 * componente llama a fetch directamente. Este módulo:
 * - antepone la URL base (VITE_API_URL),
 * - agrega Authorization: Bearer <token> cuando hay sesión,
 * - desempaqueta { data, meta, message } de las respuestas exitosas,
 * - convierte los errores { statusCode, message, ... } en ApiError,
 * - avisa al AuthContext cuando una petición autenticada recibe 401.
 */

type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions {
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
  /** false para no enviar el token (login, registro). Por defecto true. */
  auth?: boolean;
}

let getToken: () => string | null = () => null;
let onUnauthorized: () => void = () => {};

/** Lo configura AuthContext para que el cliente conozca la sesión actual. */
export function configureHttp(options: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void {
  getToken = options.getToken;
  onUnauthorized = options.onUnauthorized;
}

export function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseBody(res: Response): Promise<unknown> {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function request<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  const { body, query, signal, auth = true } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(0, [], 'Network Error');
  }

  const payload = await parseBody(res);

  if (!res.ok) {
    // Solo se cierra la sesión si se envió un token y la API lo rechazó;
    // un 401 del login (credenciales incorrectas) no debe disparar esto.
    if (res.status === 401 && token) onUnauthorized();
    throw toApiError(res.status, payload);
  }

  if (payload && typeof payload === 'object' && 'data' in payload) {
    const env = payload as { data: T; meta?: PaginationMeta; message?: string };
    return { data: env.data, meta: env.meta, message: env.message };
  }
  return { data: payload as T };
}

export const http = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'body'>) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) =>
    request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body'>) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T = null>(path: string, options?: Omit<RequestOptions, 'body'>) =>
    request<T>('DELETE', path, options),
};
