## Contexto

Backend de la mini feature. Stack fijado por la consigna: Spring Boot 3, Java 21,
Maven, Spring Data JPA, PostgreSQL y Flyway. Todo el código en español (decisión 6).

## Decisiones

- **Capas simples:** controller → service → repository, más una clase aparte
  `CalculadoraCuota` sin dependencias de Spring, para testearla con `new`.
- **Spring Boot 3.5.16:** la última de la línea 3 (la consigna pide 3).
  Initializr ya solo ofrece la 4, así que el `pom.xml` se armó a mano.
- **Dinero:** `BigDecimal` en Java y `NUMERIC(15,2)` en la base. Tasa en
  porcentaje (`75.50` = 75,50 % TNA) como `NUMERIC(6,2)`.
- **Cuota:** cálculo intermedio con `MathContext.DECIMAL128` (34 dígitos) y
  redondeo final explícito a 2 decimales `HALF_UP`. Tasa mensual = TNA / 12
  (convención de la tasa nominal anual en Argentina).
- **Total = cuota × plazo:** lo que la persona paga de verdad. Con tasa 0 y una
  división no exacta puede diferir del monto en centavos (documentado).
- **Estado en la edición:** el `PUT` recibe también el estado. Así se aprueba o
  rechaza una pendiente; desde ese momento queda bloqueada (409).
- **Requests separados:** `CrearSolicitudRequest` (sin estado) y
  `ActualizarSolicitudRequest` (con estado obligatorio). Records de Java, sin Lombok.
- **Errores:** un `@RestControllerAdvice` arma siempre `ErrorRespuesta`.
  Excepciones propias: `SolicitudNoEncontradaException` (404) y
  `SolicitudNoEditableException` (409).
- **Fecha de creación:** `Instant` asignado en `@PrePersist`, columna
  `TIMESTAMP WITH TIME ZONE`.
- **Tests:** H2 en modo PostgreSQL, con las mismas migraciones de Flyway, así
  se prueba también el SQL.
- **Sin CORS:** el front va a llamar por un proxy (Vite en desarrollo, nginx en
  Docker), así que el navegador ve un solo origen.

## Riesgos

- H2 no es idéntico a PostgreSQL: el SQL de la migración usa solo sintaxis
  común a los dos. Docker Compose prueba contra PostgreSQL real.
- Sin bloqueo optimista: dos ediciones simultáneas pisan la última. Aceptable
  para el alcance; posible mejora con `@Version`.
