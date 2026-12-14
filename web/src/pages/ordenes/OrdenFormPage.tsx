import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { errorDeDetalle, erroresPorCampo } from '../../api/formErrors';
import { ordenesApi } from '../../api/ordenes';
import { Campo } from '../../components/Campo';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';
import { ESTADOS_ORDEN, ETIQUETA_ESTADO, ETIQUETA_SERVICIO, TIPOS_SERVICIO } from '../../types';
import type { EstadoOrden, Orden, OrdenInput, TipoServicio } from '../../types';

type Valores = Record<
  | 'placaVehiculo' | 'marca' | 'modelo' | 'anio' | 'nombreCliente' | 'telefonoCliente'
  | 'tipoServicio' | 'descripcionDanio' | 'estado' | 'costoEstimado' | 'fechaIngreso'
  | 'fechaEstimadaEntrega' | 'notas',
  string
>;

const VACIO: Valores = {
  placaVehiculo: '', marca: '', modelo: '', anio: '', nombreCliente: '', telefonoCliente: '',
  tipoServicio: 'ENDEREZADA', descripcionDanio: '', estado: 'RECIBIDO', costoEstimado: '',
  fechaIngreso: '', fechaEstimadaEntrega: '', notas: '',
};

const desdeOrden = (o: Orden): Valores => ({
  ...o,
  anio: String(o.anio),
  costoEstimado: String(o.costoEstimado ?? ''),
  fechaEstimadaEntrega: o.fechaEstimadaEntrega ?? '',
  notas: o.notas ?? '',
});

/** Convierte el formulario al DTO. Al editar, vaciar un campo opcional lo deja en null. */
function aDto(v: Valores, editando: boolean): OrdenInput {
  const opcional = (s: string) => (s.trim() ? s.trim() : editando ? null : undefined);
  return {
    placaVehiculo: v.placaVehiculo.trim().toUpperCase(),
    marca: v.marca.trim(),
    modelo: v.modelo.trim(),
    anio: Number(v.anio),
    nombreCliente: v.nombreCliente.trim(),
    telefonoCliente: v.telefonoCliente.trim(),
    tipoServicio: v.tipoServicio as TipoServicio,
    descripcionDanio: v.descripcionDanio.trim(),
    estado: v.estado as EstadoOrden,
    costoEstimado: v.costoEstimado.trim() ? Number(v.costoEstimado) : undefined,
    fechaIngreso: v.fechaIngreso || undefined,
    fechaEstimadaEntrega: opcional(v.fechaEstimadaEntrega),
    notas: opcional(v.notas),
  };
}

/** Crear (POST /ordenes) o editar (PATCH /ordenes/:id) una orden. */
export function OrdenFormPage() {
  const { id } = useParams();
  const { data, error, cargando } = useCarga(
    (signal) => (id ? ordenesApi.obtener(id, signal) : Promise.resolve(null)),
    [id],
  );

  if (cargando) return <Cargando />;
  if (error) {
    return (
      <section>
        <h1>Editar orden</h1>
        <MensajeError error={errorDeDetalle(error)} />
      </section>
    );
  }
  return <FormularioOrden key={id ?? 'nueva'} orden={data} />;
}

function FormularioOrden({ orden }: { orden: Orden | null }) {
  const navigate = useNavigate();
  const editando = orden !== null;
  const [v, setV] = useState<Valores>(orden ? desdeOrden(orden) : VACIO);
  const [error, setError] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);
  const errores = erroresPorCampo(error);

  const set = (campo: keyof Valores) => (e: { target: { value: string } }) =>
    setV((prev) => ({ ...prev, [campo]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const dto = aDto(v, editando);
      const guardada = editando ? await ordenesApi.actualizar(orden.id, dto) : await ordenesApi.crear(dto);
      navigate(`/ordenes/${guardada.id}`);
    } catch (err) {
      setError(err);
      window.scrollTo?.({ top: 0 });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section>
      <h1>{editando ? `Editar orden ${orden.codigo}` : 'Nueva orden'}</h1>
      <MensajeError error={error} />

      {/* noValidate: la validación la hace la API y sus 400 se muestran junto a cada campo. */}
      <form className="tarjeta formulario formulario-ancho" onSubmit={onSubmit} noValidate>
        <fieldset>
          <legend>Vehículo</legend>
          <Campo label="Placa" errores={errores.placaVehiculo}>
            <input value={v.placaVehiculo} onChange={set('placaVehiculo')} maxLength={10} />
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
        </fieldset>

        <fieldset>
          <legend>Cliente</legend>
          <Campo label="Nombre del cliente" errores={errores.nombreCliente}>
            <input value={v.nombreCliente} onChange={set('nombreCliente')} />
          </Campo>
          <Campo label="Teléfono del cliente" errores={errores.telefonoCliente}>
            <input type="tel" value={v.telefonoCliente} onChange={set('telefonoCliente')} placeholder="+593991234567" />
          </Campo>
        </fieldset>

        <fieldset>
          <legend>Servicio</legend>
          <Campo label="Tipo de servicio" errores={errores.tipoServicio}>
            <select value={v.tipoServicio} onChange={set('tipoServicio')}>
              {TIPOS_SERVICIO.map((t) => (
                <option key={t} value={t}>
                  {ETIQUETA_SERVICIO[t]}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Estado" errores={errores.estado}>
            <select value={v.estado} onChange={set('estado')}>
              {ESTADOS_ORDEN.map((s) => (
                <option key={s} value={s}>
                  {ETIQUETA_ESTADO[s]}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Descripción del daño" errores={errores.descripcionDanio}>
            <textarea rows={3} value={v.descripcionDanio} onChange={set('descripcionDanio')} />
          </Campo>
          <Campo label="Costo estimado (USD)" errores={errores.costoEstimado}>
            <input type="number" step="0.01" min="0" value={v.costoEstimado} onChange={set('costoEstimado')} />
          </Campo>
          <Campo label="Fecha de ingreso" errores={errores.fechaIngreso}>
            <input type="date" value={v.fechaIngreso} onChange={set('fechaIngreso')} />
          </Campo>
          <Campo label="Entrega estimada" errores={errores.fechaEstimadaEntrega}>
            <input type="date" value={v.fechaEstimadaEntrega} onChange={set('fechaEstimadaEntrega')} />
          </Campo>
          <Campo label="Notas" errores={errores.notas}>
            <textarea rows={2} value={v.notas} onChange={set('notas')} />
          </Campo>
        </fieldset>

        <div className="acciones">
          <button type="submit" className="boton" disabled={enviando}>
            {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear orden'}
          </button>
          <Link className="boton boton-secundario" to={editando ? `/ordenes/${orden.id}` : '/'}>
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
