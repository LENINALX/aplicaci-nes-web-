import type { Cliente } from './cliente';

/** Tipos de vehículos, basados en los esquemas de Swagger (/api/docs). */

export interface Vehiculo {
  id: string;
  ownerId: string | null;
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  /** GET /vehiculos y GET /vehiculos/:id incluyen el cliente. */
  cliente?: Cliente;
  clienteId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VehiculoInput {
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  clienteId: string;
}
