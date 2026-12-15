# Proposal

## Why

Quien llega al proyecto (por el repo o por el sitio) no tiene cómo seguir conociendo al autor: no hay enlaces al portfolio, a LinkedIn ni a GitHub.

## What Changes

- El README muestra, debajo de la introducción, el nombre del autor con enlaces a su portfolio, LinkedIn y GitHub.
- Al final del recorrido 3D (árbol y saludo) aparecen tres enlaces: Portfolio, LinkedIn y GitHub.
- La versión simple muestra los mismos tres enlaces, debajo de "Entrar a la app".
- Los enlaces se abren en una pestaña nueva.
- `/app` y la sala no cambian: la app se sigue viendo como un producto y se muestra dentro del monitor 3D.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `experiencia-3d`: se agregan los enlaces de contacto al final del recorrido y en la versión simple.

## Impact

- `frontend/src/inicio/marca.ts` (las URLs, en un solo lugar), `frontend/src/inicio/VersionSimple.tsx`, `frontend/src/scene/Experiencia.tsx`, y un componente nuevo compartido para la fila de enlaces.
- `README.md`.
