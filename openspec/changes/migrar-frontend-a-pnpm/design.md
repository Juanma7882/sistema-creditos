# Design

## Context

Ver proposal.md (Why). Situación actual relevante:

- `frontend/` tiene `package-lock.json` y ningún paquete del lockfile declara scripts de instalación (`hasInstallScript`). Los binarios nativos (rolldown, oxlint, etc.) llegan como `optionalDependencies` por plataforma.
- Imagen base `node:22-alpine`, que trae corepack.
- En la máquina del usuario está pnpm 10.34.5 global.
- `frontend-dev` monta `./frontend` y guarda `node_modules` en el volumen `frontend-dev-modules`. Reinstala solo si cambió el hash del lockfile (`node_modules/.lock.sha`).

## Goals / Non-Goals

**Goals:**
- Mismas versiones de dependencias antes y después (sin actualizar nada).
- `docker compose up --build` y `docker compose --profile dev up` funcionan igual que hoy.

**Non-Goals:**
- Actualizar dependencias o pasar a pnpm 11+.
- Convertir el repo en un workspace pnpm (el backend es Maven).

## Decisions

- **Lockfile con `pnpm import`** en lugar de `pnpm install` desde cero: conserva las versiones resueltas por npm, así el cambio no mete actualizaciones escondidas. Después, `pnpm install` para armar `node_modules` y verificar.
- **`packageManager: "pnpm@10.34.5"`**: es la versión instalada en la máquina, y corepack la respeta en Docker, así que local y contenedores usan la misma. Alternativa descartada: instalar pnpm con `npm i -g pnpm` en la imagen, que deja la versión suelta.
- **Sin `allowBuilds` ni `onlyBuiltDependencies` por ahora**: ningún paquete tiene scripts de instalación, así que no hay builds que aprobar. Si pnpm avisa de builds ignorados al instalar, se aprueban esos paquetes puntuales en `pnpm-workspace.yaml` (lección de `ecomerce`: `ERR_PNPM_IGNORED_BUILDS`).
- **Dockerfile**: `corepack enable`, `COPY package.json pnpm-lock.yaml`, `pnpm install --frozen-lockfile` y `pnpm run build`. Se mantiene la capa de dependencias separada del código.
- **`frontend-dev`**: mismo esquema de hash, pero sobre `pnpm-lock.yaml`. La caché de pnpm va en un volumen propio (`frontend-dev-pnpm-store`, con `--store-dir /pnpm-store`): sin eso, pnpm la creaba en `/app/.pnpm-store`, dentro de la carpeta montada del repo, porque `node_modules` está en otro volumen. Se instala con `CI=true` para que pnpm no se trabe pidiendo confirmación al encontrar el `node_modules` viejo de npm en el volumen (sin TTY daría `ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`).

## Risks / Trade-offs

- [pnpm es estricto: un import de un paquete que no está en `package.json` deja de resolver] → correr lint, build y tests con pnpm. Si algo falla, se declara la dependencia que faltaba.
- [El volumen `frontend-dev-modules` viejo] → `CI=true` permite que pnpm lo purgue solo. Si igual falla: `docker compose --profile dev down -v` y volver a levantar.
- [El store de pnpm dentro del contenedor está en otro filesystem que el volumen] → pnpm copia en vez de enlazar. Es solo más lento la primera vez.

## Migration Plan

Commit único. Rollback: `git revert`, que devuelve `package-lock.json` y los comandos npm.
