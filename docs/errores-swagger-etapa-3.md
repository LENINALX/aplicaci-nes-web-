# Manejo transversal y Swagger (etapa 3)

Rama de trabajo: `feature/errores-swagger`.

## Componentes globales

Se registran en `src/common/common.module.ts` con `APP_FILTER`, `APP_INTERCEPTOR` y `APP_PIPE`. Por eso cualquier prueba que levante `AppModule` los hereda sin volver a configurarlos.

| Componente | Archivo | Responsabilidad |
| --- | --- | --- |
| `AllExceptionsFilter` | `src/common/filters/all-exceptions.filter.ts` | Da un formato único a todos los errores. Ante un error no controlado responde 500 genérico y registra el stack con `Logger`. |
| `ResponseInterceptor` | `src/common/interceptors/response.interceptor.ts` | Envuelve las respuestas exitosas en `{ data, message }`. |
| `ValidationPipe` | `src/common/common.module.ts` | Valida los DTOs con `whitelist`, `forbidNonWhitelisted` y `transform`. |

### Formato de respuesta

```jsonc
// Éxito
{ "data": { "id": "…" }, "message": "Orden creada" }

// Listado paginado (GET /ordenes): no se anida data.data
{ "data": [ … ], "meta": { "totalItems": 1, "totalPages": 1, "page": 1, "limit": 10 }, "message": "OK" }

// Error (400, 401, 403, 404, 409 y 500)
{ "statusCode": 404, "message": "No existe una orden con id …", "error": "Not Found", "path": "/ordenes/…", "timestamp": "2026-11-28T12:00:00.000Z" }
```

`DELETE` responde 204 sin cuerpo. El mensaje de éxito se cambia por endpoint con `@ResponseMessage('…')`.

> **Cambio de contrato:** el token del login ahora se lee en `data.access_token`. Se actualizaron `test/app.e2e.cjs` y `test/migrations.e2e.cjs` para el nuevo formato.

## Swagger / OpenAPI

- URL local: `http://localhost:3000/api/docs` (JSON: `/api/docs-json`)
- Título: Auto Body Ops API, versión 3.0.0, autenticación Bearer (JWT)

### Cómo probar un endpoint protegido

1. Inicia la API con `npm run migration:run` y luego `npm run start:dev`.
2. En Swagger ejecuta `POST /auth/login` (admin: ver `npm run seed:admin` en la [matriz de roles](matriz-roles-etapa-3.md)).
3. Copia `data.access_token`, pulsa **Authorize** y pégalo sin escribir "Bearer".
4. Ejecuta por ejemplo `GET /ordenes`. La autorización se conserva al recargar la página.

## Catálogo de endpoints

| Método | Ruta | Descripción | Roles | Respuestas |
| --- | --- | --- | --- | --- |
| GET | `/` | Comprobar que la API responde | Público | 200 |
| POST | `/auth/register` | Registrar usuario (rol `user`) | Público | 201, 400, 409 |
| POST | `/auth/login` | Iniciar sesión y obtener JWT | Público | 200, 400, 401 |
| GET | `/auth/profile` | Perfil del usuario del token | admin, user | 200, 401 |
| GET | `/ordenes` | Listar órdenes. Query: `page`, `limit`, `q`, `estado`, `tipoServicio`, `sortBy`, `sortOrder` | admin | 200, 400, 401, 403 |
| GET | `/ordenes/:id` | Obtener una orden | Público | 200, 400, 404 |
| POST | `/ordenes` | Crear orden | admin, user | 201, 400, 401, 403 |
| PATCH | `/ordenes/:id` | Actualizar orden | Propietario o admin | 200, 400, 401, 403, 404 |
| DELETE | `/ordenes/:id` | Eliminar orden | Propietario o admin | 204, 400, 401, 403, 404 |
| GET | `/clientes` | Listar clientes | admin | 200, 401, 403 |
| GET | `/clientes/:id` | Obtener un cliente | Público | 200, 400, 404 |
| GET | `/clientes/:id/vehiculos` | Vehículos de un cliente | Público | 200, 400, 404 |
| POST | `/clientes` | Crear cliente | admin, user | 201, 400, 401, 403 |
| PATCH | `/clientes/:id` | Actualizar cliente | Propietario o admin | 200, 400, 401, 403, 404 |
| DELETE | `/clientes/:id` | Eliminar cliente (409 si tiene vehículos) | Propietario o admin | 204, 400, 401, 403, 404, 409 |
| GET | `/vehiculos` | Listar vehículos | admin | 200, 401, 403 |
| GET | `/vehiculos/:id` | Obtener un vehículo | Público | 200, 400, 404 |
| POST | `/vehiculos` | Registrar vehículo | admin, user | 201, 400, 401, 403, 404 |
| PATCH | `/vehiculos/:id` | Actualizar vehículo | Propietario o admin | 200, 400, 401, 403, 404 |
| DELETE | `/vehiculos/:id` | Eliminar vehículo | Propietario o admin | 204, 400, 401, 403, 404 |

## Verificación del formato de error

| Caso | Petición | Resultado |
| --- | --- | --- |
| 400 | `POST /ordenes` con `{ "x": 1 }` y token | `message` con la lista de errores de validación |
| 401 | `GET /ordenes` sin token | `Se requiere un token Bearer.` |
| 403 | `GET /ordenes` con token de `user` | `Forbidden resource` |
| 404 | `GET /ordenes/00000000-0000-4000-8000-000000000001` | `No existe una orden con id …` |
| 409 | `POST /auth/register` con un email repetido | `Ya existe un usuario con ese email.` |
| 500 | Error no controlado (prueba unitaria del filtro) | `Error interno del servidor`; el stack queda en el log |

Pruebas unitarias: `src/common/filters/all-exceptions.filter.spec.ts` y `src/common/interceptors/response.interceptor.spec.ts`.
