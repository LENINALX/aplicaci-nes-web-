import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { Cargando } from '../components/Cargando';

/** Solo deja pasar a usuarios autenticados; si no, redirige a /login. */
export function RutaProtegida() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'checking') return <Cargando texto="Verificando sesión…" />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}
