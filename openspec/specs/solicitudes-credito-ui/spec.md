# solicitudes-credito-ui Specification

## Purpose
TBD - created by archiving change frontend-solicitudes-credito. Update Purpose after archive.

## Requirements

### Requirement: Listado con filtro
La interfaz SHALL mostrar las solicitudes con nombre, DNI, monto, plazo, tasa,
cuota, total, estado y fecha, y SHALL permitir filtrar por estado. El filtro
queda en la URL (`/app?estado=APROBADA`).

#### Scenario: Cargando
- **WHEN** la lista se está pidiendo
- **THEN** se ven esqueletos en lugar de tarjetas

#### Scenario: Vacío
- **WHEN** no hay solicitudes
- **THEN** se ve un estado vacío con un botón para crear la primera

#### Scenario: Error de red
- **WHEN** la API no responde
- **THEN** se ve un banner de error con el botón "Reintentar"

### Requirement: Alta y edición con validación
El formulario SHALL validar con las mismas reglas que el backend antes de
enviar, SHALL bloquear el botón mientras envía y SHALL mostrar los errores 400
del servidor debajo del campo correspondiente. Al fallar la validación, el foco
va al primer campo con error.

#### Scenario: Error del servidor en un campo
- **WHEN** el backend responde 400 con `errores: [{campo: "dni", ...}]`
- **THEN** el mensaje aparece debajo del campo DNI, asociado con `aria-describedby`

#### Scenario: Editar una no pendiente
- **WHEN** se abre la edición de una solicitud aprobada o rechazada, o el backend responde 409
- **THEN** se informa que solo se editan pendientes y no se permite guardar

### Requirement: Vista previa de cuota
Mientras se escribe, la interfaz SHALL mostrar la cuota y el total que devuelve
el endpoint de simulación, sin hacer cálculos de dinero en el navegador.

#### Scenario: Datos completos
- **WHEN** monto, plazo y tasa son válidos
- **THEN** tras una pausa breve se muestran la cuota y el total formateados en es-AR

### Requirement: Baja con confirmación
La interfaz SHALL pedir confirmación antes de borrar una solicitud.

#### Scenario: Confirmar baja
- **WHEN** se confirma el borrado
- **THEN** la solicitud desaparece de la lista

### Requirement: Formato de dinero
Montos, cuotas y totales SHALL mostrarse con `Intl.NumberFormat` en `es-AR` (pesos).

#### Scenario: Cuota
- **WHEN** la API devuelve `8884.88`
- **THEN** se muestra `$ 8.884,88`
