import { useContext } from 'react';
import { AuthContext } from './authContextValue';
import type { AuthContextValue } from './authContextValue';

/** Acceso a la sesión: const { user, hasRole, logout } = useAuth(); */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return ctx;
}
