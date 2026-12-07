# CLAUDE.md — banco

> Instrucciones de proyecto. Complementa la forma de trabajo global
> (`~/.claude/CLAUDE.md`): SDD con OpenSpec + codebase-memory + Engram + skills.

## Proyecto

- **Qué es:** mini feature full stack de solicitudes de crédito (pantalla, endpoint y base), con una capa 3D opcional. Para Kala.init.
- **Estado:** etapa 1 (backend + tests) terminada el 2026-12-07. Sigue la etapa 2: el frontend.

## Stack

- Backend (`backend/`): Spring Boot 3.5.16, Java 21, Maven Wrapper, Spring Data JPA, Flyway.
- Base de datos: PostgreSQL (H2 en modo PostgreSQL solo en tests).
- Tests: JUnit 5 + MockMvc → `cd backend && ./mvnw verify`.
- Frontend (`frontend/`, pendiente): React + TypeScript, Redux Toolkit, Zod, Tailwind; escena 3D en `frontend/src/scene/`.
- Código, specs y README en español (decisión del usuario).

## Convenciones

- Idioma de specs y documentación: español.
- Todo cambio no trivial pasa por OpenSpec: `/opsx:explore` → `/opsx:propose` →
  `/opsx:apply` → `/opsx:archive`.
- Specs vigentes en `openspec/specs/`, cambios en curso en `openspec/changes/`.

## Memoria

- Engram escribe en el proyecto `banco` (ver `.engram/config.json`).
- codebase-memory: reindexar tras cambios estructurales grandes.
