import { beforeEach, describe, expect, it, vi } from 'vitest';
import { errorBody, mockFetch } from '../test/fetchMock';
import { ApiError, describeError } from './errors';
import { buildUrl, configureHttp, http } from './http';

describe('cliente HTTP centralizado', () => {
  const onUnauthorized = vi.fn();

  beforeEach(() => {
    onUnauthorized.mockReset();
    configureHttp({ getToken: () => 'token-123', onUnauthorized });
  });

  it('antepone la URL base y omite parámetros vacíos', () => {
    expect(buildUrl('/ordenes', { page: 2, q: '', estado: undefined })).toBe('http://api.test/ordenes?page=2');
  });

  it('envía el token y desempaqueta { data, message }', async () => {
    const spy = mockFetch([{ path: '/auth/profile', status: 200, body: { data: { id: '1' }, message: 'OK' } }]);
    const res = await http.get<{ id: string }>('/auth/profile');
    expect(res).toEqual({ data: { id: '1' }, meta: undefined, message: 'OK' });
    const init = spy.mock.calls[0][1]!;
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token-123');
  });

  it('conserva meta en respuestas paginadas', async () => {
    const meta = { page: 1, limit: 10, totalItems: 1, totalPages: 1 };
    mockFetch([{ path: '/ordenes', status: 200, body: { data: [{ id: 'a' }], meta, message: 'OK' } }]);
    const res = await http.get('/ordenes');
    expect(res.meta).toEqual(meta);
  });

  it('no envía el token cuando auth es false', async () => {
    const spy = mockFetch([{ method: 'POST', path: '/auth/login', status: 200, body: { data: {} } }]);
    await http.post('/auth/login', { email: 'a@b.com' }, { auth: false });
    const init = spy.mock.calls[0][1]!;
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
    expect(init.body).toBe('{"email":"a@b.com"}');
  });

  it('acepta 204 sin cuerpo', async () => {
    mockFetch([{ method: 'DELETE', path: '/ordenes/1', status: 204 }]);
    await expect(http.delete('/ordenes/1')).resolves.toEqual({ data: null });
  });

  it('convierte un 400 en ApiError con la lista de validaciones', async () => {
    mockFetch([
      { method: 'POST', path: '/ordenes', status: 400, body: errorBody(400, ['marca should not be empty', 'anio must be an integer'], 'Bad Request') },
    ]);
    const err = await http.post('/ordenes', {}).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(describeError(err).details).toEqual(['marca should not be empty', 'anio must be an integer']);
  });

  it('avisa a la sesión cuando una petición con token recibe 401', async () => {
    mockFetch([{ path: '/auth/profile', status: 401, body: errorBody(401, 'Unauthorized', 'Unauthorized') }]);
    await expect(http.get('/auth/profile')).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('no cierra la sesión por un 401 de credenciales incorrectas en el login', async () => {
    mockFetch([{ method: 'POST', path: '/auth/login', status: 401, body: errorBody(401, 'Email o contraseña incorrectos.', 'Unauthorized') }]);
    await expect(http.post('/auth/login', {}, { auth: false })).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('traduce los fallos de red a status 0', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const err = await http.get('/ordenes').catch((e) => e);
    expect(err).toMatchObject({ status: 0 });
    expect(describeError(err).title).toMatch(/No se pudo conectar/);
  });
});

describe('describeError', () => {
  it.each([
    [401, /sesión/],
    [403, /permiso/],
    [404, /no existe/],
    [500, /servidor/],
  ])('da un mensaje comprensible para %i', (status, re) => {
    expect(describeError(new ApiError(status, ['detalle técnico'], 'X')).title).toMatch(re);
  });

  it('solo muestra el detalle de la API en 400 y 409', () => {
    expect(describeError(new ApiError(403, ['Forbidden resource'], 'Forbidden')).details).toEqual([]);
    expect(describeError(new ApiError(409, ['El cliente tiene vehículos'], 'Conflict')).details).toEqual([
      'El cliente tiene vehículos',
    ]);
  });
});
