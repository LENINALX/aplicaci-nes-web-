import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { clientesApi } from '../../api/clientes';
import { ApiError } from '../../api/errors';
import { errorDeDetalle } from '../../api/formErrors';
import { useAuth } from '../../auth/useAuth';
import { BotonEliminar } from '../../components/BotonEliminar';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';

/** GET /clientes/:id y GET /clientes/:id/vehiculos, con editar y eliminar. */
export function ClienteDetallePage() {
  const { id = '' } = useParams();
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const { data, error, cargando } = useCarga(
    async (signal) => {
      const [cliente, vehiculos] = await Promise.all([
        clientesApi.obtener(id, signal),
        clientesApi.vehiculos(id, signal),
      ]);
      return { cliente, vehiculos };
    },
    [id],
  );
  const [errorAccion, setErrorAccion] = useState<unknown>(null);
  const volver = hasRole('admin') ? '/clientes' : '/';

  if (cargando) return <Cargando />;
  if (error || !data) {
    return (
      <section>
        <h1>Detalle de cliente</h1>
        <MensajeError error={errorDeDetalle(error)} />
        <Link to={volver}>Volver</Link>
      </section>
    );
  }
  const { cliente, vehiculos } = data;

  const eliminar = async () => {
    setErrorAccion(null);
    try {
      await clientesApi.eliminar(cliente.id);
      navigate(volver, { replace: true });
    } catch (err) {
      setErrorAccion(err);
    }
  };

  const conflicto = errorAccion instanceof ApiError && errorAccion.status === 409;

  return (
    <section>
      <h1>{cliente.nombreCompleto}</h1>

      {conflicto ? (
        <div className="alerta alerta-error" role="alert">
          <p className="alerta-titulo">No se puede eliminar el cliente porque tiene vehículos registrados.</p>
          <p>Elimina o reasigna primero sus {vehiculos.length} vehículo(s).</p>
        </div>
      ) : (
        <MensajeError error={errorAccion} />
      )}

      <div className="tarjeta">
        <dl className="datos">
          <dt>Teléfono</dt>
          <dd>{cliente.telefono}</dd>
          <dt>Correo</dt>
          <dd>{cliente.email ?? '—'}</dd>
        </dl>
      </div>

      <div className="acciones">
        <Link className="boton" to={`/clientes/${cliente.id}/editar`}>
          Editar
        </Link>
        <BotonEliminar onConfirmar={eliminar} />
      </div>

      <div className="encabezado">
        <h2>Vehículos del cliente</h2>
        <Link className="boton boton-secundario" to={`/vehiculos/nuevo?clienteId=${cliente.id}`}>
          Registrar vehículo
        </Link>
      </div>
      {vehiculos.length === 0 ? (
        <p className="ayuda">Este cliente no tiene vehículos registrados.</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr>
              <th>Placa</th>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Año</th>
            </tr>
          </thead>
          <tbody>
            {vehiculos.map((v) => (
              <tr key={v.id}>
                <td>
                  <Link to={`/vehiculos/${v.id}`}>{v.placa}</Link>
                </td>
                <td>{v.marca}</td>
                <td>{v.modelo}</td>
                <td>{v.anio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
