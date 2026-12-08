# Spec Delta

## MODIFIED Requirements

### Requirement: Hoja de solicitud
La hoja SHALL contener el formulario de alta con el mismo comportamiento que el
clásico: validación antes de enviar, vista previa de cuota, errores 400 debajo de
cada campo y botón bloqueado mientras envía. Al crear, la hoja SHALL cerrarse, el
personaje SHALL seguir en la sala y SHALL aparecer el aviso "Solicitud creada. La
podés ver en la oficina."; la hoja SHALL quedar en blanco para la próxima. Mientras
la hoja está abierta, las teclas SHALL escribir en el formulario y no mover al
personaje. Escape o "Cancelar" SHALL cerrar la hoja y devolver el foco a la sala sin
perder lo escrito hasta salir de la pantalla.

#### Scenario: Crear desde la hoja
- **WHEN** se completa la hoja con datos válidos y se envía
- **THEN** se crea la solicitud, la hoja se cierra, la sala sigue en pantalla con el
  aviso "Solicitud creada. La podés ver en la oficina." y el foco vuelve a la sala

#### Scenario: Hoja en blanco después de crear
- **WHEN** después de crear se vuelve a abrir la hoja
- **THEN** todos los campos están vacíos

#### Scenario: Error de validación en la hoja
- **WHEN** se envía la hoja con el DNI vacío
- **THEN** el error aparece debajo del DNI y el foco va a ese campo

#### Scenario: Escribir una W
- **WHEN** con la hoja abierta se escribe "Walter" en el nombre
- **THEN** el texto queda en el campo y el personaje no se mueve

#### Scenario: Cerrar y volver
- **WHEN** se cierra la hoja con Escape y se la vuelve a abrir
- **THEN** los datos escritos siguen ahí

### Requirement: Accesibilidad de la sala
La sala SHALL tener un nombre accesible y las instrucciones de control en texto
visible, que mencionen la mesa y la oficina. Las acciones esenciales (abrir la hoja,
abrir el expediente, pasar al clásico) SHALL poder hacerse con botones comunes además
del teclado de juego. Al cambiar de habitación SHALL anunciarse en qué habitación
está el personaje.

#### Scenario: Lector de pantalla
- **WHEN** un lector de pantalla llega a la sala
- **THEN** anuncia "Sala del banco" y las instrucciones de movimiento e interacción

#### Scenario: Anuncio de habitación
- **WHEN** el personaje entra a la oficina
- **THEN** se anuncia "Oficina de gerencia"
