import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, map } from 'rxjs';

export const RESPONSE_MESSAGE_KEY = 'response_message';

/** Mensaje por endpoint: @ResponseMessage('Orden creada'). Por defecto: 'OK'. */
export const ResponseMessage = (message: string) =>
  SetMetadata(RESPONSE_MESSAGE_KEY, message);

const isPaginated = (value: unknown): value is { data: unknown; meta: unknown } =>
  typeof value === 'object' && value !== null && 'data' in value && 'meta' in value;

/**
 * Responsabilidad única: dar formato común a las respuestas exitosas.
 * - Normal:   { data, message }
 * - Paginado: { data, meta, message }  (no se anida data.data)
 * Los errores no pasan por aquí: los formatea AllExceptionsFilter.
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const message =
      this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'OK';

    return next
      .handle()
      .pipe(
        map((result) =>
          isPaginated(result) ? { ...result, message } : { data: result ?? null, message },
        ),
      );
  }
}
