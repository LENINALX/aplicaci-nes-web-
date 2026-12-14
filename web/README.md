# AutoBodyOps Web

Cliente web de la API AutoBodyOps (etapa 4). Usa React, Vite y TypeScript, con React Router, Fetch API mediante un cliente HTTP centralizado y Context API para la sesión y el rol.

## Requisitos

- Node.js 22.22.2 o superior y npm.
- La API en ejecución (por defecto en `http://localhost:3000`, ver el README principal).

## Ejecución en desarrollo

```powershell
cd web
npm ci
Copy-Item .env.example .env
npm run dev
```

Abre **http://localhost:5173**. Para entrar como administrador, usa la cuenta creada con `npm run seed:admin` en la API. También puedes crear una cuenta `user` desde **Regístrate**.

## Variables de entorno

| Variable | Uso | Valor de desarrollo |
| --- | --- | --- |
| `VITE_API_URL` | URL base que usa el cliente HTTP. | `/backend` |
| `API_PROXY_TARGET` | Destino del proxy de Vite, solo para `npm run dev`. | `http://localhost:3000` |

En desarrollo, Vite reenvía `/backend/*` a la API. En Docker, Nginx reenvía esa misma ruta dentro de la red Compose. Para un cliente publicado en otro dominio, `VITE_API_URL` debe ser la URL completa de la API y el origen del cliente debe figurar en `CORS_ORIGINS` de la API. `VITE_API_URL` se fija al compilar con `npm run build`.

Para Vercel, importa el repositorio con `web/` como Root Directory. `vercel.json` establece los comandos de instalación y compilación, `dist` como salida y el fallback SPA para que funcionen las rutas internas.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga en caliente. |
| `npm run build` | Revisión de tipos (`tsc -b`) y compilación de producción en `dist/`. |
| `npm test` | Pruebas con Vitest y Testing Library. |
| `npm run lint` | Análisis estático con oxlint. |
| `npm run preview` | Sirve la compilación de `dist/` para revisarla. |

## Estructura

```
src/
  api/
    http.ts          Cliente HTTP centralizado (única llamada a fetch)
    errors.ts        ApiError y textos comprensibles para 400/401/403/404/409
    auth.ts          Endpoints /auth/login, /auth/register y /auth/profile
    types.ts         Tipos compartidos con la API
  auth/
    AuthContext.tsx  AuthProvider: sesión, rol, login, logout
    authContextValue.ts  Definición del contexto y sus tipos
    useAuth.ts       Hook para usar la sesión
    tokenStorage.ts  Token en localStorage
  routes/
    RutaProtegida.tsx  Exige sesión; si no hay, redirige a /login
    RutaPorRol.tsx     Restringe rutas por rol y muestra 403
  components/        Layout (menú y sesión), MensajeError, Cargando
    ordenes.ts, clientes.ts, vehiculos.ts  Endpoints de cada recurso
    formErrors.ts    Errores 400 por campo y 404 en detalles
  types/             Orden, Cliente, Vehiculo, Paginado<T> (según Swagger)
  hooks/useCarga.ts  Carga de datos con AbortController
  components/        Campo, Paginacion, BotonEliminar
  pages/             Login, Registro, Inicio, 404
    ordenes/, clientes/, vehiculos/  Listado, detalle y formulario de cada recurso
```

## Cómo usar la base (para las pantallas de negocio)

Toda llamada a la API pasa por `http`; no se usa `fetch` directamente:

```ts
import { http } from '../api/http';

const { data, meta } = await http.get<Orden[]>('/ordenes', { query: { page: 1, limit: 10, estado: 'RECIBIDO' } });
const creada = await http.post<Orden>('/ordenes', cuerpo);
await http.patch<Orden>(`/ordenes/${id}`, { estado: 'LISTO' });
await http.delete(`/ordenes/${id}`);
```

- Las respuestas `{ data, meta, message }` llegan desempaquetadas.
- Los errores se lanzan como `ApiError` (`status`, `messages`). Para mostrarlos de forma comprensible, usa `<MensajeError error={error} />`.
- Si una petición autenticada recibe `401`, la sesión se cierra y la app vuelve a `/login` con un aviso.
- Para saber quién está conectado, usa `const { user, hasRole } = useAuth()`. Para proteger rutas por rol, usa `<Route element={<RutaPorRol roles={['admin']} />}>`.

Las pantallas de órdenes, clientes y vehículos (integrante 2) usan módulos por recurso sobre `http`: `ordenesApi`, `clientesApi` y `vehiculosApi`. Detalle en [docs/etapa-4-integrante-2.md](../docs/etapa-4-integrante-2.md).

## Sesión y roles

1. `POST /auth/login` devuelve el JWT, que se guarda en `localStorage`.
2. Luego, `GET /auth/profile` obtiene el nombre, el email y el **rol vigente** desde la base de datos.
3. Al recargar la página, el perfil se vuelve a consultar con el token guardado. Si la API lo rechaza (`401`), se borra el token.
4. El menú y `RutaPorRol` ocultan o bloquean las opciones que el rol no puede usar. La API valida de nuevo y responde `403`, que el cliente muestra con un mensaje claro.

## Pruebas

`npm test` ejecuta 35 pruebas:

- **Cliente HTTP:** URL base, token, desempaquetado de respuestas, paginación, `204`, errores `400` con lista, `401` con cierre de sesión, fallos de red.
- **Mensajes de error:** textos para `401`, `403`, `404`, `409` y `500`.
- **Flujo de sesión y rutas:** redirección a login, login correcto e incorrecto, sesión conservada al recargar, token vencido, `403` por rol, `404` y cierre de sesión.
- **Flujos de negocio:** listado paginado, búsqueda y filtros, detalle, `404` por id inexistente o inválido, creación por user, `400` por campo, `403` al editar o eliminar algo ajeno, `409` al borrar un cliente con vehículos, listado de vehículos y cliente prellenado.

Además se verificó en Chromium contra la API real con PostgreSQL: login de admin y de user, persistencia al recargar, token inválido, `400`, `401`, `403`, `404` y cierre de sesión.
