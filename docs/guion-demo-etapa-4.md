# Guion de la demostración en vivo (etapa 4)

Duración aproximada: 6 minutos. Recorrido: login → listado → detalle → crear/editar → errores 403/404.

## Preparación (antes de presentar)

1. API y base levantadas (`docker compose up --build` o `npm run start:dev`) con migraciones aplicadas.
2. Admin creado con `npm run seed:admin`.
3. Cliente web en `http://localhost:5173` (o la URL publicada).
4. Tener abiertas dos ventanas: una normal (admin) y una privada (user), para no cerrar sesión durante la demo.
5. Cargar 11 órdenes o más con el admin, para que el listado tenga dos páginas.

## Recorrido

| # | Quién | Acción | Qué se muestra | Endpoint |
| --- | --- | --- | --- | --- |
| 1 | Admin | Iniciar sesión | Menú con Órdenes, Clientes y Vehículos | `POST /auth/login`, `GET /auth/profile` |
| 2 | Admin | Abrir **Órdenes** | Tabla paginada; "Página 1 de 2" | `GET /ordenes?page=1&limit=10` |
| 3 | Admin | Pulsar **Siguiente**, buscar "Toyota", filtrar por estado y ordenar por costo | La tabla cambia y los filtros quedan en la URL | `GET /ordenes?q=…&estado=…&sortBy=…` |
| 4 | Admin | Abrir una orden | Detalle con todos los datos | `GET /ordenes/:id` |
| 5 | Admin | **Nueva orden** → **Crear orden** con el formulario vacío | Errores 400 en lista y junto a cada campo | `POST /ordenes` (400) |
| 6 | Admin | Completar y crear | Detalle de la orden creada | `POST /ordenes` (201) |
| 7 | Admin | **Editar** → cambiar estado a "Listo" → guardar | El estado cambia en el detalle | `PATCH /ordenes/:id` |
| 8 | Admin | Abrir un cliente con vehículos → **Eliminar** → confirmar | Mensaje 409: tiene vehículos registrados | `GET /clientes/:id/vehiculos`, `DELETE /clientes/:id` (409) |
| 9 | User | Registrarse o iniciar sesión | Menú reducido: Nueva orden, Nuevo cliente | `POST /auth/register` |
| 10 | User | Escribir `/ordenes` en la barra | 403: "Tu rol no tiene permiso…" | Bloqueado por `RutaPorRol` (la API también responde 403) |
| 11 | User | Crear una orden propia y editarla | Propietario: "Tú"; la edición funciona | `POST`, `PATCH /ordenes` |
| 12 | User | Pegar la URL de edición de una orden del admin y guardar | 403 comprensible | `PATCH /ordenes/:id` (403) |
| 13 | Cualquiera | Abrir `/ordenes/3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f` | 404: "El recurso no existe o fue eliminado" | `GET /ordenes/:id` (404) |

## Frases clave para la defensa

- Cada pantalla usa el cliente HTTP centralizado (`ordenesApi`, `clientesApi`, `vehiculosApi`); ninguna llama a `fetch`.
- El menú y `RutaPorRol` solo son ayuda visual: quien decide los permisos es la API (rol y propietario), y el cliente muestra su 403.
- La paginación usa `page` y `limit`; el total y las páginas vienen en `meta`.
- La validación la hace la API: los formularios usan `noValidate` y muestran los 400 tal como llegan, ubicados junto a cada campo.
