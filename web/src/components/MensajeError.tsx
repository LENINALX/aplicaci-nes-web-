import { describeError } from '../api/errors';

interface Props {
  error: unknown;
  /** Acción opcional, por ejemplo "Reintentar". */
  onRetry?: () => void;
}

/**
 * Muestra cualquier error de la API de forma comprensible.
 * 400 → lista de validaciones · 401 → sesión · 403 → permisos · 404 → no existe.
 */
export function MensajeError({ error, onRetry }: Props) {
  if (!error) return null;
  const { title, details } = describeError(error);
  return (
    <div className="alerta alerta-error" role="alert">
      <p className="alerta-titulo">{title}</p>
      {details.length > 0 && (
        <ul>
          {details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {onRetry && (
        <button type="button" className="boton boton-secundario" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  );
}
