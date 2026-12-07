## Por qué

Mini feature full stack de solicitudes de crédito, parecida a la consigna de la
semana 4 de Kala.init. Esta primera etapa es el backend: la API REST, la base de
datos y los tests. El frontend, Docker y la capa 3D van en cambios aparte.

## Qué cambia

- API REST `/api/solicitudes` con alta, consulta, listado con filtro por estado,
  edición y baja.
- Endpoint `POST /api/solicitudes/simulacion`: calcula cuota y total sin guardar
  nada, para que el front muestre la vista previa sin repetir el cálculo.
- Cálculo de cuota con sistema francés, en BigDecimal, con redondeo explícito y
  caso especial para tasa cero.
- Validaciones que responden 400 con un JSON de error uniforme (campo y motivo).
- Códigos HTTP: 201, 200, 204, 400, 404 y 409 (editar una solicitud que ya no
  está pendiente).
- Esquema de PostgreSQL versionado con Flyway.

## Capacidades

### Nuevas
- `solicitudes-credito`: gestión de solicitudes de crédito y cálculo de cuota.

### Modificadas
_(ninguna)_

## Fuera de alcance

- Tabla de cuotas mes a mes.
- Autenticación y usuarios.
- Paginación del listado.

## Impacto

- Nueva carpeta `backend/` (Spring Boot 3.5, Java 21, Maven).
- Base de datos PostgreSQL; H2 solo en tests.
