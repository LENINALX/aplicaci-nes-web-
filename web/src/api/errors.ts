/**
 * Error normalizado de la API.
 *
 * La API devuelve todos los errores con el formato
 * { statusCode, message, error, path, timestamp }, donde `message` puede ser
 * un texto o una lista (errores de validación de class-validator).
 * Los fallos de red (API apagada, CORS, sin conexión) usan status 0.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];
  readonly error: string;
  readonly path?: string;

  constructor(status: number, messages: string[], error: string, path?: string) {
    super(messages[0] ?? error);
    this.name = 'ApiError';
    this.status = status;
    this.messages = messages;
    this.error = error;
    this.path = path;
  }
}

export interface ErrorDescription {
  title: string;
  /** Detalles concretos, por ejemplo cada mensaje de validación de un 400. */
  details: string[];
}

const TITLES: Record<number, string> = {
  0: 'No se pudo conectar con el servidor. Verifica que la API esté en ejecución y tu conexión a Internet.',
  400: 'Los datos enviados no son válidos. Revisa los campos indicados.',
  401: 'Tu sesión no es válida o expiró. Inicia sesión nuevamente.',
  403: 'Tu rol no tiene permiso para realizar esta acción.',
  404: 'El recurso solicitado no existe o fue eliminado.',
  409: 'La operación entra en conflicto con datos existentes.',
};

/** Traduce cualquier error a un mensaje comprensible para el usuario. */
export function describeError(err: unknown): ErrorDescription {
  if (err instanceof ApiError) {
    const title =
      TITLES[err.status] ??
      (err.status >= 500
        ? 'Ocurrió un error en el servidor. Intenta de nuevo más tarde.'
        : 'No se pudo completar la solicitud.');
    // En 400 y 409 el detalle de la API es útil; en el resto basta el título.
    const details = err.status === 400 || err.status === 409 ? err.messages : [];
    return { title, details };
  }
  return { title: 'Ocurrió un error inesperado.', details: [] };
}

/** Convierte el cuerpo de error de la API (o lo que llegue) en un ApiError. */
export function toApiError(status: number, body: unknown): ApiError {
  if (body && typeof body === 'object') {
    const b = body as { message?: unknown; error?: unknown; path?: unknown };
    const raw = b.message;
    const messages = Array.isArray(raw)
      ? raw.map(String)
      : typeof raw === 'string'
        ? [raw]
        : [];
    const error = typeof b.error === 'string' ? b.error : `HTTP ${status}`;
    const path = typeof b.path === 'string' ? b.path : undefined;
    return new ApiError(status, messages, error, path);
  }
  return new ApiError(status, [], `HTTP ${status}`);
}
