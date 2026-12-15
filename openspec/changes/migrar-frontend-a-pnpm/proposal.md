# Proposal

## Why

El frontend de `banco` usa npm (`package-lock.json`, `npm ci` en Docker), pero el usuario trabaja con pnpm en el resto de sus proyectos. Unificar el gestor evita cambiar de herramienta según el repo y da instalaciones más rápidas y estrictas (sin dependencias fantasma).

## What Changes

- El frontend pasa a pnpm: `pnpm-lock.yaml` generado con `pnpm import` desde el `package-lock.json` actual (mismas versiones resueltas) y `package-lock.json` eliminado. **BREAKING** para quien siga usando `npm ci`/`npm install` en `frontend/`.
- La versión de pnpm queda fijada en `package.json` → `packageManager`.
- `frontend/Dockerfile` instala con pnpm (corepack) y `pnpm install --frozen-lockfile`.
- El servicio `frontend-dev` de `docker-compose.yml` instala y levanta Vite con pnpm, y decide si reinstalar mirando `pnpm-lock.yaml`.
- README y `CLAUDE.md` del proyecto pasan a mostrar los comandos con pnpm.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna: es un cambio de herramientas de build; la app se comporta igual. El cambio declara `skip_specs: true`.

## Impact

- `frontend/package.json`, `frontend/pnpm-lock.yaml` (nuevo), `frontend/package-lock.json` (se borra).
- `frontend/Dockerfile`, `docker-compose.yml` (servicio `frontend-dev`).
- `README.md`, `CLAUDE.md`.
- El volumen `frontend-dev-modules` tiene un `node_modules` armado por npm: pnpm lo reemplaza en el primer arranque.
