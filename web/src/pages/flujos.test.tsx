import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../auth/AuthContext';
import { tokenStorage } from '../auth/tokenStorage';
import { errorBody, mockFetch } from '../test/fetchMock';
import type { MockRoute } from '../test/fetchMock';

const admin = { id: 'a1', nombre: 'Ana Admin', email: 'admin@taller.com', role: 'admin' };
const operador = { id: 'u1', nombre: 'Luis Operador', email: 'luis@taller.com', role: 'user' };

const ID = '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f';
const orden = {
  id: ID, ownerId: 'a1', codigo: 'OR-2026-0001', tenantId: 'default', placaVehiculo: 'MBA1234',
  marca: 'Toyota', modelo: 'Corolla', anio: 2020, nombreCliente: 'Ana Pérez', telefonoCliente: '+593991234567',
  tipoServicio: 'PINTURA', descripcionDanio: 'Rayón en puerta', estado: 'RECIBIDO', costoEstimado: 250.5,
  fechaIngreso: '2026-12-01', fechaEstimadaEntrega: null, notas: null, createdAt: '', updatedAt: '',
};

function renderComo(usuario: typeof admin, path: string, rutas: MockRoute[]) {
  tokenStorage.set('jwt');
  const fetchSpy = mockFetch([{ path: '/auth/profile', status: 200, body: { data: usuario } }, ...rutas]);
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
  return fetchSpy;
}

describe('flujos de órdenes', () => {
  it('admin ve el listado paginado y pide la página siguiente', async () => {
    const fetchSpy = renderComo(admin, '/ordenes', [
      { path: '/ordenes', status: 200, body: { data: [orden], meta: { page: 1, limit: 10, totalItems: 11, totalPages: 2 } } },
    ]);
    expect(await screen.findByRole('link', { name: 'OR-2026-0001' })).toBeInTheDocument();
    expect(screen.getByText(/Página 1 de 2/)).toBeInTheDocument();

    await userEvent.setup().click(screen.getByRole('button', { name: 'Siguiente' }));
    await waitFor(() => expect(String(fetchSpy.mock.calls.at(-1)?.[0])).toContain('page=2'));
  });

  it('envía búsqueda y filtro de estado como query', async () => {
    const fetchSpy = renderComo(admin, '/ordenes', [
      { path: '/ordenes', status: 200, body: { data: [], meta: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } } },
    ]);
    const user = userEvent.setup();
    await user.type(await screen.findByRole('searchbox', { name: 'Buscar' }), 'Toyota');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'LISTO');
    await waitFor(() => {
      const url = String(fetchSpy.mock.calls.at(-1)?.[0]);
      expect(url).toContain('q=Toyota');
      expect(url).toContain('estado=LISTO');
    });
  });

  it('muestra el detalle de una orden', async () => {
    renderComo(admin, `/ordenes/${ID}`, [{ path: `/ordenes/${ID}`, status: 200, body: { data: orden } }]);
    expect(await screen.findByRole('heading', { name: 'Orden OR-2026-0001' })).toBeInTheDocument();
    expect(screen.getByText('Rayón en puerta')).toBeInTheDocument();
  });

  it('un id inexistente muestra un 404 comprensible', async () => {
    renderComo(admin, `/ordenes/${ID}`, [
      { path: `/ordenes/${ID}`, status: 404, body: errorBody(404, 'No existe', 'Not Found') },
    ]);
    expect(await screen.findByText('El recurso solicitado no existe o fue eliminado.')).toBeInTheDocument();
  });

  it('un id con formato inválido también se muestra como 404', async () => {
    renderComo(admin, '/ordenes/abc', [
      { path: '/ordenes/abc', status: 400, body: errorBody(400, 'Validation failed (uuid v4 is expected)', 'Bad Request') },
    ]);
    expect(await screen.findByText('El recurso solicitado no existe o fue eliminado.')).toBeInTheDocument();
  });

  it('user crea una orden y llega a su detalle', async () => {
    const fetchSpy = renderComo(operador, '/ordenes/nueva', [
      { method: 'POST', path: '/ordenes', status: 201, body: { data: { ...orden, ownerId: 'u1' }, message: 'Orden creada' } },
      { path: `/ordenes/${ID}`, status: 200, body: { data: { ...orden, ownerId: 'u1' } } },
    ]);
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Placa'), 'mba1234');
    await user.type(screen.getByLabelText('Marca'), 'Toyota');
    await user.type(screen.getByLabelText('Modelo'), 'Corolla');
    await user.type(screen.getByLabelText('Año'), '2020');
    await user.type(screen.getByLabelText('Nombre del cliente'), 'Ana Pérez');
    await user.type(screen.getByLabelText('Teléfono del cliente'), '+593991234567');
    await user.selectOptions(screen.getByLabelText('Tipo de servicio'), 'PINTURA');
    await user.type(screen.getByLabelText('Descripción del daño'), 'Rayón en puerta');
    await user.click(screen.getByRole('button', { name: 'Crear orden' }));

    expect(await screen.findByRole('heading', { name: 'Orden OR-2026-0001' })).toBeInTheDocument();
    const post = fetchSpy.mock.calls.find(([, init]) => init?.method === 'POST');
    expect(JSON.parse(String(post?.[1]?.body))).toMatchObject({ placaVehiculo: 'MBA1234', anio: 2020, tipoServicio: 'PINTURA' });
  });

  it('muestra los errores 400 junto a cada campo', async () => {
    renderComo(admin, '/ordenes/nueva', [
      {
        method: 'POST', path: '/ordenes', status: 400,
        body: errorBody(400, ['placaVehiculo should not be empty', 'anio must not be less than 1950'], 'Bad Request'),
      },
    ]);
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Crear orden' }));
    const alerta = await screen.findByRole('alert');
    expect(within(alerta).getByText('placaVehiculo should not be empty')).toBeInTheDocument();
    expect(screen.getByLabelText('Placa')).toHaveAccessibleDescription('placaVehiculo should not be empty');
    expect(screen.getByLabelText('Año')).toHaveAttribute('aria-invalid', 'true');
  });

  it('user recibe un 403 comprensible al editar una orden ajena', async () => {
    renderComo(operador, `/ordenes/${ID}/editar`, [
      { path: `/ordenes/${ID}`, status: 200, body: { data: orden } },
      { method: 'PATCH', path: `/ordenes/${ID}`, status: 403, body: errorBody(403, 'Forbidden resource', 'Forbidden') },
    ]);
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Tu rol no tiene permiso para realizar esta acción.')).toBeInTheDocument();
  });

  it('eliminar pide confirmación y muestra el 403 si no es el propietario', async () => {
    renderComo(operador, `/ordenes/${ID}`, [
      { path: `/ordenes/${ID}`, status: 200, body: { data: orden } },
      { method: 'DELETE', path: `/ordenes/${ID}`, status: 403, body: errorBody(403, 'Forbidden resource', 'Forbidden') },
    ]);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    expect(await screen.findByText('Tu rol no tiene permiso para realizar esta acción.')).toBeInTheDocument();
  });
});

describe('flujos de clientes y vehículos', () => {
  const cliente = { id: ID, ownerId: 'a1', nombreCompleto: 'Ana Pérez', telefono: '+593991234567', email: null, createdAt: '', updatedAt: '' };
  const vehiculo = { id: 'v1', ownerId: 'a1', placa: 'MBA1234', marca: 'Toyota', modelo: 'Corolla', anio: 2020, createdAt: '', updatedAt: '' };

  it('muestra los vehículos del cliente y el 409 al borrarlo', async () => {
    renderComo(admin, `/clientes/${ID}`, [
      { path: `/clientes/${ID}`, status: 200, body: { data: cliente } },
      { path: `/clientes/${ID}/vehiculos`, status: 200, body: { data: [vehiculo] } },
      { method: 'DELETE', path: `/clientes/${ID}`, status: 409, body: errorBody(409, 'El cliente tiene vehículos', 'Conflict') },
    ]);
    expect(await screen.findByRole('link', { name: 'MBA1234' })).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    expect(await screen.findByText(/tiene vehículos registrados/)).toBeInTheDocument();
  });

  it('admin ve el listado de vehículos con su cliente', async () => {
    renderComo(admin, '/vehiculos', [
      { path: '/vehiculos', status: 200, body: { data: [{ ...vehiculo, cliente }] } },
    ]);
    expect(await screen.findByRole('link', { name: 'Ana Pérez' })).toBeInTheDocument();
  });

  it('el formulario de vehículo toma el cliente de la URL para el rol user', async () => {
    renderComo(operador, `/vehiculos/nuevo?clienteId=${ID}`, []);
    expect(await screen.findByLabelText('Cliente')).toHaveValue(ID);
  });
});
