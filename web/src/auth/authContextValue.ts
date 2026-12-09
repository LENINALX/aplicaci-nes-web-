import { createContext } from 'react';
import type { Role, User } from '../api/types';

/**
 * status:
 * - "checking": hay un token guardado y se está validando con GET /auth/profile.
 * - "authenticated": token válido; `user` contiene nombre, email y rol.
 * - "anonymous": sin sesión.
 */
export type AuthStatus = 'checking' | 'authenticated' | 'anonymous';

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  /** Motivo del último cierre de sesión automático (por ejemplo, token vencido). */
  sessionNotice: string | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
  clearSessionNotice: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
