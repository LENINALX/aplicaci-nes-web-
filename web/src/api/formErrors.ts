import { ApiError } from './errors';

/**
 * Al abrir un detalle, un id con formato inválido responde 400 (ParseUUIDPipe).
 * Para el usuario es lo mismo que un id inexistente, así que se muestra como 404.
 */
export function errorDeDetalle(error: unknown): unknown {
  return error instanceof ApiError && error.status === 400 ? new ApiError(404, [], 'Not Found') : error;
}

/**
 * Agrupa los mensajes de un 400 por campo. class-validator empieza cada mensaje
 * con el nombre de la propiedad ("anio must not be less than 1950"), así que se
 * usa la primera palabra para ubicarlo junto al campo del formulario.
 */
export function erroresPorCampo(error: unknown): Record<string, string[]> {
  if (!(error instanceof ApiError) || error.status !== 400) return {};
  const res: Record<string, string[]> = {};
  for (const msg of error.messages) {
    const campo = msg.match(/^(?:property )?(\w+)/)?.[1];
    if (campo) (res[campo] ??= []).push(msg);
  }
  return res;
}
