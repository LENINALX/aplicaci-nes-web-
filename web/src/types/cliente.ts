/** Tipos de clientes, basados en los esquemas de Swagger (/api/docs). */

export interface Cliente {
  id: string;
  ownerId: string | null;
  nombreCompleto: string;
  telefono: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClienteInput {
  nombreCompleto: string;
  telefono: string;
  email?: string;
}
