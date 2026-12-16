# Spec Delta

## Purpose

Define cómo se sirve banco en internet: el frontend en una URL pública, la API en el mismo origen y el backend configurado solo por variables de entorno.

## ADDED Requirements

### Requirement: Frontend en una URL pública
La app SHALL estar disponible en una URL pública con HTTPS. La raíz muestra la intro 3D y las rutas de la app (`/app`, `/app/nueva` y las demás de React Router) SHALL responder con la app también cuando se entra directo o se recarga la página.

#### Scenario: Entrar a la raíz
- **WHEN** alguien abre la URL pública
- **THEN** se carga la intro 3D, igual que en `http://localhost:8090`

#### Scenario: Recargar una ruta interna
- **WHEN** alguien está en `/app/nueva` y recarga la página
- **THEN** se vuelve a mostrar la sala de nueva solicitud, sin un 404

### Requirement: API en el mismo origen
Los pedidos a `/api/*` hechos desde la URL pública SHALL llegar al backend publicado sin que el navegador hable con otro dominio, de modo que no haga falta CORS.

#### Scenario: Crear una solicitud desde la URL pública
- **WHEN** se completa la hoja de nueva solicitud y se envía
- **THEN** el pedido `POST /api/solicitudes` va al mismo dominio de la página y la solicitud queda guardada en la base

#### Scenario: Listar solicitudes
- **WHEN** se abre el expediente o la lista de solicitudes
- **THEN** se ven las solicitudes guardadas en la base publicada

### Requirement: Backend configurado por entorno
El backend SHALL tomar la conexión a la base (`DB_URL`, `DB_USER`, `DB_PASSWORD`) y el puerto (`PORT`) de variables de entorno. Sin `PORT` SHALL escuchar en 8080, para que Docker Compose siga igual. Ninguna credencial real SHALL quedar en el repositorio.

#### Scenario: Arranque en la plataforma
- **WHEN** la plataforma define `PORT` y las variables de la base
- **THEN** el backend escucha en ese puerto, Flyway deja el esquema al día y la API responde

#### Scenario: Arranque local sin cambios
- **WHEN** se corre `docker compose up --build`
- **THEN** todo funciona como antes, en `http://localhost:8090`

### Requirement: Backend dormido
Cuando el backend está dormido por inactividad, el primer pedido SHALL despertarlo. Si ese pedido falla o tarda demasiado, la app SHALL mostrar el mismo mensaje de error que ante cualquier falla de la API, y un reintento posterior SHALL funcionar. El README SHALL avisar de esta demora.

#### Scenario: Primer pedido después de un rato sin uso
- **WHEN** nadie usó la app por un rato y alguien abre la lista de solicitudes
- **THEN** la respuesta puede tardar, y si falla, al reintentar unos segundos después se ven las solicitudes
