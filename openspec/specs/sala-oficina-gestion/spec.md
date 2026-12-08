# sala-oficina-gestion Specification

## Purpose
Permite gestionar las solicitudes de crédito (ver, filtrar, aprobar, rechazar,
editar y borrar) desde un escritorio en una oficina de la sala jugable, sin salir
del recorrido.

## Requirements

### Requirement: Oficina unida al salón por una puerta
La sala SHALL tener una oficina además del salón. Una puerta en la pared del fondo
del salón, señalada con el cartel "Gerencia", SHALL llevar a la oficina, y la puerta
de la oficina SHALL llevar de vuelta al salón. Al cruzar una puerta, el personaje
SHALL aparecer del lado de adentro de la puerta de destino, mirando hacia el interior
de la habitación, con un fundido breve que se omite con "reducir movimiento". El
paso SHALL ocurrir al caminar sobre la puerta, sin apretar ninguna tecla.

#### Scenario: Entrar a la oficina
- **WHEN** el personaje camina por la puerta "Gerencia" del salón
- **THEN** aparece en la oficina, junto a su puerta, y la cámara muestra la oficina

#### Scenario: Volver al salón
- **WHEN** el personaje camina por la puerta de la oficina
- **THEN** aparece en el salón, delante de la puerta "Gerencia"

#### Scenario: No rebota entre puertas
- **WHEN** el personaje acaba de aparecer junto a una puerta y no se mueve
- **THEN** sigue en esa habitación

### Requirement: Escritorio de gestión
La oficina SHALL tener un escritorio con papeles y cuadernos. Cerca del escritorio
SHALL aparecer un aviso con la tecla E y el botón "Usar el escritorio". Con E, Enter,
Espacio o el botón SHALL abrirse el expediente encima de la sala, y mientras está
abierto el personaje no se mueve. Escape o "Cerrar" SHALL cerrar el expediente y
devolver el foco a la sala.

#### Scenario: Abrir el expediente
- **WHEN** el personaje está junto al escritorio y se aprieta E
- **THEN** se abre el expediente con el título "Solicitudes" y el foco queda dentro

#### Scenario: Cerrar el expediente
- **WHEN** el expediente está abierto y se aprieta Escape
- **THEN** se cierra y el foco vuelve a la sala

### Requirement: Fichas y filtro por cuaderno
El expediente SHALL pedir las solicitudes al backend cada vez que se abre y SHALL
mostrarlas como fichas con nombre, DNI, fecha, monto, plazo, tasa, cuota, total y
estado. Los cuadernos Pendientes, Aprobadas, Rechazadas y Todas SHALL funcionar como
pestañas que filtran por estado; al abrir, el cuaderno elegido SHALL ser Pendientes.
Mientras carga SHALL verse un esqueleto; sin resultados, un mensaje de vacío acorde
al cuaderno; si falla, el error con "Reintentar".

#### Scenario: Abre en Pendientes
- **WHEN** se abre el expediente y hay dos pendientes y una aprobada
- **THEN** se ven las dos pendientes y el cuaderno Pendientes figura como elegido

#### Scenario: Cambiar de cuaderno
- **WHEN** se elige el cuaderno Aprobadas
- **THEN** se piden las aprobadas y se ven solo esas

#### Scenario: Backend caído
- **WHEN** el pedido de solicitudes falla por red
- **THEN** se ve el mensaje de error y el botón "Reintentar" vuelve a pedirlas

### Requirement: Aprobar y rechazar
Cada ficha pendiente SHALL ofrecer "Aprobar" y "Rechazar". Antes de cambiar el estado
SHALL pedirse confirmación avisando que después ya no se podrá editar. Al confirmar,
SHALL guardarse en el backend la solicitud con el nuevo estado y los mismos datos, y
la ficha SHALL mostrar el sello "APROBADA" o "RECHAZADA". Si la ficha ya no pertenece
al cuaderno elegido, SHALL salir de él después del sello. Si el backend rechaza el
cambio (por ejemplo, porque otra persona ya la decidió), SHALL mostrarse el mensaje
del error y la lista SHALL volver a pedirse.

#### Scenario: Aprobar una pendiente
- **WHEN** en la ficha de una pendiente se elige "Aprobar" y se confirma
- **THEN** el backend recibe la solicitud con estado APROBADA, la ficha muestra el
  sello y deja de verse en Pendientes

#### Scenario: Arrepentirse
- **WHEN** se elige "Rechazar" y en la confirmación se elige "Cancelar"
- **THEN** no se envía nada y la ficha sigue pendiente

#### Scenario: Ya decidida por otro lado
- **WHEN** se confirma "Aprobar" y el backend responde 409
- **THEN** se ve el mensaje del error y la lista se vuelve a pedir

#### Scenario: Decididas sin botones
- **WHEN** se mira una ficha aprobada o rechazada
- **THEN** no ofrece "Aprobar", "Rechazar" ni "Editar"

### Requirement: Editar desde el expediente
Cada ficha pendiente SHALL ofrecer "Editar", que SHALL mostrar dentro del expediente
el formulario de edición con los datos de la solicitud y el mismo comportamiento que
la pantalla de edición (validación, vista previa de cuota, errores 400 debajo de cada
campo). Al guardar SHALL volver a las fichas con la ficha actualizada; "Cancelar"
SHALL volver a las fichas sin cambios.

#### Scenario: Editar el monto
- **WHEN** se edita una pendiente, se cambia el monto y se guarda
- **THEN** se vuelve a las fichas y la ficha muestra el nuevo monto y la nueva cuota

#### Scenario: Error de validación al editar
- **WHEN** se borra el DNI y se guarda
- **THEN** el error aparece debajo del DNI y no se vuelve a las fichas

### Requirement: Borrar desde el expediente
Toda ficha SHALL ofrecer "Borrar", con confirmación que nombre al solicitante. Al
confirmar SHALL borrarse en el backend y la ficha SHALL desaparecer; si falla, SHALL
verse el mensaje del error y la ficha SHALL quedar.

#### Scenario: Borrar una solicitud
- **WHEN** se elige "Borrar" en la ficha de Ana y se confirma
- **THEN** la solicitud se borra y la ficha desaparece

### Requirement: Accesibilidad del expediente
El expediente SHALL ser un diálogo modal con nombre accesible. Los cuadernos SHALL
ser pestañas que indiquen cuál está elegida, cada ficha SHALL tener como nombre el
del solicitante y cada botón SHALL nombrar a quién afecta para el lector de pantalla
(por ejemplo, "Aprobar la solicitud de Ana"). Los cambios de estado y los errores
SHALL anunciarse.

#### Scenario: Lector de pantalla en una ficha
- **WHEN** un lector de pantalla llega al botón de aprobar de la ficha de Ana
- **THEN** anuncia "Aprobar la solicitud de Ana"

#### Scenario: Aviso del sello
- **WHEN** se aprueba la solicitud de Ana
- **THEN** se anuncia que la solicitud de Ana quedó aprobada
