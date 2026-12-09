import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { InicioPage } from './pages/InicioPage';
import { LoginPage } from './pages/LoginPage';
import { NoEncontradoPage } from './pages/NoEncontradoPage';
import { PendientePage } from './pages/PendientePage';
import { RegistroPage } from './pages/RegistroPage';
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
            <Route path="/ordenes" element={<PendientePage titulo="Órdenes de reparación" />} />
            <Route path="/clientes" element={<PendientePage titulo="Clientes" />} />
            <Route path="/vehiculos" element={<PendientePage titulo="Vehículos" />} />
          </Route>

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
