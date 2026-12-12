import { useCallback, useEffect, useEffectEvent, useState } from 'react';

interface Resultado<T> {
  clave: string;
  data: T | null;
  error: unknown;
}

/**
 * Ejecuta una consulta a la API al montar el componente y cada vez que cambian
 * `deps`. Cancela la petición anterior con AbortController y expone `recargar`.
 */
export function useCarga<T>(consulta: (signal: AbortSignal) => Promise<T>, deps: unknown[]) {
  const [version, setVersion] = useState(0);
  const clave = JSON.stringify([...deps, version]);
  const [res, setRes] = useState<Resultado<T> | null>(null);
  const ejecutar = useEffectEvent((signal: AbortSignal) => consulta(signal));

  useEffect(() => {
    const ctrl = new AbortController();
    ejecutar(ctrl.signal)
      .then((data) => setRes({ clave, data, error: null }))
      .catch((error: unknown) => {
        if (!ctrl.signal.aborted) setRes({ clave, data: null, error });
      });
    return () => ctrl.abort();
  }, [clave]);

  const cargando = res?.clave !== clave;
  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return {
    data: res?.data ?? null,
    error: cargando ? null : res.error,
    cargando,
    recargar,
  };
}
