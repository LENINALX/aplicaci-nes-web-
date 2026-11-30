# Changelog

Registro de correcciones y cambios de AutoBodyOps. Las notas disponibles en el repositorio describen trabajo implementado, pero no incluyen actas ni observaciones formales del docente; por eso no se atribuyen observaciones externas que no estén documentadas.

## Etapa 3

### Integración y calidad

- Se completó la autorización `admin`/`user`, incluyendo el control de propiedad al actualizar o eliminar órdenes, clientes y vehículos.
- Se centralizó el formato de respuestas exitosas y errores, con validación global de DTOs y registro de errores inesperados.
- Se documentaron los endpoints, esquemas, respuestas y autorización Bearer con Swagger en `/api/docs`.
- Se añadieron pruebas unitarias Jest para autenticación, usuarios y los servicios de clientes, vehículos y órdenes.
- Se amplió la prueba E2E PostgreSQL para verificar registro y login, rechazo por validación (`400`), petición protegida sin token (`401`), autorización por rol (`403`/`200`), propiedad, relaciones y operaciones CRUD.
- `test:e2e` ahora utiliza `.env.test` y crea una base aleatoria desechable. La prueba elimina únicamente esa base al terminar; no modifica la base indicada para desarrollo.
- Se consolidó la documentación de la etapa 3 en el README, CHANGELOG y guía de entrega; el informe Word final se distribuye por separado y no se versiona en este repositorio.

### Hallazgos previos documentados y resolución

- La nota de integración de la etapa 2 registró que faltaba proteger las escrituras de clientes y vehículos y versionar sus tablas. Se incorporaron los guards, la migración relacional y la restricción de borrado `RESTRICT`.
- Se mantiene `DB_SYNC=false`; las tablas se crean y actualizan mediante migraciones revisables, evitando que TypeORM cambie el esquema automáticamente al arrancar.
- Se conserva la compatibilidad con las rutas de órdenes y clientes/vehículos, incluyendo paginación de órdenes, validación de DTOs y relación Cliente–Vehículo.

## Etapas 1 y 2

- Se conserva el CRUD de órdenes y se agregan los recursos relacionales de clientes y vehículos.
- Se valida que cada vehículo pertenezca a un cliente existente; el borrado de un cliente con vehículos asociados responde `409 Conflict`.
- Se incorporan autenticación JWT, hash de contraseñas y migraciones PostgreSQL.
- Se registran filtros, paginación, ordenamiento, configuración mediante variables de entorno e instrucciones de ejecución en el README.
