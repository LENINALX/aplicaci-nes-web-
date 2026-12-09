import { http } from './http';
import type { LoginResponse, User } from './types';

/** Endpoints del módulo de autenticación de la API. */
export const authApi = {
  login: (email: string, password: string) =>
    http.post<LoginResponse>('/auth/login', { email, password }, { auth: false }),

  register: (nombre: string, email: string, password: string) =>
    http.post<User>('/auth/register', { nombre, email, password }, { auth: false }),

  profile: (signal?: AbortSignal) => http.get<User>('/auth/profile', { signal }),
};
