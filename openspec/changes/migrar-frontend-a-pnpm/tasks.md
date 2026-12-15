# Tasks

## 1. Lockfile y gestor

- [x] 1.1 En `frontend/`, generar `pnpm-lock.yaml` con `pnpm import` y verificar que el archivo exista y mantenga las versiones del `package-lock.json`
- [x] 1.2 Agregar `"packageManager": "pnpm@10.34.5"` a `frontend/package.json` y borrar `frontend/package-lock.json`. Verificar con `git status`
- [x] 1.3 Reinstalar con `pnpm install --frozen-lockfile`, sin avisos de builds ignorados. Si aparecen, aprobarlos en `pnpm-workspace.yaml` y volver a instalar
- [x] 1.4 Verificar que `pnpm run lint`, `pnpm run build` y `pnpm test` pasan

## 2. Docker

- [x] 2.1 Pasar `frontend/Dockerfile` a corepack + `pnpm install --frozen-lockfile` + `pnpm run build` y verificar que `docker compose build frontend` termina bien
- [x] 2.2 Pasar el comando de `frontend-dev` en `docker-compose.yml` a pnpm (hash sobre `pnpm-lock.yaml`, `CI=true`) y verificar que `docker compose --profile dev up frontend-dev` sirve Vite en http://localhost:5173

## 3. Documentación

- [x] 3.1 Reemplazar los comandos npm por pnpm en `README.md` y `CLAUDE.md`, y verificar que `grep -nw "npm" README.md CLAUDE.md` ya no muestre comandos del frontend con npm
