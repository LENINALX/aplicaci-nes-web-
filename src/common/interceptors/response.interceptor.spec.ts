import { CallHandler, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { lastValueFrom, of } from 'rxjs';
import { ResponseInterceptor } from './response.interceptor';

describe('ResponseInterceptor', () => {
  const context = { getHandler: () => () => undefined, getClass: () => class {} } as unknown as ExecutionContext;
  const handler = (value: unknown): CallHandler => ({ handle: () => of(value) });

  it('envuelve la respuesta en { data, message } con el mensaje del endpoint', async () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue('Orden creada') } as unknown as Reflector;
    const interceptor = new ResponseInterceptor(reflector);

    const result = await lastValueFrom(interceptor.intercept(context, handler({ id: '1' })));

    expect(result).toEqual({ data: { id: '1' }, message: 'Orden creada' });
  });

  it('no anida los listados paginados y usa OK por defecto', async () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as unknown as Reflector;
    const interceptor = new ResponseInterceptor(reflector);
    const page = { data: [], meta: { totalItems: 0, totalPages: 0, page: 1, limit: 10 } };

    const result = await lastValueFrom(interceptor.intercept(context, handler(page)));

    expect(result).toEqual({ ...page, message: 'OK' });
  });
});
