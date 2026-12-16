# Tasks

## 1. Backend listo para Render

- [x] 1.1 En `application.yml`, `server.port: ${PORT:8080}` y `server.forward-headers-strategy: framework`; verificar con `cd backend && ./mvnw verify` en verde
- [x] 1.2 En `backend/Dockerfile`, agregar `-XX:MaxRAMPercentage=75` al `ENTRYPOINT`; verificar que `docker compose up --build` levanta y `http://localhost:8090/api/solicitudes` responde 200
- [x] 1.3 Crear `render.yaml` en la raíz (web service `banco-backend`, `runtime: docker`, `rootDir: backend`, plan `free`, `healthCheckPath: /api/solicitudes`, `DB_URL`/`DB_USER`/`DB_PASSWORD` con `sync: false`); verificar que no tiene ninguna credencial

## 2. Frontend listo para Vercel

- [x] 2.1 Crear `frontend/vercel.json` con el rewrite de `/api/:path*` al backend, el fallback de rutas a `/index.html` y el `Cache-Control` inmutable de `/assets/*`; verificar que es JSON válido y que `pnpm build` sigue pasando

## 3. Servicios externos (los crea el usuario, con guía)

- [x] 3.1 Usuario: crear la base en Neon y armar `DB_URL` con la conexión directa y `?sslmode=require`
- [ ] 3.2 Usuario: crear el Blueprint en Render desde el repo y cargar las tres variables; verificar que `https://<servicio>.onrender.com/api/solicitudes` responde 200 con `[]`
- [ ] 3.3 Completar la URL real del backend en `frontend/vercel.json`, commitear y pushear
- [ ] 3.4 Crear el proyecto en Vercel desde el repo (raíz `frontend/`, Vite, `ENABLE_EXPERIMENTAL_COREPACK=1`) y desplegar; verificar que el deploy queda `READY`

## 4. Comprobación de punta a punta y documentación

- [ ] 4.1 En la URL pública: la intro 3D carga, recargar `/app/nueva` no da 404, se crea una solicitud desde la sala y aparece en el expediente
- [ ] 4.2 README: sección "Publicado en" con la URL pública y el aviso de que el primer pedido puede tardar porque el backend gratis se duerme; verificar que los enlaces abren
