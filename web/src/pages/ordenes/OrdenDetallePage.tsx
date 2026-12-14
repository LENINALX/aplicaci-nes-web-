import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { errorDeDetalle } from '../../api/formErrors';
import { ordenesApi } from '../../api/ordenes';
import { useAuth } from '../../auth/useAuth';
import { BotonEliminar } from '../../components/BotonEliminar';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';
import { ETIQUETA_ESTADO, ETIQUETA_SERVICIO } from '../../types';
import { formatoDinero } from './formato';

/** GET /ordenes/:id con acciones de editar y eliminar (DELETE /ordenes/:id). */
export function OrdenDetallePage() {
  const { id = '' } = useParams();
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const { data: orden, error, cargando } = useCarga((signal) => ordenesApi.obtener(id, signal), [id]);
  const [errorAccion, setErrorAccion] = useState<unknown>(null);

  if (cargando) return <Cargando />;
  if (error || !orden) {
    return (
      <section>
        <h1>Detalle de orden</h1>
        <MensajeError error={errorDeDetalle(error)} />
        <Link to={hasRole('admin') ? '/ordenes' : '/'}>Volver</Link>
      </section>
    );
  }

  const eliminar = async () => {
    setErrorAccion(null);
    try {
      await ordenesApi.eliminar(orden.id);
      navigate(hasRole('admin') ? '/ordenes' : '/', { replace: true });
    } catch (err) {
      setErrorAccion(err); // 403 si no es el propietario ni admin
    }
  };

  const esPropia = orden.ownerId === user?.id;

  return (
    <section>
      <div className="encabezado">
        <h1>Orden {orden.codigo}</h1>
        <span className={`estado estado-${orden.estado.toLowerCase()}`}>{ETIQUETA_ESTADO[orden.estado]}</span>
      </div>

      <MensajeError error={errorAccion} />

      <div className="tarjeta">
        <dl className="datos">
          <dt>Vehículo</dt>
          <dd>
            {orden.placaVehiculo} · {orden.marca} {orden.modelo} ({orden.anio})
          </dd>
          <dt>Cliente</dt>
          <dd>
            {orden.nombreCliente} · {orden.telefonoCliente}
          </dd>
          <dt>Servicio</dt>
          <dd>{ETIQUETA_SERVICIO[orden.tipoServicio]}</dd>
          <dt>Daño</dt>
          <dd>{orden.descripcionDanio}</dd>
          <dt>Costo estimado</dt>
          <dd>{formatoDinero(orden.costoEstimado)}</dd>
          <dt>Ingreso</dt>
          <dd>{orden.fechaIngreso}</dd>
          <dt>Entrega estimada</dt>
          <dd>{orden.fechaEstimadaEntrega ?? '—'}</dd>
          <dt>Notas</dt>
          <dd>{orden.notas || '—'}</dd>
          <dt>Propietario</dt>
          <dd>{esPropia ? 'Tú' : 'Otro usuario'}</dd>
        </dl>
      </div>

      <div className="acciones">
        <Link className="boton" to={`/ordenes/${orden.id}/editar`}>
          Editar
        </Link>
        <BotonEliminar onConfirmar={eliminar} />
        {hasRole('admin') && (
          <Link className="boton boton-secundario" to="/ordenes">
            Volver al listado
          </Link>
        )}
      </div>
    </section>
  );
}
