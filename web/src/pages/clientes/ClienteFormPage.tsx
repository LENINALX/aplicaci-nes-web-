import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { clientesApi } from '../../api/clientes';
import { errorDeDetalle, erroresPorCampo } from '../../api/formErrors';
import { Campo } from '../../components/Campo';
import { Cargando } from '../../components/Cargando';
import { MensajeError } from '../../components/MensajeError';
import { useCarga } from '../../hooks/useCarga';
import type { Cliente } from '../../types';

/** Crear (POST /clientes) o editar (PATCH /clientes/:id) un cliente. */
export function ClienteFormPage() {
  const { id } = useParams();
  const { data, error, cargando } = useCarga(
    (signal) => (id ? clientesApi.obtener(id, signal) : Promise.resolve(null)),
    [id],
  );
  if (cargando) return <Cargando />;
  if (error) return <MensajeError error={errorDeDetalle(error)} />;
  return <FormularioCliente key={id ?? 'nuevo'} cliente={data} />;
}

function FormularioCliente({ cliente }: { cliente: Cliente | null }) {
  const navigate = useNavigate();
  const [nombreCompleto, setNombre] = useState(cliente?.nombreCompleto ?? '');
  const [telefono, setTelefono] = useState(cliente?.telefono ?? '');
  const [email, setEmail] = useState(cliente?.email ?? '');
  const [error, setError] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);
  const errores = erroresPorCampo(error);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    const dto = { nombreCompleto: nombreCompleto.trim(), telefono: telefono.trim(), email: email.trim() || undefined };
    try {
      const guardado = cliente ? await clientesApi.actualizar(cliente.id, dto) : await clientesApi.crear(dto);
      navigate(`/clientes/${guardado.id}`);
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section>
      <h1>{cliente ? 'Editar cliente' : 'Nuevo cliente'}</h1>
      <MensajeError error={error} />
      <form className="tarjeta formulario" onSubmit={onSubmit} noValidate>
        <Campo label="Nombre completo" errores={errores.nombreCompleto}>
          <input value={nombreCompleto} onChange={(e) => setNombre(e.target.value)} />
        </Campo>
        <Campo label="Teléfono" errores={errores.telefono}>
          <input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+593991234567" />
        </Campo>
        <Campo label="Correo (opcional)" errores={errores.email}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Campo>
        <div className="acciones">
          <button type="submit" className="boton" disabled={enviando}>
            {enviando ? 'Guardando…' : cliente ? 'Guardar cambios' : 'Crear cliente'}
          </button>
          <Link className="boton boton-secundario" to={cliente ? `/clientes/${cliente.id}` : '/'}>
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
