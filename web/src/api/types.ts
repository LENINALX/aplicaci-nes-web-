/** Tipos compartidos con la API de AutoBodyOps (ver Swagger en /api/docs). */

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  nombre: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'Bearer';
}

/** Metadatos de paginación de GET /ordenes. */
export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  [key: string]: unknown;
}

/** Respuesta exitosa ya desempaquetada por el cliente HTTP. */
export interface ApiResult<T> {
  data: T;
  /** Solo presente en respuestas paginadas. */
  meta?: PaginationMeta;
  message?: string;
}
