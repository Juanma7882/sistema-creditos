## Por qué

En la sala jugable hoy solo se puede crear una solicitud. Para verlas, aprobarlas,
rechazarlas, editarlas o borrarlas hay que salir a la lista clásica, y el recorrido
se corta. La idea es que el banco tenga una **oficina** atrás del salón: se entra
por una puerta, hay un escritorio con papeles y cuadernos, y desde ahí se gestionan
todas las solicitudes. Así la sala cubre el circuito completo de la feature (pedir y
decidir) sin tocar las reglas de negocio.

## Qué cambia

- **Segunda habitación.** La pared del fondo del salón tiene una puerta con el
  cartel "Gerencia". Al pasar por ella el personaje aparece en la oficina, y por la
  puerta de la oficina vuelve al salón. La sala pasa de un solo mapa a varias
  habitaciones unidas por puertas.
- **La oficina**: escritorio con papeles, cuadernos y un sello, silla, archivero,
  biblioteca, plantas y ventana. Los muebles son dibujo propio, generados con los
  mismos scripts que el resto.
- **El escritorio de gestión.** Al acercarse al escritorio aparece un aviso, y con E
  (o el botón "Usar el escritorio") se abre el **expediente** encima del juego, con
  aspecto de papel:
  - Cuadernos como pestañas para filtrar: Pendientes, Aprobadas, Rechazadas y Todas.
  - Las solicitudes como fichas: nombre, DNI, fecha, monto, plazo, tasa, cuota,
    total y estado.
  - En las pendientes: **Aprobar** y **Rechazar** (se pide confirmación porque
    después ya no se pueden editar; al confirmar queda el sello sobre la ficha) y
    **Editar** (el mismo formulario de edición, dentro del expediente).
  - **Borrar** en cualquier ficha, con confirmación.
  - Los estados de carga, vacío y error son los de la lista clásica.
- **Crear sin salir de la sala.** Al crear desde la hoja de la mesa, ya no se vuelve
  a `/app`: la hoja se cierra, el personaje sigue en el salón y aparece el aviso
  "Solicitud creada. La podés ver en la oficina." La hoja queda en blanco para la
  próxima. El formulario clásico sigue volviendo a la lista como hasta ahora.
- La lista clásica de `/app` no cambia y sigue siendo la alternativa accesible.

## Capacidades

### Nuevas
- `sala-oficina-gestion`: oficina dentro de la sala, con un escritorio desde donde
  se ven, filtran, aprueban, rechazan, editan y borran solicitudes.

### Modificadas
- `sala-juego-solicitud`: "Hoja de solicitud" (al crear se queda en la sala en vez
  de volver a la lista) y "Accesibilidad de la sala" (abrir el expediente con un
  botón común también cuenta como acción esencial).

## Fuera de alcance

- Cambios en el backend: aprobar y rechazar usan el `PUT` existente, que ya cambia
  el estado y solo deja tocar las pendientes.
- Usuarios, roles o permisos: cualquiera que entre a la oficina puede decidir, igual
  que hoy en la lista.
- Entrar a la oficina desde la lista clásica o con una URL propia.
- Más personajes en la oficina, sonido y animación del sello más allá de un fundido.
- Controles táctiles (en celulares sigue el clásico).

## Impacto

- Frontend: `frontend/src/sala/` (mapa con habitaciones y puertas, cambio de
  habitación, cámara centrada en habitaciones chicas, expediente nuevo),
  `useCrearSolicitud` (destino al crear configurable), scripts de gráficos y atlas.
- Reusa `FormularioSolicitud`, `InsigniaEstado`, `DialogoConfirmacion`,
  `BannerError` y los thunks del slice de solicitudes.
- Sin dependencias npm nuevas. Backend y API sin cambios.
- README: la oficina dentro de la sección de la sala.
