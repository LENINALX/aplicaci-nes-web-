import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { authApi } from '../api/auth';
import { ApiError } from '../api/errors';
import { configureHttp } from '../api/http';
import type { Role, User } from '../api/types';
import { AuthContext } from './authContextValue';
import type { AuthContextValue, AuthStatus } from './authContextValue';
import { tokenStorage } from './tokenStorage';

/**
 * Sesión y rol del usuario (Context API).
 *
 * El rol se toma de /auth/profile (fuente de verdad: la base de datos), no del
 * JWT, porque la API revisa el rol vigente en cada petición.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const tokenRef = useRef<string | null>(null);
  const [initialToken] = useState(() => tokenStorage.get());
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>(initialToken ? 'checking' : 'anonymous');
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const clearSession = useCallback((notice: string | null) => {
    tokenRef.current = null;
    tokenStorage.clear();
    setUser(null);
    setStatus('anonymous');
    setSessionNotice(notice);
  }, []);

  // El cliente HTTP lee el token actual y avisa cuando la API responde 401.
  useEffect(() => {
    configureHttp({
      getToken: () => tokenRef.current,
      onUnauthorized: () => clearSession('Tu sesión expiró o ya no es válida. Inicia sesión nuevamente.'),
    });
  }, [clearSession]);

  // Al cargar la app con un token guardado, se recupera el perfil.
  useEffect(() => {
    if (!initialToken) return;
    tokenRef.current = initialToken;
    const controller = new AbortController();
    authApi
      .profile(controller.signal)
      .then(({ data }) => {
        setUser(data);
        setStatus('authenticated');
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // 401 ya limpió la sesión vía onUnauthorized. Ante otro error (API caída)
        // no se puede confirmar la sesión: se vuelve al login sin borrar el token.
        if (!(err instanceof ApiError && err.status === 401)) {
          setStatus('anonymous');
          setSessionNotice('No se pudo verificar tu sesión porque la API no responde.');
        }
      });
    return () => controller.abort();
  }, [initialToken]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await authApi.login(email, password);
    tokenRef.current = data.access_token;
    try {
      const profile = await authApi.profile();
      tokenStorage.set(data.access_token);
      setUser(profile.data);
      setStatus('authenticated');
      setSessionNotice(null);
      return profile.data;
    } catch (err) {
      tokenRef.current = null;
      throw err;
    }
  }, []);

  const logout = useCallback(() => clearSession(null), [clearSession]);

  const hasRole = useCallback((...roles: Role[]) => !!user && roles.includes(user.role), [user]);

  const clearSessionNotice = useCallback(() => setSessionNotice(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, sessionNotice, login, logout, hasRole, clearSessionNotice }),
    [status, user, sessionNotice, login, logout, hasRole, clearSessionNotice],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
