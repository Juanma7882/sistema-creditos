# Proposal

## Why

Hoy banco solo se puede ver levantándolo con Docker en la máquina propia. Para mostrarlo (portfolio, README, video de demo) hace falta una URL pública donde la app ande entera: la intro 3D, la sala y las solicitudes guardándose en una base de verdad.

## What Changes

- El frontend se publica en Vercel. Las rutas de React Router (`/app`, `/app/nueva`, etc.) responden también al recargar la página, y los archivos de `/assets` se cachean como en nginx.
- Vercel reenvía `/api/*` al backend. El navegador sigue viendo un solo origen, igual que con nginx en local, así que no hace falta CORS.
- El backend se publica en Render con el mismo `Dockerfile` de hoy, descrito en un `render.yaml` en la raíz del repo.
- El backend toma el puerto de la variable `PORT` (con 8080 por defecto) y limita la memoria de la JVM para entrar en los 512 MB del plan gratis.
- La base es PostgreSQL en Neon (plan gratis, no vence). La conexión viaja con SSL. Flyway crea el esquema en el primer arranque, como en local.
- El README suma una sección "Publicado en" con la URL y la aclaración de que el backend gratis se duerme y el primer pedido tarda.
- Docker Compose y el desarrollo local no cambian.

## Capabilities

### New Capabilities

- `publicacion`: cómo se sirve la app en internet: rutas del frontend, reenvío de la API al backend, configuración del backend por variables de entorno y comportamiento esperado cuando el backend está dormido.

### Modified Capabilities

Ninguna. Lo que hace la app (solicitudes, sala, intro) no cambia.

## Impact

- Archivos nuevos: `frontend/vercel.json`, `render.yaml`.
- `backend/src/main/resources/application.yml` (puerto por variable y headers de proxy) y `backend/Dockerfile` (opciones de memoria de la JVM).
- `README.md`.
- Servicios externos: Vercel (proyecto nuevo, raíz `frontend/`), Render (web service Docker) y Neon (base PostgreSQL). Las cuentas de Render y Neon las crea el usuario; las credenciales de la base van solo en el panel de Render, nunca en el repo.
