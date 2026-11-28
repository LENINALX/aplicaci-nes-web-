// Ejemplos de respuesta para Swagger (solo documentación).
const id = '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f';
const ownerId = '9b1c2d3e-4f5a-4b6c-8d7e-0f1a2b3c4d5e';
const fechas = { createdAt: '2026-11-27T12:00:00.000Z', updatedAt: '2026-11-27T12:00:00.000Z' };

export const ordenEjemplo = {
  id,
  ownerId,
  codigo: 'OR-2026-3F6B2C1E',
  tenantId: 'default',
  placaVehiculo: 'MBA1234',
  marca: 'Toyota',
  modelo: 'Corolla',
  anio: 2020,
  nombreCliente: 'Ana Pérez',
  telefonoCliente: '+593991234567',
  tipoServicio: 'PINTURA',
  descripcionDanio: 'Rayón profundo en puerta delantera izquierda',
  estado: 'RECIBIDO',
  costoEstimado: 250.5,
  fechaIngreso: '2026-11-27',
  fechaEstimadaEntrega: '2026-12-05',
  notas: null,
  ...fechas,
};

export const clienteEjemplo = {
  id: '8f2d78df-55a7-4a24-8eef-4626bfbd9ee4',
  ownerId,
  nombreCompleto: 'Ana Pérez',
  telefono: '+593991234567',
  email: 'ana@example.com',
  ...fechas,
};

export const vehiculoEjemplo = {
  id: 'c7a1e2b3-4d5f-4a6b-9c8d-7e6f5a4b3c2d',
  ownerId,
  placa: 'MBA1234',
  marca: 'Toyota',
  modelo: 'Corolla',
  anio: 2020,
  clienteId: clienteEjemplo.id,
  ...fechas,
};

export const usuarioEjemplo = {
  id: ownerId,
  nombre: 'Ana Pérez',
  email: 'ana@taller.com',
  role: 'user',
  tenantId: 'default',
  ...fechas,
};

export const loginEjemplo = {
  access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  token_type: 'Bearer',
};

/** Envuelve un ejemplo con el formato del ResponseInterceptor. */
export const ok = (data: unknown, message = 'OK') => ({ example: { data, message } });

export const paginado = (item: unknown) => ({
  example: {
    data: [item],
    meta: { totalItems: 1, totalPages: 1, page: 1, limit: 10 },
    message: 'OK',
  },
});
