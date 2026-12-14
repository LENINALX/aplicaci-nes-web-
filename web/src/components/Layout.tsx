import { NavLink, Outlet, useNavigate } from 'react-router';
import type { Role } from '../api/types';
import { useAuth } from '../auth/useAuth';

interface ItemMenu {
  to: string;
  label: string;
  /** Si se indica, el enlace solo aparece para esos roles. */
  roles?: Role[];
}

// Los listados generales son solo para admin (matriz de roles de la etapa 3).
// El rol user ve accesos directos para registrar sus propios datos.
const MENU: ItemMenu[] = [
  { to: '/', label: 'Inicio' },
  { to: '/ordenes', label: 'Órdenes', roles: ['admin'] },
  { to: '/clientes', label: 'Clientes', roles: ['admin'] },
  { to: '/vehiculos', label: 'Vehículos', roles: ['admin'] },
  { to: '/ordenes/nueva', label: 'Nueva orden', roles: ['user'] },
  { to: '/clientes/nuevo', label: 'Nuevo cliente', roles: ['user'] },
];

/** Estructura de las páginas privadas: barra superior con menú y sesión. */
export function Layout() {
  const { user, hasRole, logout } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <header className="barra">
        <span className="marca">AutoBodyOps</span>
        <nav aria-label="Principal">
          {MENU.filter((item) => !item.roles || hasRole(...item.roles)).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sesion">
          <span>
            {user?.nombre} <span className="rol">{user?.role}</span>
          </span>
          <button type="button" className="boton boton-secundario" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}
