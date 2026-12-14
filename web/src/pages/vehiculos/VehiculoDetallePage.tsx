import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { errorDeDetalle } from '../../api/formErrors';
import { vehiculosApi } from '../../api/vehiculos';
import { useAuth } from '../../auth/useAuth';
import { BotonEliminar } from '../../components/BotonEliminar';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';

/** GET /vehiculos/:id con editar y eliminar. */
export function VehiculoDetallePage() {
  const { id = '' } = useParams();
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const { data: vehiculo, error, cargando } = useCarga((signal) => vehiculosApi.obtener(id, signal), [id]);
  const [errorAccion, setErrorAccion] = useState<unknown>(null);

  if (cargando) return <Cargando />;
  if (error || !vehiculo) {
    return (
      <section>
        <h1>Detalle de vehículo</h1>
        <MensajeError error={errorDeDetalle(error)} />
        <Link to={hasRole('admin') ? '/vehiculos' : '/'}>Volver</Link>
      </section>
    );
  }

  const eliminar = async () => {
    setErrorAccion(null);
    try {
      await vehiculosApi.eliminar(vehiculo.id);
      navigate(vehiculo.cliente ? `/clientes/${vehiculo.cliente.id}` : '/', { replace: true });
    } catch (err) {
      setErrorAccion(err);
    }
  };

  return (
    <section>
      <h1>Vehículo {vehiculo.placa}</h1>
      <MensajeError error={errorAccion} />
      <div className="tarjeta">
        <dl className="datos">
          <dt>Marca</dt>
          <dd>{vehiculo.marca}</dd>
          <dt>Modelo</dt>
          <dd>{vehiculo.modelo}</dd>
          <dt>Año</dt>
          <dd>{vehiculo.anio}</dd>
          <dt>Cliente</dt>
          <dd>
            {vehiculo.cliente ? (
              <Link to={`/clientes/${vehiculo.cliente.id}`}>{vehiculo.cliente.nombreCompleto}</Link>
            ) : (
              '—'
            )}
          </dd>
        </dl>
      </div>
      <div className="acciones">
        <Link className="boton" to={`/vehiculos/${vehiculo.id}/editar`}>
          Editar
        </Link>
        <BotonEliminar onConfirmar={eliminar} />
      </div>
    </section>
  );
}
