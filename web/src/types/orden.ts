/** Tipos de órdenes, basados en los esquemas de Swagger (/api/docs). */

export const ESTADOS_ORDEN = [
  'RECIBIDO',
  'EN_DIAGNOSTICO',
  'EN_REPARACION',
  'LISTO',
  'ENTREGADO',
  'CANCELADO',
] as const;
export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

export const TIPOS_SERVICIO = ['ENDEREZADA', 'PINTURA', 'ENDEREZADA_Y_PINTURA'] as const;
export type TipoServicio = (typeof TIPOS_SERVICIO)[number];

export interface Orden {
  id: string;
  ownerId: string | null;
  codigo: string;
  tenantId: string;
  placaVehiculo: string;
  marca: string;
  modelo: string;
  anio: number;
  nombreCliente: string;
  telefonoCliente: string;
  tipoServicio: TipoServicio;
  descripcionDanio: string;
  estado: EstadoOrden;
  costoEstimado: number;
  fechaIngreso: string;
  fechaEstimadaEntrega: string | null;
  notas: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Cuerpo de POST /ordenes (PATCH acepta los mismos campos, todos opcionales). */
export interface OrdenInput {
  placaVehiculo: string;
  marca: string;
  modelo: string;
  anio: number;
  nombreCliente: string;
  telefonoCliente: string;
  tipoServicio: TipoServicio;
  descripcionDanio: string;
  estado?: EstadoOrden;
  costoEstimado?: number;
  fechaIngreso?: string;
  fechaEstimadaEntrega?: string | null;
  notas?: string | null;
}

export type OrdenesSortBy = 'codigo' | 'fechaIngreso' | 'createdAt' | 'costoEstimado';
export type SortOrder = 'ASC' | 'DESC';

/** Parámetros de GET /ordenes. */
export interface OrdenesQuery {
  page?: number;
  limit?: number;
  q?: string;
  estado?: EstadoOrden | '';
  tipoServicio?: TipoServicio | '';
  sortBy?: OrdenesSortBy;
  sortOrder?: SortOrder;
}

export const ETIQUETA_ESTADO: Record<EstadoOrden, string> = {
  RECIBIDO: 'Recibido',
  EN_DIAGNOSTICO: 'En diagnóstico',
  EN_REPARACION: 'En reparación',
  LISTO: 'Listo',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

export const ETIQUETA_SERVICIO: Record<TipoServicio, string> = {
  ENDEREZADA: 'Enderezada',
  PINTURA: 'Pintura',
  ENDEREZADA_Y_PINTURA: 'Enderezada y pintura',
};
