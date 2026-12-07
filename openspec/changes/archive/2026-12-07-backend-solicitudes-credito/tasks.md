## 1. Proyecto

- [x] 1.1 `pom.xml` con Spring Boot 3.5, Java 21 y Maven Wrapper
- [x] 1.2 Configuración: `application.yml` (PostgreSQL por variables de entorno) y perfil de test con H2

## 2. Dominio y base

- [x] 2.1 Migración Flyway `V1__crear_solicitudes_credito.sql`
- [x] 2.2 Entidad `SolicitudCredito` y enum `EstadoSolicitud`
- [x] 2.3 `SolicitudCreditoRepository`

## 3. Cálculo

- [x] 3.1 `CalculadoraCuota` (francés, BigDecimal, tasa cero)
- [x] 3.2 Tests con valores conocidos

## 4. API

- [x] 4.1 DTOs (requests y responses) con Bean Validation
- [x] 4.2 `SolicitudCreditoService` con `@Transactional`
- [x] 4.3 `SolicitudCreditoController` (CRUD + simulación)
- [x] 4.4 Manejo de errores uniforme (400, 404, 409)

## 5. Tests de integración

- [x] 5.1 MockMvc + H2: alta, validaciones, listado con filtro, 404, edición, 409, baja, simulación
- [x] 5.2 `./mvnw verify` en verde
