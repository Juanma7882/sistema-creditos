# Design

## Context

En local, nginx sirve el build de Vite y reenvía `/api/` al contenedor del backend (`frontend/nginx.conf`); el navegador ve un solo origen. El backend es Spring Boot 3.5 con Java 21, se arma con `backend/Dockerfile` (multi-etapa, JRE alpine, usuario sin root) y lee la base de `DB_URL`, `DB_USER` y `DB_PASSWORD`; el puerto está fijo en 8080 en `application.yml`. Flyway maneja el esquema. Vercel solo sirve el frontend estático, por eso el backend y la base van afuera (ver proposal.md).

## Goals / Non-Goals

**Goals:**
- Reproducir en internet el mismo esquema que en local: un origen para la página y la API.
- Que el repo tenga toda la configuración de despliegue y ningún secreto.

**Non-Goals:**
- Dominio propio, CI/CD propio o monitoreo.
- Evitar que el backend gratis se duerma (no se agrega ningún "ping" para mantenerlo despierto).
- Cambiar Docker Compose o el flujo de desarrollo.

## Decisions

**1. Reenvío de `/api` con rewrites de Vercel, no CORS.** `frontend/vercel.json` reescribe `/api/:path*` a `https://<servicio>.onrender.com/api/:path*`. Es el equivalente del `proxy_pass` de nginx: el frontend sigue llamando a `/api/solicitudes` sin saber dónde está el backend, no se toca código del frontend ni se configura CORS en Spring. Alternativa descartada: una variable `VITE_API_URL` con la URL de Render y CORS en el backend; obliga a cambiar código y a mantener una lista de orígenes.

**2. Fallback de rutas.** Un segundo rewrite manda cualquier otra ruta a `/index.html`. Vercel resuelve primero los archivos que existen, así que `/assets/*` y `favicon.svg` se sirven tal cual. Los `/assets/*` llevan `Cache-Control: public, max-age=31536000, immutable`, como en nginx.

**3. Build en Vercel.** Proyecto con raíz `frontend/`, framework Vite, salida `dist`. La versión de pnpm se fija en `vercel.json` (`installCommand` y `buildCommand` con `npx pnpm@<versión de packageManager>`). Primero se probó `ENABLE_EXPERIMENTAL_COREPACK=1`, pero Vercel busca `packageManager` en la raíz del repo y no en `frontend/`: usó su pnpm viejo, ignoró el lockfile y falló con `ERR_INVALID_THIS`.

**4. Backend en Render con el Dockerfile actual.** `render.yaml` (Blueprint) define un web service `runtime: docker`, `rootDir: backend`, plan `free`, `healthCheckPath: /api/solicitudes`, y las variables `DB_URL`, `DB_USER`, `DB_PASSWORD` con `sync: false` (se cargan en el panel, no en el repo). Render le pasa `PORT`; `application.yml` pasa a `server.port: ${PORT:8080}`. Alternativa descartada: Railway o Fly.io; Render tiene plan gratis sin tarjeta y lee el Dockerfile tal cual.

**5. Memoria de la JVM.** El plan gratis tiene 512 MB. En el `ENTRYPOINT` se agrega `-XX:MaxRAMPercentage=75` para que el heap se calcule sobre el límite del contenedor y deje lugar al resto de la JVM. No cambia nada en local.

**6. Headers de proxy.** Detrás de Vercel y Render, Spring recibe `X-Forwarded-*`. Con `server.forward-headers-strategy: framework` el header `Location` del 201 se arma con el host público y no con el interno de Render.

**7. Base en Neon.** PostgreSQL gratis que no vence (la de Render se borra a los 30 días). `DB_URL` usa la conexión directa (no la `-pooler`), porque Flyway y el pool de Hikari se llevan mejor con sesiones normales, y termina en `?sslmode=require`. El proyecto de Neon (`winter-lake-19930621`) está en São Paulo (`aws-sa-east-1`); Render no tiene región en Sudamérica, así que el backend va en Virginia, la más cercana.

## Risks / Trade-offs

- [El backend se duerme tras ~15 min sin uso y Spring tarda en arrancar; el primer pedido puede pasar el tiempo máximo del rewrite de Vercel y fallar] → la app ya muestra un error ante fallas de la API; el README avisa la demora; reintentar funciona.
- [La URL de Render se conoce recién al crear el servicio] → `vercel.json` se completa con esa URL antes del primer despliegue del frontend; el nombre `banco-backend` ya estaba tomado en Render, así que la URL quedó `https://banco-backend-rc05.onrender.com`.
- [Neon gratis suspende la base sin uso] → se despierta sola en el primer pedido, en menos de un segundo.
- [Vercel no reenvía el host público al backend: el `Location` del 201 sale con el host de Render, aunque esté `forward-headers-strategy`] → el frontend no lee ese header (usa el cuerpo de la respuesta); comprobado en la URL pública.
- [Cualquiera con la URL puede crear o borrar solicitudes] → los datos de ejemplo son ficticios (ya lo dice el README); es una demo, no hay login.

## Migration Plan

1. Usuario: crear la base en Neon y copiar host, usuario y contraseña.
2. Usuario: en Render, "New → Blueprint" sobre el repo de GitHub; cargar `DB_URL`, `DB_USER`, `DB_PASSWORD`; esperar el primer deploy y comprobar `https://<servicio>.onrender.com/api/solicitudes`.
3. Completar `vercel.json` con esa URL, commitear y pushear.
4. Crear el proyecto en Vercel desde el repo (raíz `frontend/`) y desplegar.
5. Vuelta atrás: borrar el proyecto de Vercel y el servicio de Render; el repo sigue funcionando en local sin cambios.
