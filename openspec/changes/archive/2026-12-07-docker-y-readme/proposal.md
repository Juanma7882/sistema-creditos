## Por qué

Etapa 3: la consigna pide levantar base, backend y frontend con un solo comando,
y un README en español con las decisiones y su porqué, más el guion de un video
de 2 minutos.

## Qué cambia

- `docker-compose.yml` con PostgreSQL, backend y frontend (nginx).
- Dockerfiles de varias etapas para backend y frontend.
- nginx sirve el build de React y reenvía `/api` al backend (un solo origen, sin CORS).
- `README.md` en español y `docs/guion-video.md`.

## Capacidades

Sin cambios de comportamiento de la API ni de la interfaz (`skip_specs`).

## Impacto

- Archivos nuevos en la raíz, `backend/` y `frontend/`. El código de la aplicación no cambia.
