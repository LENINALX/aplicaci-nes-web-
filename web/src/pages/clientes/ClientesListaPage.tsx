import { useState } from 'react';
import { Link } from 'react-router';
import { clientesApi } from '../../api/clientes';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';

/** GET /clientes (solo admin). La API no pagina clientes; el filtro es local. */
export function ClientesListaPage() {
  const { data, error, cargando, recargar } = useCarga((signal) => clientesApi.listar(signal), []);
  const [filtro, setFiltro] = useState('');

  const f = filtro.trim().toLowerCase();
  const clientes = (data ?? []).filter(
    (c) => !f || [c.nombreCompleto, c.telefono, c.email ?? ''].some((x) => x.toLowerCase().includes(f)),
  );

  return (
    <section>
      <div className="encabezado">
        <h1>Clientes</h1>
        <Link className="boton" to="/clientes/nuevo">
          Nuevo cliente
        </Link>
      </div>
      <div className="filtros">
        <input
          type="search"
          aria-label="Filtrar clientes"
          placeholder="Nombre, teléfono o correo…"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
      </div>

      <MensajeError error={error} onRetry={recargar} />
      {cargando && <Cargando />}

      {data &&
        (clientes.length === 0 ? (
          <p className="ayuda">No hay clientes para mostrar.</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/clientes/${c.id}`}>{c.nombreCompleto}</Link>
                    </td>
                    <td>{c.telefono}</td>
                    <td>{c.email ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </section>
  );
}
