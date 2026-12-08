# Diseño

## Contexto

- La sala (`frontend/src/sala/`) es un canvas 2D con loop propio. `mapa.ts` arma
  **un solo** salón de 24×15 tiles (`crearMapa()`); `interaccion.ts` decide qué hay
  cerca (`'mesa'` o una persona); `dibujo.ts` pinta con una cámara que se ajusta a
  los bordes del mapa (vista de 24×13,5 tiles); `SalaJuego.tsx` junta todo y muestra
  el aviso y la hoja (`<dialog>` que reusa `FormularioSolicitud`).
- La pared del fondo del salón ocupa las filas 1 y 2; el piso arranca en la fila 3.
  En la pared ya hay un cuadro (x=4), el reloj (x=8) y el cartel (x=11–12).
- El backend ya tiene todo: `GET /api/solicitudes?estado=`, `PUT /{id}` (cambia
  datos **y** estado, y responde 409 si la solicitud no está pendiente) y
  `DELETE /{id}`. El slice de Redux ya tiene `cargarSolicitudes`,
  `actualizarSolicitud` y `borrarSolicitud`, y actualiza o quita el ítem de `items`
  al terminar.
- `useCrearSolicitud` siempre navega a `/app` al crear.
- `EditarSolicitudPage` tiene una función privada `aValores(solicitud)` que pasa una
  `Solicitud` a los valores del formulario.

## Objetivos / No objetivos

**Objetivos:**
- Varias habitaciones con puertas, sin reescribir el motor (movimiento, colisión y
  dibujo siguen trabajando sobre un `Mapa`).
- Un expediente que reuse los componentes y thunks existentes, sin cambiar la lista
  clásica ni su comportamiento.
- Crear desde la sala sin salir de ella.

**No objetivos:**
- Endpoint nuevo para cambiar el estado (`PATCH`).
- Persistir en qué habitación quedó el personaje entre visitas.
- Que el expediente sincronice el filtro con la URL (eso es de la lista clásica).

## Decisiones

### 1. Habitaciones: cada una es un `Mapa`, la sala es un conjunto de mapas con puertas

`Mapa` suma `id: IdHabitacion` (`'salon' | 'oficina'`), `nombre` (para el anuncio:
"Salón del banco", "Oficina de gerencia") y `puertas: Puerta[]`, con
`Puerta = { zona: Rect; destino: { habitacion; x; y; mira } }`. `crearMapa()` pasa a
`crearSala(): Record<IdHabitacion, Mapa>`, y el salón sale de la misma tabla de
texto de hoy. `mover`, `esSolido`, `objetoCercano` y `dibujar` siguen recibiendo
**un** `Mapa`, el de la habitación actual, así que no cambian sus firmas.

*Alternativa descartada:* un mapa grande con las dos habitaciones y una pared en el
medio. Es más simple de cambiar, pero la cámara mostraría la oficina desde el salón,
no da la sensación de "entrar" y obliga a esconder zonas.

### 2. Paso por la puerta: función pura y aparición fuera de la zona

`puertaPisada(jugador, mapa): Puerta | null` (en `interaccion.ts`) devuelve la
puerta cuya zona contiene los pies del personaje. El destino queda **un tile hacia
adentro** de la puerta de llegada, fuera de su zona, así que aparecer nunca dispara
la vuelta: el rebote se evita por geometría, sin temporizadores. Un test recorre
todas las puertas y verifica que cada destino es piso libre y no pisa ninguna zona
de puerta.

### 3. Puertas concretas

- **Salón → oficina:** en la pared del fondo, x=5–6, filas 1–2. Esos tiles dejan de
  ser sólidos y llevan el gráfico de la puerta abierta, con el cartel "Gerencia"
  dibujado en el dintel. La zona de paso es la mitad de arriba (y < 2), así que el
  personaje tiene que "meterse" en el marco. Dos tiles de ancho porque la caja de
  colisión no entra cómoda por uno.
- **Oficina → salón:** en la pared de abajo de la oficina, centrada, igual que la
  entrada del salón. La zona es la fila del borde.
- Se llega a la oficina mirando hacia arriba, justo encima de su puerta, y al salón
  mirando hacia abajo, en x≈6, y≈3,6, sobre el piso delante de la puerta "Gerencia".

### 4. La oficina

22×13 tiles (casi la vista entera, 24×13,5), con el mismo piso y las mismas paredes de
Kenney. En la pared del fondo, la ventana sobre el escritorio, cuadros y reloj. El
escritorio va arriba al centro (3 tiles de ancho, con papeles, cuadernos de colores y
un sello), con el sillón detrás y dos sillas de visitas a los costados del frente. A la
izquierda, archiveros y un banco de espera; a la derecha, bibliotecas y el dispenser.
Hay plantas y una alfombra entre la puerta y el escritorio.

*Primero se hizo de 14×10, pero en pantalla quedaba chica y con mucho negro alrededor,
así que se agrandó.* La zona de uso del escritorio es su frente: el personaje lo
usa desde abajo, igual que la mesa.

Como la oficina igual es un poco más chica que la vista, `calcularCamara` **centra** el mapa
cuando entra entero (desplazamiento negativo) y pinta de negro el resto. Hoy lo
pegaría arriba a la izquierda.

### 5. Usables genéricos en vez de `mesa` fija

`Mapa.mesa: Rect` pasa a `Mapa.usables: { id: 'mesa' | 'escritorio'; zona: Rect }[]`
e `Interactuable = 'mesa' | 'escritorio' | IdPersona`. `objetoCercano` recorre
usables y personas igual que hoy (ante un empate gana el usable). Las personas pasan
a ser por habitación (la oficina arranca sin personas).

### 6. Cambio de habitación en `SalaJuego`

La habitación actual vive en un ref (la usa el loop) y en el estado de React (para
el anuncio `aria-live` y los avisos). Cuando `puertaPisada` devuelve una puerta, el
loop cambia la habitación, ubica al personaje en el destino, suelta las teclas y
arranca un fundido a negro de ~250 ms pintado en el mismo canvas. Con "reducir
movimiento" el cambio es instantáneo. Durante el fundido el personaje no se mueve.

Para que `SalaJuego.tsx` no siga creciendo, el texto del aviso sale a
`AvisoSala.tsx`, un componente que recibe qué hay cerca, si alguien habla y el
último aviso.

### 7. El expediente: `<dialog>` de papel con dos vistas

`sala/Expediente.tsx` sigue el patrón de `HojaSolicitud`: `<dialog>` con
`showModal()`, la clase `.hoja` para el papel y `onClose` para Escape. Su estado
local es el cuaderno elegido (`EstadoSolicitud | undefined`, arranca en
`'PENDIENTE'`) y la vista (`'fichas'` o `{ editando: Solicitud }`).

- **Datos:** al abrirse y al cambiar de cuaderno despacha
  `cargarSolicitudes(cuaderno)`, y lee `items` y `listado` del slice. La lista
  clásica también vuelve a pedir al montarse, así que compartir `items` no la afecta.
- **Cuadernos:** `role="tablist"` con cuatro `role="tab"` y `aria-selected`,
  dibujados como lomos de cuaderno de colores. No se reusa `FiltroEstado` porque
  ese tiene semántica de grupo de botones y otro aspecto.
- **Fichas:** se extrae de `TarjetaSolicitud` el bloque de datos a
  `componentes/DatosSolicitud.tsx`, que usan la tarjeta y la ficha nueva
  `sala/FichaExpediente.tsx`. La tarjeta no cambia de comportamiento. Carga, vacío y
  error reusan `ListaEsqueleto`, `EstadoVacio` y `BannerError`.
- **Aprobar o rechazar:** `DialogoConfirmacion` con "Después ya no se va a poder
  editar". Al confirmar despacha `actualizarSolicitud({ id, datos })`, donde `datos`
  sale de la solicitud con el estado nuevo (una función pura `aDatosActualizacion`,
  testeada, junto a la `aValores` que se mueve de `EditarSolicitudPage` a
  `features/solicitudes/conversion.ts`). Si sale bien, la ficha muestra el sello
  (insignia grande rotada, con un fundido) y un `aria-live` anuncia "La solicitud de
  Ana quedó aprobada". La ficha se guarda en un set de "recién decididas" que la deja
  visible ~1,2 s en el cuaderno aunque ya no le corresponda, y después se filtra. Si
  sale mal, `BannerError` con el mensaje y otra vez `cargarSolicitudes(cuaderno)`.
- **Editar:** la vista `{ editando }` monta `FormularioSolicitud modo="editar"` con
  `aValores(solicitud)`, despacha `actualizarSolicitud` y, si sale bien, vuelve a
  `'fichas'`. El error 400 se pasa al formulario igual que en la página de edición.
- **Borrar:** `DialogoConfirmacion` y `borrarSolicitud`, como en la lista. El error
  se muestra con `BannerError`.

*Alternativa descartada:* meter la `ListaPage` entera en el diálogo. Arrastra la URL
(`?estado=`), los `Link` a `/app/:id/editar` y el aviso de navegación, que dentro de
la sala no tienen sentido.

### 8. Crear sin salir: `useCrearSolicitud({ alCrear })`

El hook acepta una opción `alCrear?: (solicitud) => void`. Si no se pasa, navega a
`/app` con el aviso como hoy (formulario clásico). La sala le pasa una que cierra la
hoja, deja el aviso "Solicitud creada. La podés ver en la oficina." en `AvisoSala`
hasta que el personaje se acerca a otra cosa, y suma 1 a una `key` de la hoja para
que el formulario se vuelva a montar vacío. Lo escrito sin enviar se sigue
conservando al cerrar con Escape, porque la `key` solo cambia al crear.

### 9. Gráficos nuevos

En `dibujar-muebles.py` se suman: puerta en pared (arriba con el cartel "Gerencia",
abajo), escritorio (izquierda, centro y derecha: papeles, cuadernos y sello),
sillón, archivero (arriba y abajo), biblioteca (arriba y abajo), ventana y lámpara.
Después se regenera `atlas.png` y `atlas.ts` con `armar-atlas.py` y se actualiza
`graficos/ORIGEN.md`. Todo con la paleta y el contorno de los muebles actuales.

## Riesgos / Concesiones

- **Aprobar manda todos los datos.** El `PUT` exige la solicitud completa, así que
  si alguien la editó entre que se abrió el expediente y el clic, se pisaría con los
  datos viejos. Se acepta: el backend solo deja tocar pendientes y esto es una demo
  sin concurrencia real. Si hiciera falta, la salida es un `PATCH /{id}/estado`.
- **`items` compartido** entre la lista y el expediente: si los dos estuvieran
  montados a la vez, uno vería el filtro del otro. Hoy no pasa (son pantallas
  distintas) y los dos piden al montarse.
- **`SalaJuego` crece** con habitaciones y el expediente. Se mitiga sacando el aviso
  a `AvisoSala` y dejando la lógica (puertas, cámara, conversión) en funciones puras
  testeadas.
- **Cambia una regla del spec de la sala** (al crear ya no vuelve a la lista). El
  formulario clásico conserva la regla original, así que el spec de
  `solicitudes-credito-ui` no cambia.

## Plan de migración

Sin datos ni API que migrar. El cambio es solo de frontend y se puede revertir
volviendo al commit anterior.
