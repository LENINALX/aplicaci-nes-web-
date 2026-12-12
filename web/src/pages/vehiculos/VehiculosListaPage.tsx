import { useState } from 'react';
import { Link } from 'react-router';
import { vehiculosApi } from '../../api/vehiculos';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';

/** GET /vehiculos (solo admin). La API no pagina vehículos; el filtro es local. */
export function VehiculosListaPage() {
  const { data, error, cargando, recargar } = useCarga((signal) => vehiculosApi.listar(signal), []);
  const [filtro, setFiltro] = useState('');

  const f = filtro.trim().toLowerCase();
  const vehiculos = (data ?? []).filter(
    (v) =>
      !f ||
      [v.placa, v.marca, v.modelo, v.cliente?.nombreCompleto ?? ''].some((x) => x.toLowerCase().includes(f)),
  );

  return (
    <section>
      <div className="encabezado">
        <h1>Vehículos</h1>
        <Link className="boton" to="/vehiculos/nuevo">
          Nuevo vehículo
        </Link>
      </div>
      <div className="filtros">
        <input
          type="search"
          aria-label="Filtrar vehículos"
          placeholder="Placa, marca, modelo o cliente…"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
      </div>

      <MensajeError error={error} onRetry={recargar} />
      {cargando && <Cargando />}

      {data &&
        (vehiculos.length === 0 ? (
          <p className="ayuda">No hay vehículos para mostrar.</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Vehículo</th>
                  <th>Año</th>
                  <th>Cliente</th>
                </tr>
              </thead>
              <tbody>
                {vehiculos.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <Link to={`/vehiculos/${v.id}`}>{v.placa}</Link>
                    </td>
                    <td>
                      {v.marca} {v.modelo}
                    </td>
                    <td>{v.anio}</td>
                    <td>
                      {v.cliente ? <Link to={`/clientes/${v.cliente.id}`}>{v.cliente.nombreCompleto}</Link> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </section>
  );
}
