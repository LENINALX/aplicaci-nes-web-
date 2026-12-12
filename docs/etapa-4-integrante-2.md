# Etapa 4 · Integrante 2: flujos de negocio en el cliente web

Rama de trabajo: `feature/web-flujos`. Se construye sobre la base del integrante 1 (`http`, `ApiError`, `useAuth`, `MensajeError`, `RutaPorRol`).

## Pantallas y endpoints

| Ruta | Pantalla | Endpoints | Rol |
| --- | --- | --- | --- |
| `/ordenes` | Listado con búsqueda `q`, filtros por estado y servicio, orden y paginación | `GET /ordenes` | admin |
| `/ordenes/:id` | Detalle, editar y eliminar con confirmación | `GET`, `DELETE /ordenes/:id` | admin, user |
| `/ordenes/nueva`, `/ordenes/:id/editar` | Formulario con los enums `tipoServicio` y `estado` | `POST /ordenes`, `PATCH /ordenes/:id` | admin, user |
| `/clientes` | Listado con filtro local | `GET /clientes` | admin |
| `/clientes/:id` | Detalle con sus vehículos; 409 al borrar si tiene vehículos | `GET /clientes/:id`, `GET /clientes/:id/vehiculos`, `DELETE` | admin, user |
| `/clientes/nuevo`, `/clientes/:id/editar` | Formulario | `POST`, `PATCH /clientes` | admin, user |
| `/vehiculos` | Listado con el cliente de cada vehículo | `GET /vehiculos` | admin |
| `/vehiculos/:id` | Detalle, editar y eliminar | `GET`, `DELETE /vehiculos/:id` | admin, user |
| `/vehiculos/nuevo`, `/vehiculos/:id/editar` | Formulario; el admin elige el cliente de una lista | `POST`, `PATCH /vehiculos` | admin, user |

## Roles y propiedad

- Los listados generales son solo para admin. Para el rol user, el menú no los muestra y `RutaPorRol` responde con el mensaje 403.
- El rol user tiene accesos directos a **Nueva orden** y **Nuevo cliente**. Como no puede listar clientes, registra vehículos desde el detalle del cliente (**Registrar vehículo** pasa `?clienteId=` al formulario).
- Los botones Editar y Eliminar se muestran siempre. La API valida al propietario y el cliente muestra su 403, lo que permite demostrarlo en vivo.
- Decisión del equipo: no se agregó un endpoint de "mis registros". El usuario ve sus órdenes al crearlas y desde el detalle.

## Errores

- **400 en formularios:** se muestran en lista (`MensajeError`) y junto a cada campo. `erroresPorCampo` usa la primera palabra del mensaje de class-validator, que es el nombre del campo, y el campo queda marcado con `aria-invalid`.
- **404 en detalle:** un id inexistente y un id con formato inválido (400 de `ParseUUIDPipe`) muestran el mismo 404 comprensible, nunca una pantalla en blanco.
- **403** al editar o eliminar algo ajeno, y **409** al borrar un cliente con vehículos.

## Archivos

```
web/src/
  types/            Orden, Cliente, Vehiculo, Paginado<T>, enums y etiquetas (según Swagger)
  api/ordenes.ts    Endpoints de /ordenes sobre el cliente http
  api/clientes.ts   Endpoints de /clientes
  api/vehiculos.ts  Endpoints de /vehiculos
  api/formErrors.ts erroresPorCampo y errorDeDetalle
  hooks/useCarga.ts Carga con AbortController, estado de carga y recargar
  components/       Campo, Paginacion, BotonEliminar
  pages/ordenes/    OrdenesListaPage, OrdenDetallePage, OrdenFormPage
  pages/clientes/   ClientesListaPage, ClienteDetallePage, ClienteFormPage
  pages/vehiculos/  VehiculosListaPage, VehiculoDetallePage, VehiculoFormPage
  pages/flujos.test.tsx  Pruebas de los criterios de aceptación
```

## Verificación

- `npm test`: 35 pruebas (23 de la base y 12 de los flujos).
- `npm run build` y `npm run lint` sin errores.
- Recorrido en Chromium contra la API real con PostgreSQL: listado de 12 órdenes en dos páginas, búsqueda, filtro, orden por costo, crear y editar como admin, 400 por campo, 404, 409, 403 del user en el listado y al editar una orden ajena, y orden, cliente y vehículo propios creados por el user.

Guion de la demostración: [guion-demo-etapa-4.md](guion-demo-etapa-4.md).
