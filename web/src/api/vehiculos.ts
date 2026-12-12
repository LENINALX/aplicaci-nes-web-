import { http } from './http';
import type { Vehiculo, VehiculoInput } from '../types';

/** Endpoints de /vehiculos. */
export const vehiculosApi = {
  listar: async (signal?: AbortSignal) => (await http.get<Vehiculo[]>('/vehiculos', { signal })).data,
  obtener: async (id: string, signal?: AbortSignal) =>
    (await http.get<Vehiculo>(`/vehiculos/${id}`, { signal })).data,
  crear: async (body: VehiculoInput) => (await http.post<Vehiculo>('/vehiculos', body)).data,
  actualizar: async (id: string, body: Partial<VehiculoInput>) =>
    (await http.patch<Vehiculo>(`/vehiculos/${id}`, body)).data,
  eliminar: async (id: string) => {
    await http.delete(`/vehiculos/${id}`);
  },
};
