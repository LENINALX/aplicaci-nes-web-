import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ordenesApi } from '../../api/ordenes';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { Paginacion } from '../../components/Paginacion';
import { useCarga } from '../../hooks/useCarga';
import {
  ESTADOS_ORDEN,
  ETIQUETA_ESTADO,
  ETIQUETA_SERVICIO,
  TIPOS_SERVICIO,
} from '../../types';
import type { EstadoOrden, OrdenesSortBy, SortOrder, TipoServicio } from '../../types';
import { formatoDinero } from './formato';

const LIMIT = 10;

/** GET /ordenes (solo admin): tabla con búsqueda, filtros, orden y paginación. */
export function OrdenesListaPage() {
  // Los filtros se leen de la URL al entrar (así se conservan al volver de un
  // detalle) y se guardan en estado; el estado encola bien los cambios seguidos.
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => ({
    page: Number(params.get('page') ?? 1),
    limit: LIMIT,
    q: params.get('q') ?? '',
    estado: (params.get('estado') ?? '') as EstadoOrden | '',
    tipoServicio: (params.get('tipoServicio') ?? '') as TipoServicio | '',
    sortBy: (params.get('sortBy') ?? 'createdAt') as OrdenesSortBy,
    sortOrder: (params.get('sortOrder') ?? 'DESC') as SortOrder,
  }));
  const [texto, setTexto] = useState(query.q);

  useEffect(() => {
    const url = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v !== '' && k !== 'limit') url.set(k, String(v));
    setParams(url, { replace: true });
  }, [query, setParams]);

  const { data, error, cargando, recargar } = useCarga(
    (signal) => ordenesApi.listar(query, signal),
    [query],
  );

  /** Cambia filtros; cualquier cambio que no sea de página vuelve a la página 1. */
  const cambiar = (cambios: Partial<typeof query>) =>
    setQuery((prev) => ({ ...prev, page: 1, ...cambios }));

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    cambiar({ q: texto.trim() });
  };

  return (
    <section>
      <div className="encabezado">
        <h1>Órdenes de reparación</h1>
        <Link className="boton" to="/ordenes/nueva">
          Nueva orden
        </Link>
      </div>

      <form className="filtros" onSubmit={buscar} role="search">
        <input
          type="search"
          aria-label="Buscar"
          placeholder="Código, placa, marca, cliente…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <button type="submit" className="boton">
          Buscar
        </button>
        <select aria-label="Estado" value={query.estado} onChange={(e) => cambiar({ estado: e.target.value as EstadoOrden | '' })}>
          <option value="">Todos los estados</option>
          {ESTADOS_ORDEN.map((e) => (
            <option key={e} value={e}>
              {ETIQUETA_ESTADO[e]}
            </option>
          ))}
        </select>
        <select
          aria-label="Tipo de servicio"
          value={query.tipoServicio}
          onChange={(e) => cambiar({ tipoServicio: e.target.value as TipoServicio | '' })}
        >
          <option value="">Todos los servicios</option>
          {TIPOS_SERVICIO.map((t) => (
            <option key={t} value={t}>
              {ETIQUETA_SERVICIO[t]}
            </option>
          ))}
        </select>
        <select aria-label="Ordenar por" value={query.sortBy} onChange={(e) => cambiar({ sortBy: e.target.value as OrdenesSortBy })}>
          <option value="createdAt">Fecha de registro</option>
          <option value="fechaIngreso">Fecha de ingreso</option>
          <option value="codigo">Código</option>
          <option value="costoEstimado">Costo estimado</option>
        </select>
        <select
          aria-label="Dirección"
          value={query.sortOrder}
          onChange={(e) => cambiar({ sortOrder: e.target.value as SortOrder })}
        >
          <option value="DESC">Descendente</option>
          <option value="ASC">Ascendente</option>
        </select>
      </form>

      <MensajeError error={error} onRetry={recargar} />
      {cargando && <Cargando />}

      {data && !cargando && (
        <>
          {data.data.length === 0 ? (
            <p className="ayuda">No hay órdenes que coincidan con la búsqueda.</p>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Placa</th>
                    <th>Vehículo</th>
                    <th>Cliente</th>
                    <th>Servicio</th>
                    <th>Estado</th>
                    <th>Costo</th>
                    <th>Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link to={`/ordenes/${o.id}`}>{o.codigo}</Link>
                      </td>
                      <td>{o.placaVehiculo}</td>
                      <td>
                        {o.marca} {o.modelo} ({o.anio})
                      </td>
                      <td>{o.nombreCliente}</td>
                      <td>{ETIQUETA_SERVICIO[o.tipoServicio]}</td>
                      <td>
                        <span className={`estado estado-${o.estado.toLowerCase()}`}>{ETIQUETA_ESTADO[o.estado]}</span>
                      </td>
                      <td>{formatoDinero(o.costoEstimado)}</td>
                      <td>{o.fechaIngreso}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Paginacion meta={data.meta} onPagina={(page) => cambiar({ page })} />
        </>
      )}
    </section>
  );
}
