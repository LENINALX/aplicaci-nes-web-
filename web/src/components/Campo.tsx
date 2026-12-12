import { cloneElement, useId } from 'react';
import type { ReactElement } from 'react';

interface Props {
  label: string;
  /** Mensajes de validación de la API para este campo. */
  errores?: string[];
  /** Un único input, select o textarea. */
  children: ReactElement<Record<string, unknown>>;
}

/** Etiqueta + control del formulario + mensajes 400 del campo (enlazados con aria-describedby). */
export function Campo({ label, errores, children }: Props) {
  const id = useId();
  const invalido = Boolean(errores?.length);
  return (
    <div className={invalido ? 'campo campo-invalido' : 'campo'}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        'aria-invalid': invalido || undefined,
        'aria-describedby': invalido ? `${id}-error` : undefined,
      })}
      {invalido && (
        <small id={`${id}-error`} className="campo-error">
          {errores!.join(' · ')}
        </small>
      )}
    </div>
  );
}
