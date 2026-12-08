# sala-juego-solicitud Specification

## Purpose
Permite crear una solicitud de crédito caminando por una sala de banco en pixel
art hasta una mesa con el formulario, sin perder el formulario clásico como
alternativa accesible.

## Requirements

### Requirement: Elección entre sala y formulario clásico
Al entrar a la app (`/app`), la interfaz SHALL mostrar directamente la sala
jugable salvo que corresponda el modo clásico (la lista, y desde ella el formulario).
`/app/nueva` SHALL llevar a `/app` cuando corresponde la sala. SHALL mostrar el clásico
cuando la URL tenga `?modo=clasico`, cuando el usuario prefiera reducir el
movimiento, en pantallas táctiles chicas o cuando el navegador no pueda dibujar la sala. `?modo=sala` SHALL forzar la sala
salvo que el navegador no pueda dibujarla.

#### Scenario: Escritorio común
- **WHEN** se entra a `/app` o a `/app/nueva` desde una computadora sin preferencias especiales
- **THEN** se ve la sala con el personaje en la entrada

#### Scenario: Reducir movimiento
- **WHEN** el sistema tiene activado "reducir movimiento"
- **THEN** se ve el formulario clásico sin cargar la sala

#### Scenario: Dentro del monitor 3D
- **WHEN** la app se muestra dentro del iframe del recorrido 3D
- **THEN** se ve la sala, achicada para entrar entera en la pantalla del monitor

#### Scenario: Forzar clásico
- **WHEN** se entra a `/app/nueva?modo=clasico`
- **THEN** se ve el formulario clásico aunque el equipo soporte la sala

#### Scenario: La elección se recuerda en la sesión
- **WHEN** se eligió el modo clásico a mano y después se vuelve a `/app` sin `?modo=`
- **THEN** se ve la lista, no la sala

### Requirement: Cambiar de modo a mano
La sala SHALL NOT mostrar un botón para pasar al formulario clásico; al clásico se
llega con `?modo=clasico`. La lista y el formulario clásico SHALL ofrecer "Probar la
sala" cuando el equipo la soporte.

#### Scenario: Sin botón al clásico
- **WHEN** se ve la sala
- **THEN** no hay botón "Usar formulario clásico"

### Requirement: Movimiento por la sala
El personaje SHALL moverse con las flechas y con WASD mientras la sala tenga el
foco, SHALL mirar hacia la dirección en la que camina y SHALL NOT atravesar
paredes, mostrador ni muebles. Las teclas de juego SHALL NOT desplazar la página.

#### Scenario: Caminar
- **WHEN** se mantiene apretada la flecha derecha con espacio libre
- **THEN** el personaje avanza hacia la derecha y la vista lo sigue

#### Scenario: Chocar con una pared
- **WHEN** el personaje camina contra una pared
- **THEN** queda pegado a ella sin atravesarla

#### Scenario: La sala perdió el foco
- **WHEN** se hace clic fuera del juego y la sala pierde el foco
- **THEN** encima del juego aparece el aviso "Hacé clic en el juego para seguir moviéndote", y al tocarlo la sala recupera el foco

### Requirement: Usar la mesa del formulario
Cuando el personaje esté junto a la mesa del formulario, la interfaz SHALL mostrar
un aviso de interacción y un botón "Usar la mesa". Con E, Enter o ese botón SHALL
abrir la hoja de solicitud. Lejos de la mesa, esas teclas SHALL NOT abrirla.

#### Scenario: Acercarse a la mesa
- **WHEN** el personaje llega junto a la mesa
- **THEN** aparece el aviso "E: completar solicitud" y el botón "Usar la mesa"

#### Scenario: Abrir la hoja
- **WHEN** junto a la mesa se aprieta E
- **THEN** se abre la hoja de solicitud con el foco en el primer campo y el personaje deja de moverse

#### Scenario: Lejos de la mesa
- **WHEN** se aprieta E lejos de la mesa
- **THEN** no se abre nada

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

### Requirement: Personajes del banco
El salón SHALL tener personajes que no se pueden atravesar: la empleada detrás del
mostrador, un guardia, un ejecutivo, una clienta y un señor en la cola. Junto a uno de
ellos, la interfaz SHALL mostrar "E: hablar con …" y, con E, lo que dice; otra E SHALL
cerrar el diálogo. Si hay varias cosas al alcance, SHALL usarse la más cercana. La
empleada y el guardia SHALL indicar dónde está la mesa. Cada personaje SHALL mirar al
jugador mientras este está a su alcance.

#### Scenario: Hablar con el guardia
- **WHEN** junto al guardia se aprieta E
- **THEN** se ve "Guardia:" con su frase y la hoja no se abre

#### Scenario: Se dan vuelta hacia el jugador
- **WHEN** el jugador llega al alcance de un personaje
- **THEN** ese personaje se da vuelta para mirarlo, y cuando el jugador se aleja vuelve a
  mirar hacia su lado de siempre

#### Scenario: Cerrar el diálogo
- **WHEN** con un diálogo abierto se aprieta E de nuevo
- **THEN** el diálogo desaparece

#### Scenario: Lo más cercano
- **WHEN** el personaje está en la cola, más cerca del señor que del mostrador
- **THEN** la E habla con el señor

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

### Requirement: Gráficos con licencia libre
Los gráficos de la sala SHALL venir de un pack con licencia CC0 o dibujarse en el
proyecto, y el README SHALL acreditar su origen. No SHALL usarse arte de juegos
comerciales.

#### Scenario: Créditos
- **WHEN** se lee el README
- **THEN** figuran los packs usados, su autor y su licencia, y qué gráficos son propios
