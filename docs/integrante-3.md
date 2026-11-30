# Integrante 3: pruebas unitarias

Rama de trabajo: `feature/unit-tests`.

## Enfoque

- Una prueba `*.service.spec.ts` por cada servicio con reglas de negocio: `UsersService`, `AuthService`, `OrdenesService` (servicio principal del dominio), `ClientesService` y `VehiculosService`.
- Cada spec monta el servicio con `Test.createTestingModule` de `@nestjs/testing`.
- Los repositorios TypeORM se reemplazan con `{ provide: getRepositoryToken(Entidad), useValue: mockRepo }` y cada método es un `jest.fn()`. **No se usa la base de datos real.**
- En `AuthService` también se simulan `UsersService`, `JwtService` y `bcrypt` (`jest.mock('bcrypt')`).
- Todas las pruebas siguen el patrón **Arrange - Act - Assert** y comprueban con `toHaveBeenCalledWith` que el repositorio recibió los argumentos esperados (o con `not.toHaveBeenCalled` que no se guardó nada cuando hubo error).
- La regla de propiedad (`assertResourceOwner`, del integrante 1) se prueba a través de `update` y `remove` de órdenes, clientes y vehículos: el dueño puede, otro usuario recibe `ForbiddenException` y un administrador puede.

## Comandos

```sh
npm run test       # pruebas unitarias con Jest
npm run test:cov   # pruebas + reporte de cobertura (carpeta coverage/)
npm run test:integration   # pruebas de integración con node:test, además de Jest
```

Salidas guardadas: `docs/evidencias/unit-tests-salida.txt` y `docs/evidencias/unit-tests-coverage.txt`.

## Resultado verificado el 29 de noviembre de 2026

- 7 suites, **43 pruebas, 43 en verde**.
- Cobertura de los servicios: **100 %** de sentencias, ramas, funciones y líneas.
- Las suites también prueban el filtro global de excepciones y el interceptor de respuestas.
- La tabla siguiente resume casos de negocio; el total de 43 incluye además pruebas de los componentes comunes y de autenticación.

| Archivo | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| auth.service.ts | 100 | 100 | 100 | 100 |
| clientes.service.ts | 100 | 100 | 100 | 100 |
| ordenes.service.ts | 100 | 100 | 100 | 100 |
| users.service.ts | 100 | 100 | 100 | 100 |
| vehiculos.service.ts | 100 | 100 | 100 | 100 |

## Resumen de casos unitarios

| # | Servicio | Caso | Resultado esperado | Estado |
|---|---|---|---|---|
| 1 | UsersService | Crear usuario con email nuevo | Devuelve la entidad guardada sin `passwordHash`; `save` llamado con la entidad creada | ✅ Pasa |
| 2 | UsersService | Crear usuario con email duplicado | `ConflictException`; no se llama a `save` | ✅ Pasa |
| 3 | UsersService | Registro simultáneo (la BD responde código 23505) | `ConflictException` | ✅ Pasa |
| 4 | UsersService | Otro error de BD al guardar | Se propaga el error original | ✅ Pasa |
| 5 | UsersService | `findByEmailWithPassword` | Consulta por email seleccionando `passwordHash` | ✅ Pasa |
| 6 | UsersService | `findById` | Busca con `findOneBy({ id })` | ✅ Pasa |
| 7 | AuthService | Registro | `bcrypt.hash(password, 10)`; se guarda el hash, no la contraseña | ✅ Pasa |
| 8 | AuthService | Login con credenciales válidas | Devuelve `{ access_token, token_type: 'Bearer' }`; JWT firmado con `sub`, `email`, `role` | ✅ Pasa |
| 9 | AuthService | Login con contraseña incorrecta | `UnauthorizedException`; no se firma token | ✅ Pasa |
| 10 | AuthService | Login con email inexistente | `UnauthorizedException`; se compara contra hash ficticio (evita enumerar emails) | ✅ Pasa |
| 11 | OrdenesService | `findOne` de orden existente | Devuelve la orden | ✅ Pasa |
| 12 | OrdenesService | `findOne` de orden inexistente | `NotFoundException` | ✅ Pasa |
| 13 | OrdenesService | Crear orden | Asigna `ownerId` y código `OR-<año>-XXXXXXXX` | ✅ Pasa |
| 14 | OrdenesService | Dueño modifica su orden | `merge` + `save` con la orden | ✅ Pasa |
| 15 | OrdenesService | Usuario que no es dueño modifica | `ForbiddenException`; no se guarda | ✅ Pasa |
| 16 | OrdenesService | Administrador modifica orden ajena | Se permite | ✅ Pasa |
| 17 | OrdenesService | Modificar orden inexistente | `NotFoundException` | ✅ Pasa |
| 18 | OrdenesService | Dueño elimina su orden | `remove` llamado con la orden | ✅ Pasa |
| 19 | OrdenesService | Usuario que no es dueño elimina | `ForbiddenException`; no se elimina | ✅ Pasa |
| 20 | OrdenesService | Listado con filtros, búsqueda, orden y página 2 | Aplica `andWhere`, `orderBy`, `skip(10)`, `take(10)`; meta `totalPages: 3` | ✅ Pasa |
| 21 | OrdenesService | Listado sin filtros | Orden por `createdAt DESC`, sin `andWhere` | ✅ Pasa |
| 22 | ClientesService | Listar clientes | Ordena por `nombreCompleto ASC` | ✅ Pasa |
| 23 | ClientesService | Crear cliente | Guarda con `ownerId` y devuelve la entidad | ✅ Pasa |
| 24 | ClientesService | Cliente inexistente | `NotFoundException` | ✅ Pasa |
| 25 | ClientesService | Vehículos de un cliente | Busca por `cliente.id`, orden por placa | ✅ Pasa |
| 26 | ClientesService | Dueño modifica cliente | `merge` + `save` | ✅ Pasa |
| 27 | ClientesService | Usuario que no es dueño modifica | `ForbiddenException` | ✅ Pasa |
| 28 | ClientesService | Eliminar cliente con vehículos | `ConflictException`; no se elimina | ✅ Pasa |
| 29 | ClientesService | Eliminar cliente sin vehículos | `remove` llamado con el cliente | ✅ Pasa |
| 30 | VehiculosService | Listar vehículos | Incluye `cliente`, orden por placa | ✅ Pasa |
| 31 | VehiculosService | Vehículo inexistente | `NotFoundException` | ✅ Pasa |
| 32 | VehiculosService | Crear vehículo | Asocia cliente y `ownerId` | ✅ Pasa |
| 33 | VehiculosService | Crear vehículo con cliente inexistente | `NotFoundException`; no se guarda | ✅ Pasa |
| 34 | VehiculosService | Dueño cambia el cliente del vehículo | Busca el nuevo cliente y lo asigna | ✅ Pasa |
| 35 | VehiculosService | Modificar sin `clienteId` | No vuelve a buscar cliente | ✅ Pasa |
| 36 | VehiculosService | Usuario que no es dueño modifica | `ForbiddenException` | ✅ Pasa |
| 37 | VehiculosService | Dueño elimina | `remove` llamado con el vehículo | ✅ Pasa |
| 38 | VehiculosService | Usuario que no es dueño elimina | `ForbiddenException` | ✅ Pasa |

## Notas técnicas

- `@nestjs/jwt` v12 se publica como ESM; en `auth.service.spec.ts` se reemplaza con `jest.mock('@nestjs/jwt')` para que Jest no tenga que transformarlo (de todas formas el servicio se inyecta simulado).
- `tsconfig.build.json` excluye `**/*.spec.ts`, así que `nest build` no copia las pruebas a `dist/`.
- El antiguo `npm run test` (node:test) ahora es `npm run test:integration`; sigue pasando (42/42).
