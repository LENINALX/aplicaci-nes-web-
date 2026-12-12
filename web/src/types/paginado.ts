import type { PaginationMeta } from '../api/types';

/** Respuesta paginada { data, meta } de GET /ordenes. */
export interface Paginado<T> {
  data: T[];
  meta: PaginationMeta;
}
