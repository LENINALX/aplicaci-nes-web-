import { Link } from 'react-router';
import { useAuth } from '../auth/useAuth';

export function InicioPage() {
  const { user, hasRole } = useAuth();
  if (!user) return null;

  return (
    <section>
      <h1>Hola, {user.nombre}</h1>
      <div className="tarjeta">
        <dl className="datos">
          <dt>Correo</dt>
          <dd>{user.email}</dd>
          <dt>Rol</dt>
          <dd>{user.role === 'admin' ? 'Administrador (admin)' : 'Usuario operativo (user)'}</dd>
        </dl>
      </div>
      {hasRole('admin') ? (
        <p>
          Como administrador puedes consultar los listados generales de{' '}
          <Link to="/ordenes">órdenes</Link>, <Link to="/clientes">clientes</Link> y{' '}
          <Link to="/vehiculos">vehículos</Link>.
        </p>
      ) : (
        <p>
          Como usuario operativo puedes registrar órdenes, clientes y vehículos, y modificar los que
          creaste. Los listados generales están reservados al administrador.
        </p>
      )}
    </section>
  );
}
