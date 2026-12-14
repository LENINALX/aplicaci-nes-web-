import { http } from './http';
import type { Cliente, ClienteInput, Vehiculo } from '../types';

/** Endpoints de /clientes. */
export const clientesApi = {
  listar: async (signal?: AbortSignal) => (await http.get<Cliente[]>('/clientes', { signal })).data,
  obtener: async (id: string, signal?: AbortSignal) =>
    (await http.get<Cliente>(`/clientes/${id}`, { signal })).data,
  vehiculos: async (id: string, signal?: AbortSignal) =>
    (await http.get<Vehiculo[]>(`/clientes/${id}/vehiculos`, { signal })).data,
  crear: async (body: ClienteInput) => (await http.post<Cliente>('/clientes', body)).data,
  actualizar: async (id: string, body: Partial<ClienteInput>) =>
    (await http.patch<Cliente>(`/clientes/${id}`, body)).data,
  eliminar: async (id: string) => {
    await http.delete(`/clientes/${id}`);
  },
};
