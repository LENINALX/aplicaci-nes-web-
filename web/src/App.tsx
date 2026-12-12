import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { InicioPage } from './pages/InicioPage';
import { LoginPage } from './pages/LoginPage';
import { NoEncontradoPage } from './pages/NoEncontradoPage';
import { ClienteDetallePage } from './pages/clientes/ClienteDetallePage';
import { ClienteFormPage } from './pages/clientes/ClienteFormPage';
import { ClientesListaPage } from './pages/clientes/ClientesListaPage';
import { OrdenDetallePage } from './pages/ordenes/OrdenDetallePage';
import { OrdenesListaPage } from './pages/ordenes/OrdenesListaPage';
import { OrdenFormPage } from './pages/ordenes/OrdenFormPage';
import { RegistroPage } from './pages/RegistroPage';
import { VehiculoDetallePage } from './pages/vehiculos/VehiculoDetallePage';
import { VehiculoFormPage } from './pages/vehiculos/VehiculoFormPage';
import { VehiculosListaPage } from './pages/vehiculos/VehiculosListaPage';
import { RutaPorRol } from './routes/RutaPorRol';
import { RutaProtegida } from './routes/RutaProtegida';

/** Rutas de la aplicación. Ver docs en web/README.md. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegistroPage />} />

      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<InicioPage />} />

          {/* Listados generales: solo admin (la API responde 403 a "user"). */}
          <Route element={<RutaPorRol roles={['admin']} />}>
            <Route path="/ordenes" element={<OrdenesListaPage />} />
            <Route path="/clientes" element={<ClientesListaPage />} />
            <Route path="/vehiculos" element={<VehiculosListaPage />} />
          </Route>

          {/* Detalle y escritura: admin o user; la API valida la propiedad (403). */}
          <Route path="/ordenes/nueva" element={<OrdenFormPage />} />
          <Route path="/ordenes/:id" element={<OrdenDetallePage />} />
          <Route path="/ordenes/:id/editar" element={<OrdenFormPage />} />
          <Route path="/clientes/nuevo" element={<ClienteFormPage />} />
          <Route path="/clientes/:id" element={<ClienteDetallePage />} />
          <Route path="/clientes/:id/editar" element={<ClienteFormPage />} />
          <Route path="/vehiculos/nuevo" element={<VehiculoFormPage />} />
          <Route path="/vehiculos/:id" element={<VehiculoDetallePage />} />
          <Route path="/vehiculos/:id/editar" element={<VehiculoFormPage />} />

          <Route path="*" element={<NoEncontradoPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
