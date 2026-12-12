import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { clientesApi } from '../../api/clientes';
import { errorDeDetalle, erroresPorCampo } from '../../api/formErrors';
import { vehiculosApi } from '../../api/vehiculos';
import { useAuth } from '../../auth/useAuth';
import { Campo } from '../../components/Campo';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';
import type { Cliente, Vehiculo } from '../../types';

/**
 * Crear (POST /vehiculos) o editar (PATCH /vehiculos/:id) un vehículo.
 * El admin elige el cliente de una lista (GET /clientes); el rol user no puede
 * listar clientes, así que llega aquí desde el detalle del cliente con ?clienteId=.
 */
export function VehiculoFormPage() {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const esAdmin = hasRole('admin');
  const { data, error, cargando } = useCarga(
    async (signal) => ({
      vehiculo: id ? await vehiculosApi.obtener(id, signal) : null,
      clientes: esAdmin ? await clientesApi.listar(signal) : null,
    }),
    [id, esAdmin],
  );
  if (cargando) return <Cargando />;
  if (error || !data) return <MensajeError error={errorDeDetalle(error)} />;
  return <FormularioVehiculo key={id ?? 'nuevo'} vehiculo={data.vehiculo} clientes={data.clientes} />;
}

function FormularioVehiculo({ vehiculo, clientes }: { vehiculo: Vehiculo | null; clientes: Cliente[] | null }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [v, setV] = useState({
    placa: vehiculo?.placa ?? '',
    marca: vehiculo?.marca ?? '',
    modelo: vehiculo?.modelo ?? '',
    anio: vehiculo ? String(vehiculo.anio) : '',
    clienteId: vehiculo?.cliente?.id ?? vehiculo?.clienteId ?? params.get('clienteId') ?? '',
  });
  const [error, setError] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);
  const errores = erroresPorCampo(error);

  const set = (campo: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((prev) => ({ ...prev, [campo]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    const dto = {
      placa: v.placa.trim().toUpperCase(),
      marca: v.marca.trim(),
      modelo: v.modelo.trim(),
      anio: Number(v.anio),
      clienteId: v.clienteId.trim(),
    };
    try {
      const guardado = vehiculo ? await vehiculosApi.actualizar(vehiculo.id, dto) : await vehiculosApi.crear(dto);
      navigate(`/vehiculos/${guardado.id}`);
    } catch (err) {
      setError(err); // 400 validación · 404 cliente inexistente · 403 sin permiso
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section>
      <h1>{vehiculo ? `Editar vehículo ${vehiculo.placa}` : 'Nuevo vehículo'}</h1>
      <MensajeError error={error} />
      <form className="tarjeta formulario" onSubmit={onSubmit} noValidate>
        <Campo label="Placa" errores={errores.placa}>
          <input value={v.placa} onChange={set('placa')} maxLength={10} placeholder="MBA1234" />
        </Campo>
        <Campo label="Marca" errores={errores.marca}>
          <input value={v.marca} onChange={set('marca')} />
        </Campo>
        <Campo label="Modelo" errores={errores.modelo}>
          <input value={v.modelo} onChange={set('modelo')} />
        </Campo>
        <Campo label="Año" errores={errores.anio}>
          <input type="number" value={v.anio} onChange={set('anio')} />
        </Campo>
        <Campo label="Cliente" errores={errores.clienteId}>
          {clientes ? (
            <select value={v.clienteId} onChange={set('clienteId')}>
              <option value="">Selecciona un cliente</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombreCompleto} · {c.telefono}
                </option>
              ))}
            </select>
          ) : (
            <input value={v.clienteId} onChange={set('clienteId')} placeholder="UUID del cliente" />
          )}
        </Campo>
        <div className="acciones">
          <button type="submit" className="boton" disabled={enviando}>
            {enviando ? 'Guardando…' : vehiculo ? 'Guardar cambios' : 'Registrar vehículo'}
          </button>
          <Link className="boton boton-secundario" to={vehiculo ? `/vehiculos/${vehiculo.id}` : '/'}>
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
