# solicitudes-credito Specification

## Purpose
TBD - created by archiving change backend-solicitudes-credito. Update Purpose after archive.

## Requirements

### Requirement: Alta de solicitud
El sistema SHALL crear una solicitud con nombre del solicitante, DNI, monto,
plazo en meses y tasa nominal anual. La solicitud nueva queda en estado
`PENDIENTE`, con la cuota, el total a pagar y la fecha de creación calculados
por el servidor. Responde 201 con la solicitud creada y el header `Location`.

#### Scenario: Alta válida
- **WHEN** se envía `POST /api/solicitudes` con datos válidos
- **THEN** responde 201, estado `PENDIENTE`, cuota y total calculados

#### Scenario: Datos inválidos
- **WHEN** el DNI no tiene 7 u 8 dígitos, o el plazo está fuera de 3 a 60, o
  falta un campo obligatorio
- **THEN** responde 400 con un error por campo inválido (`campo` y `motivo`)

### Requirement: Consulta y listado
El sistema SHALL devolver una solicitud por id y el listado completo, del más
reciente al más antiguo, con filtro opcional por estado.

#### Scenario: Listado filtrado
- **WHEN** se pide `GET /api/solicitudes?estado=APROBADA`
- **THEN** responde 200 solo con las solicitudes aprobadas

#### Scenario: Solicitud inexistente
- **WHEN** se pide un id que no existe
- **THEN** responde 404 con el JSON de error uniforme

### Requirement: Edición solo de pendientes
El sistema SHALL permitir editar los datos y el estado de una solicitud
solamente mientras esté `PENDIENTE`, y SHALL recalcular la cuota y el total.

#### Scenario: Edición de una pendiente
- **WHEN** se envía `PUT /api/solicitudes/{id}` sobre una solicitud pendiente
- **THEN** responde 200 con los datos y la cuota actualizados

#### Scenario: Edición de una no pendiente
- **WHEN** la solicitud está `APROBADA` o `RECHAZADA`
- **THEN** responde 409 y no cambia nada

### Requirement: Baja
El sistema SHALL borrar una solicitud por id y responder 204, o 404 si no existe.

#### Scenario: Baja exitosa
- **WHEN** se envía `DELETE /api/solicitudes/{id}` de una solicitud existente
- **THEN** responde 204 y la solicitud deja de existir

### Requirement: Cálculo de cuota
El sistema SHALL calcular la cuota con el sistema francés, usando la tasa
mensual igual a la tasa nominal anual dividida 12, con precisión decimal (sin
punto flotante) y redondeo a 2 decimales (mitad hacia arriba). Con tasa 0 la
cuota es monto / plazo. El total a pagar es cuota × plazo.

#### Scenario: Valor conocido
- **WHEN** monto 100000, tasa 12 % anual, plazo 12 meses
- **THEN** cuota 8884.88 y total 106618.56

#### Scenario: Tasa cero
- **WHEN** monto 1200, tasa 0, plazo 12 meses
- **THEN** cuota 100.00 y total 1200.00

### Requirement: Simulación
El sistema SHALL calcular cuota y total para monto, plazo y tasa dados, sin
guardar nada, con las mismas validaciones del alta.

#### Scenario: Simulación válida
- **WHEN** se envía `POST /api/solicitudes/simulacion` con datos válidos
- **THEN** responde 200 con `cuota` y `totalAPagar`

### Requirement: Error uniforme
Todas las respuestas de error SHALL tener la forma
`{ estado, error, mensaje, errores: [{ campo, motivo }] }`.

#### Scenario: JSON mal formado
- **WHEN** el cuerpo no es JSON válido o trae un estado desconocido
- **THEN** responde 400 con la forma uniforme
