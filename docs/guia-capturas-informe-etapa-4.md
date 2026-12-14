# Guía para completar el informe de la etapa 4

Esta guía acompaña a `informe-final-etapa-4.md` y al informe Word. Explica qué evidencia existe, qué falta y cómo obtener cada captura. El proyecto contiene el código de la API NestJS, el cliente React/Vite, PostgreSQL mediante Docker Compose, migraciones y el workflow de GitHub Actions. Eso demuestra implementación en el repositorio; una captura de CI, una ejecución local o un despliegue público solo demuestra que ese proceso se ejecutó si se obtiene realmente.

## Antes de capturar

1. Abre la aplicación o la pantalla que quieres documentar y espera a que termine de cargar.
2. Deja visible el nombre de la página, la URL o el comando y el resultado que quieres demostrar. Maximiza la ventana y cierra menús o avisos que tapen el contenido.
3. En Windows pulsa `Win + Shift + S`, selecciona **Rectangular**, marca el área útil y guarda la imagen como PNG. También puedes pegarla con `Ctrl + V` en Word.
4. Guarda los archivos en `docs/evidencias/etapa-4/` con nombres descriptivos como `01-cliente-login.png`. Inserta cada captura debajo del apartado indicado y escribe un pie que diga qué demuestra.
5. No captures contraseñas, JWT, tokens, variables `.env`, cadenas de conexión ni pantallas de configuración que los muestren. Para terminal, aumenta el tamaño de fuente y limpia las salidas anteriores.

## Capturas que ya están en el repositorio

Hay siete capturas de pantallas reales del cliente en `docs/evidencias/etapa-4-integrante-2/`. Sirven para el apartado de flujos del cliente y errores; se pueden insertar directamente, sin volver a capturarlas:

| Archivo | Qué evidencia | Dónde ponerla |
| --- | --- | --- |
| `3-listado.png` | Listado de órdenes como administrador | Evidencias adicionales / cliente web |
| `2-detalle.png` | Detalle de una orden | Evidencias adicionales / cliente web |
| `1-error-400.png` | Validación de formulario y error 400 | Evidencias adicionales / validaciones |
| `4-error-404.png` | Mensaje de recurso no encontrado | Evidencias adicionales / manejo de errores |
| `5-error-409.png` | Restricción al borrar cliente con vehículos asociados | Evidencias adicionales / integridad de datos |
| `6-user-403-listado.png` | Restricción de acceso de un usuario a listados de admin | Evidencias adicionales / roles |
| `7-user-403-editar.png` | Mensaje 403 al intentar editar recurso ajeno | Evidencias adicionales / propiedad |

En Word, usa **Insertar > Imágenes > Este dispositivo**, elige el PNG y agrega un pie de figura. Verifica que el texto se lea al abrir el documento; si queda pequeño, usa una página para cada captura vertical.

## Evidencias pendientes y cómo obtenerlas

### 1. Cliente funcionando e inicio de sesión

**Dónde:** apartados 4 y 8 del informe.

**Pasos:** configura el `.env` siguiendo `README.md`, inicia los servicios con `docker compose up --build --wait`, crea el administrador si aún no existe con `docker compose exec api npm run seed:admin:prod` y abre `http://localhost:5173`. Inicia sesión con la cuenta de prueba, espera a que aparezca el inicio/listado y captura la ventana del navegador con la URL visible. No muestres ni captures la contraseña. Puedes tomar una segunda captura en Órdenes para mostrar la tabla y el menú.

### 2. API y documentación Swagger

**Dónde:** apartado 6, “Evidencia Swagger y endpoints”.

**Pasos:** con la API iniciada abre `http://localhost:3000/api/docs`. Desplázate hasta que se vean los grupos de autenticación, órdenes, clientes y vehículos. Captura la URL y los grupos de endpoints. Si quieres demostrar una solicitud, expande un `GET` público y pulsa **Try it out** y **Execute**; no expandas una respuesta de login que pueda mostrar un JWT.

### 3. Estado de las migraciones

**Dónde:** apartado 6, “Evidencia de migraciones aplicadas”.

**Pasos:** desde PowerShell en la raíz del repositorio ejecuta `docker compose exec api npm run migration:show:prod`. Captura la terminal completa con el comando y las migraciones marcadas como aplicadas (`[X]`). Si el comando falla o no muestra migraciones aplicadas, no uses esa captura como evidencia de éxito: primero revisa el estado de Docker y la base de datos.

### 4. Contenedores y cliente

**Dónde:** apartado 6, “Evidencia de cliente y contenedores activos”.

**Pasos:** en la raíz ejecuta `docker compose ps`. Captura donde se lean los servicios `postgres`, `api` y `web` con estado activo/saludable. Para demostrar la interfaz, captura aparte el cliente abierto en `http://localhost:5173`. Inserta ambas con pies de figura; no reduzcas las dos ventanas hasta hacer ilegible el texto.

### 5. CORS permitido y bloqueado

**Dónde:** apartado 6, “Evidencia CORS”.

**Pasos:** usa un origen permitido idéntico a `CORS_ORIGINS`, por ejemplo `http://localhost:5173`, y uno distinto, por ejemplo `http://localhost:4173`. Con la API activa, ejecuta en PowerShell:

```powershell
curl.exe -i -H "Origin: http://localhost:5173" http://localhost:3000/
curl.exe -i -H "Origin: http://localhost:4173" http://localhost:3000/
```

En la primera salida debe aparecer `Access-Control-Allow-Origin` con el origen permitido; en la segunda no debe aparecer ese encabezado. Captura cada resultado mostrando el comando, el encabezado y el origen. No uses un `CORS_ORIGINS=*` para producir la evidencia. Si el origen permitido no coincide con tu `.env`, sustituye únicamente el ejemplo por el valor configurado.

### 6. Pruebas de la API y del cliente

**Dónde:** apartado 8, “Pruebas/API” y “Pruebas/cliente”.

**Pasos API:** en una terminal desde la raíz ejecuta `npm test -- --runInBand`; captura el resumen final con el número de pruebas aprobadas y fallidas. Para la integración E2E hace falta PostgreSQL y `.env.test` configurado; ejecuta `npm run test:e2e` solo después de preparar esa base y captura su resumen por separado. No publiques variables reales.

**Pasos cliente:** abre una terminal en `web/`, ejecuta `npm test` y captura el resumen final. Para la compilación ejecuta `npm run build` en `web/` y captura la confirmación de compilación. El informe debe distinguir pruebas de build, y no afirmar resultados que no hayas ejecutado.

### 7. Construcción de imágenes Docker

**Dónde:** apartado 8, “Build Docker”.

**Pasos:** en la raíz ejecuta `docker compose build`. Espera al final de la construcción y captura las líneas de éxito para los servicios API y cliente. Si usas el job de CI, también puedes capturar el job **Build Docker images** completado en verde; indica en el pie que es el resultado de GitHub Actions.

### 8. GitHub Actions

**Dónde:** apartado 5, “Resultado del workflow en la rama principal”.

**Pasos:** sube/guarda la rama del proyecto en GitHub, abre el repositorio y entra en **Actions**. Selecciona una ejecución reciente del workflow **CI** correspondiente a la rama `main`; captura la vista donde el estado general y los jobs `API tests`, `Web tests and build` y `Build Docker images` aparezcan exitosos. Abre el job de contenedores en otra captura si hace falta para mostrar su resultado. Si no existe una ejecución aprobada para esta versión, deja el marcador pendiente.

### 9. Despliegue público

**Dónde:** apartado 7, evidencia de despliegue y login.

El propio informe indica que Render, Neon y Vercel aún no están publicados desde este entorno. Esta evidencia solo se obtiene después de configurar esos servicios. Cuando estén disponibles, completa las tres URLs reales; captura el cliente publicado con su dominio y una sesión iniciada, y captura `/api/docs` con el dominio de la API. No pongas claves o variables de entorno en las imágenes. Mientras no se publique, deja las URLs y este marcador pendientes; el despliegue propuesto no equivale a un despliegue realizado.

## Lista final para el Word

- Completa nombres del equipo, institución, asignatura, docente y fecha.
- Inserta las siete capturas existentes donde correspondan.
- Sustituye cada marcador de captura únicamente cuando tengas una imagen real del resultado descrito.
- Completa URLs públicas solo después de desplegar y comprobar los servicios.
- Revisa que cada pie de figura indique qué pantalla/resultado se ve y qué verifica.
- Abre el Word final y revisa que no haya imágenes cortadas, texto ilegible ni secretos visibles.
