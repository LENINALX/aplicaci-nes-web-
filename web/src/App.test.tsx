import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { AuthProvider } from './auth/AuthContext';
import { tokenStorage } from './auth/tokenStorage';
import { errorBody, mockFetch } from './test/fetchMock';

const admin = { id: 'a1', nombre: 'Ana Admin', email: 'admin@taller.com', role: 'admin' };
const operador = { id: 'u1', nombre: 'Luis Operador', email: 'luis@taller.com', role: 'user' };

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('sesión y rutas', () => {
  it('redirige a /login cuando no hay sesión', async () => {
    renderApp('/ordenes');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('inicia sesión, guarda el token y vuelve a la ruta pedida', async () => {
    mockFetch([
      { method: 'POST', path: '/auth/login', status: 200, body: { data: { access_token: 'jwt-admin', token_type: 'Bearer' } } },
      { path: '/auth/profile', status: 200, body: { data: admin } },
    ]);
    renderApp('/ordenes');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Correo electrónico'), 'admin@taller.com');
    await user.type(screen.getByLabelText('Contraseña'), 'AdminSeguro2026!');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByRole('heading', { name: 'Órdenes de reparación' })).toBeInTheDocument();
    expect(tokenStorage.get()).toBe('jwt-admin');
    expect(screen.getByText('Ana Admin')).toBeInTheDocument();
  });

  it('muestra un mensaje claro ante credenciales incorrectas (401)', async () => {
    mockFetch([{ method: 'POST', path: '/auth/login', status: 401, body: errorBody(401, 'Email o contraseña incorrectos.', 'Unauthorized') }]);
    renderApp('/login');
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Correo electrónico'), 'x@taller.com');
    await user.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });

  it('valida el correo antes de llamar a la API', async () => {
    renderApp('/login');
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Correo electrónico'), 'no-es-correo');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByText('Ingresa un correo electrónico válido.')).toBeInTheDocument();
  });

  it('conserva la sesión al recargar usando el token guardado', async () => {
    tokenStorage.set('jwt-guardado');
    mockFetch([{ path: '/auth/profile', status: 200, body: { data: operador } }]);
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Hola, Luis Operador' })).toBeInTheDocument();
  });

  it('cierra la sesión si el token guardado ya no es válido', async () => {
    tokenStorage.set('jwt-vencido');
    mockFetch([{ path: '/auth/profile', status: 401, body: errorBody(401, 'Unauthorized', 'Unauthorized') }]);
    renderApp('/');
    expect(await screen.findByText(/Tu sesión expiró/)).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });

  it('bloquea con un mensaje 403 las rutas de admin para el rol user', async () => {
    tokenStorage.set('jwt-user');
    mockFetch([{ path: '/auth/profile', status: 200, body: { data: operador } }]);
    renderApp('/ordenes');
    expect(await screen.findByText('Tu rol no tiene permiso para realizar esta acción.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Órdenes' })).not.toBeInTheDocument();
  });

  it('muestra un 404 comprensible para rutas inexistentes', async () => {
    tokenStorage.set('jwt-admin');
    mockFetch([{ path: '/auth/profile', status: 200, body: { data: admin } }]);
    renderApp('/no-existe');
    expect(await screen.findByText('El recurso solicitado no existe o fue eliminado.')).toBeInTheDocument();
  });

  it('cerrar sesión borra el token y vuelve al login', async () => {
    tokenStorage.set('jwt-admin');
    mockFetch([{ path: '/auth/profile', status: 200, body: { data: admin } }]);
    renderApp('/');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Cerrar sesión' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument());
    expect(tokenStorage.get()).toBeNull();
  });
});
