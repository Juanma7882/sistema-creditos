# CLAUDE.md — banco

> Instrucciones de proyecto. Complementa la forma de trabajo global
> (`~/.claude/CLAUDE.md`): SDD con OpenSpec + codebase-memory + Engram + skills.

## Proyecto

- **Qué es:** mini feature full stack de solicitudes de crédito (pantalla, endpoint y base), con una capa 3D opcional.
- **Estado:** etapas 1 a 4 terminadas el 2026-12-07 (la capa 3D tiene árbol y saludo provisionales hasta que lleguen las referencias del usuario).
- **Sala de nueva solicitud** (cambio `sala-juego-solicitud`, 2026-12-07): `/app/nueva` es una sala 2D en pixel art (`frontend/src/sala/`, canvas propio, piso y paredes CC0 de Kenney; muebles y personajes propios generados con `frontend/scripts/dibujar-muebles.py` y `dibujar-personajes.py`, juntados por `armar-atlas.py`, que también genera `src/sala/atlas.ts`); la hoja de la mesa reusa `FormularioSolicitud`. `?modo=clasico` / `?modo=sala`.
- **Oficina de gestión** (cambio `sala-oficina-gestion`, 2026-12-07): por la puerta "Gerencia" del salón se pasa a la oficina (`crearSala()` → salón y oficina, unidos por puertas); el escritorio abre el expediente (`sala/Expediente.tsx`) para ver, filtrar, aprobar, rechazar, editar y borrar con los thunks de siempre. Crear desde la mesa ya no sale de la sala. Dos `FormularioSolicitud` montados a la vez necesitan `prefijoIds`.
- **Levantar:** `docker compose up --build` → http://localhost:8090
- **Dev con recarga al instante:** `docker compose --profile dev up` → Vite con HMR en http://localhost:5173 (servicio `frontend-dev`, código montado, polling por Windows, `node_modules` en un volumen propio). `--watch` rearma las imágenes cuando cambia el código.

## Stack

- Backend (`backend/`): Spring Boot 3.5.16, Java 21, Maven Wrapper, Spring Data JPA, Flyway.
- Base de datos: PostgreSQL (H2 en modo PostgreSQL solo en tests).
- Tests: JUnit 5 + MockMvc → `cd backend && ./mvnw verify`.
- Frontend (`frontend/`): Vite 8, React 19 + TS, Redux Toolkit, React Router 7, Zod 4, Tailwind 4 → gestor pnpm (versión fijada en `packageManager`): `pnpm test`, `pnpm build`, `pnpm lint`. Dev: `API_URL=http://localhost:PUERTO pnpm dev` (el 8080 local lo ocupa un Apache). Escena 3D (etapa 4) en `frontend/src/scene/`, con lazy.
- Código, specs y README en español (decisión del usuario).

## Convenciones

- Idioma de specs y documentación: español.
- Todo cambio no trivial pasa por OpenSpec: `/opsx:explore` → `/opsx:propose` →
  `/opsx:apply` → `/opsx:archive`.
- Specs vigentes en `openspec/specs/`, cambios en curso en `openspec/changes/`.

## Memoria

- Engram escribe en el proyecto `banco` (ver `.engram/config.json`).
- codebase-memory: reindexar tras cambios estructurales grandes.
