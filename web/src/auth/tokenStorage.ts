/**
 * Persistencia del token en localStorage para conservar la sesión al recargar.
 * Se envuelve en try/catch porque el almacenamiento puede estar bloqueado
 * (modo privado, políticas del navegador); en ese caso la sesión dura
 * solo mientras la pestaña esté abierta.
 */
const KEY = 'autobodyops.token';

export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(token: string): void {
    try {
      localStorage.setItem(KEY, token);
    } catch {
      /* almacenamiento no disponible */
    }
  },
  clear(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* almacenamiento no disponible */
    }
  },
};
