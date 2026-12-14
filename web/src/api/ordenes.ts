import { http } from './http';
import type { Orden, OrdenInput, OrdenesQuery, Paginado } from '../types';

/** Endpoints de /ordenes. Todo pasa por el cliente HTTP centralizado. */
export const ordenesApi = {
  async listar(query: OrdenesQuery, signal?: AbortSignal): Promise<Paginado<Orden>> {
    const { data, meta } = await http.get<Orden[]>('/ordenes', { query: { ...query }, signal });
    return {
      data,
      meta: meta ?? { page: 1, limit: data.length, totalItems: data.length, totalPages: 1 },
    };
  },
  obtener: async (id: string, signal?: AbortSignal) =>
    (await http.get<Orden>(`/ordenes/${id}`, { signal })).data,
  crear: async (body: OrdenInput) => (await http.post<Orden>('/ordenes', body)).data,
  actualizar: async (id: string, body: Partial<OrdenInput>) =>
    (await http.patch<Orden>(`/ordenes/${id}`, body)).data,
  eliminar: async (id: string) => {
    await http.delete(`/ordenes/${id}`);
  },
};
