import { Outlet } from 'react-router';
import type { Role } from '../api/types';
import { useAuth } from '../auth/useAuth';
import { MensajeError } from '../components/MensajeError';
import { ApiError } from '../api/errors';

/**
 * Restringe un grupo de rutas a ciertos roles. Debe ir dentro de RutaProtegida.
 * Ejemplo: <Route element={<RutaPorRol roles={['admin']} />}>…</Route>
 *
 * Es solo una ayuda de interfaz: la API vuelve a validar el rol y responde 403.
 */
export function RutaPorRol({ roles }: { roles: Role[] }) {
  const { hasRole } = useAuth();
  if (!hasRole(...roles)) {
    return <MensajeError error={new ApiError(403, [], 'Forbidden')} />;
  }
  return <Outlet />;
}
