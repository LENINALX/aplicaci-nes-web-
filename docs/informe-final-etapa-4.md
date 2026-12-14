# Informe final de la Etapa 4 — AutoBodyOps

> Informe base para copiar a Word. Completar nombres y URLs y reemplazar cada marcador por una captura real antes de entregar. No incluir contraseñas, tokens ni otros secretos en las evidencias.

## 1. Datos del equipo

| Integrante | Nombre | Responsabilidad |
| --- | --- | --- |
| 1 | ______________________________ | Cliente web, sesión, navegación y errores |
| 2 | ______________________________ | Flujos de órdenes, clientes y vehículos |
| 3 | ______________________________ | CORS, Swagger, contenedores y reproducibilidad |
| 4 | ______________________________ | CI, despliegue y documentación final |

## 2. Objetivo

Preparar AutoBodyOps para integrar el cliente web con la API, levantar API, cliente y PostgreSQL desde una copia limpia del repositorio, automatizar pruebas en GitHub Actions y documentar el proceso de entrega.

## 3. Arquitectura

```text
Navegador
   │
   ▼
Cliente React + Vite ── Nginx (/backend/* en Docker)
                               │
                               ▼
                     API REST NestJS
                     Swagger: /api/docs
                               │
                               ▼
                         PostgreSQL 16
```

En Docker Compose, el navegador abre el cliente en `http://localhost:5173`; Nginx reenvía `/backend/*` a la API. La API escucha dentro de la red Compose y aplica las migraciones antes de aceptar peticiones.

## 4. Ejecución local y con Docker

### Ejecución local

1. Instalar Node.js 20.6 o superior para la API, Node.js 22.22.2 o superior para el cliente, npm y PostgreSQL.
2. Ejecutar `npm ci` en la raíz y `npm ci` en `web/`.
3. Crear `.env` a partir de `.env.example`, completar PostgreSQL, `JWT_SECRET` y `CORS_ORIGINS`.
4. Ejecutar `npm run migration:run` y `npm run seed:admin` en la raíz.
5. Iniciar la API con `npm run start:dev` y el cliente con `npm run dev` dentro de `web/`.

### Ejecución con Docker

1. Copiar `.env.example` como `.env` y completar credenciales locales y `JWT_SECRET`.
2. Ejecutar `docker compose up --build --wait`.
3. Abrir `http://localhost:5173` y `http://localhost:3000/api/docs`.
4. Verificar servicios con `docker compose ps` y migraciones con `docker compose exec api npm run migration:show:prod`.
5. Crear el admin con las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` configuradas en `.env`, ejecutando `docker compose exec api npm run seed:admin:prod`.

`DB_SYNC=false` evita que TypeORM altere el esquema automáticamente. Las migraciones versionadas permiten revisar y aplicar los cambios de base de datos de forma controlada y reproducible.

## 5. Integración continua y calidad

El workflow `.github/workflows/ci.yml` se ejecuta en cada `push` y `pull_request`. Verifica:

- API: instalación con `npm ci`, compilación, pruebas Jest y pruebas de integración.
- API E2E: PostgreSQL 16 temporal y `.env.test` generado durante el job; las credenciales de prueba no son credenciales reales ni se guardan en el repositorio.
- Cliente: instalación, pruebas Vitest y compilación de producción.
- Contenedores: construcción de las imágenes de API y cliente.

**Resultado del workflow en la rama principal:** [PEGAR CAPTURA DE GITHUB ACTIONS EN VERDE]

## 6. CORS, Swagger y migraciones

`CORS_ORIGINS` contiene los orígenes HTTP/HTTPS permitidos, separados por comas y sin rutas. La aplicación normaliza y valida la lista al iniciar y habilita CORS únicamente para ella. En Docker, el cliente usa Nginx como proxy en el mismo origen; en un despliegue separado, la URL pública del cliente debe añadirse a `CORS_ORIGINS`.

Swagger documenta los recursos de autenticación, órdenes, clientes y vehículos en `/api/docs`. La autenticación se prueba con el JWT obtenido de `POST /auth/login`.

La API aplica `npm run migration:run:prod` al arrancar el contenedor. `npm run migration:show:prod` permite revisar su estado. `DB_SYNC` permanece en `false` para impedir cambios de esquema implícitos.

**Evidencia Swagger y endpoints:** [PEGAR CAPTURA DE `/api/docs`]

**Evidencia de migraciones aplicadas:** [PEGAR CAPTURA DE `migration:show:prod`]

**Evidencia de cliente y contenedores activos:** [PEGAR CAPTURA DEL CLIENTE Y `docker compose ps`]

**Evidencia CORS (origen permitido y no permitido):** [PEGAR CAPTURAS SIN SECRETOS]

## 7. Despliegue

El diseño de despliegue usa una API en contenedor con PostgreSQL administrado y el cliente como sitio estático. La API requiere `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL=true` para Neon, `DB_SYNC=false`, `JWT_SECRET` y `CORS_ORIGINS`. El cliente requiere `VITE_API_URL` en el momento de compilación. Los secretos se configuran en el panel del proveedor, nunca en Git.

La combinación gratuita propuesta usa Render para la API, Neon para PostgreSQL y Vercel para el cliente. Render Free puede suspender la API tras 15 minutos sin tráfico y su base de datos gratuita expira en 30 días; por eso se usa Neon Free para persistencia, sujeto a sus cuotas y suspensión automática. Estos planes sirven para una demostración académica, no para producción crítica. Vuelve a revisar los límites antes de publicar: [Render Free](https://render.com/docs/free), [Neon Pricing](https://neon.com/pricing) y [Vercel Pricing](https://vercel.com/pricing).

### Procedimiento de publicación

Antes de empezar, subir los cambios a una rama accesible desde GitHub y confirmar el workflow CI en verde. Los cambios de este informe todavía no se han publicado.

1. Crear un proyecto en Neon, elegir una región cercana a Render y copiar del botón **Connect** el host pooled, puerto `5432`, base, usuario y contraseña.
2. En Render, crear un **Web Service** desde el repositorio. Seleccionar runtime Docker, raíz del repositorio y `Dockerfile`; usar el plan Free y health check `/`.
3. Configurar en Render `NODE_ENV=production`, `DB_HOST`, `DB_PORT=5432`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL=true`, `DB_SYNC=false`, `JWT_SECRET` y `CORS_ORIGINS`. Dejar `PORT` al valor que asigna Render.
4. Desplegar la API y confirmar que las migraciones aparecen aplicadas en los logs y que `/api/docs` responde. El contenedor migra la base antes de arrancar la API.
5. En Vercel, importar el repositorio con `web/` como Root Directory. Configurar `VITE_API_URL=https://<api-render>.onrender.com`, desplegar y copiar el dominio `.vercel.app`.
6. Cambiar `CORS_ORIGINS` en Render a ese origen exacto y esperar el redeploy. No usar `*`.
7. Crear el admin una sola vez desde una copia local: exponer en esa sesión las variables `DB_*` y `ADMIN_*` de Neon, poner `DB_SSL=true`, ejecutar `npm run build` y `npm run seed:admin:prod`, y retirar las variables temporales. No guardar credenciales en Git ni capturarlas.
8. Verificar inicio de sesión desde Vercel, endpoints y Swagger; anotar las URLs finales y pegar las capturas.

Render Free no incluye terminal para ejecutar el seed dentro del servicio; por eso el seed de Neon se ejecuta desde la copia local con variables temporales. Para un contenedor local, se puede seguir usando `docker compose exec api npm run seed:admin:prod`.

**Proveedor elegido:** Render Free (API) + Neon Free (PostgreSQL) + Vercel Hobby (cliente).  
**URL pública del cliente:** ______________________________  
**URL pública de la API:** ______________________________  
**URL pública de Swagger:** ______________________________

> El despliegue público no se ha ejecutado desde este entorno; completar las URLs y adjuntar evidencia después de publicar los servicios.

**Evidencia de despliegue y login:** [PEGAR CAPTURA DEL CLIENTE PUBLICADO Y DE `/api/docs`]

## 8. Evidencias adicionales

- [PEGAR CAPTURA DE PRUEBAS/API]
- [PEGAR CAPTURA DE PRUEBAS/CLIENTE]
- [PEGAR CAPTURA DE BUILD DOCKER]
- [PEGAR CAPTURA DE INICIO DE SESIÓN CON CUENTA DE PRUEBA]

## 9. Conclusión

La etapa deja el proyecto preparado para ejecución reproducible en Docker, integración del cliente con la API mediante CORS o proxy, validación automatizada por CI y verificación de migraciones. La publicación y las evidencias de producción deben completarse al elegir y configurar los servicios de despliegue.
