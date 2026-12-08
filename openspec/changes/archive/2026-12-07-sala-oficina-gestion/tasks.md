# Tareas

## 1. Gráficos

- [x] 1.1 En `frontend/scripts/dibujar-muebles.py`, dibujar puerta en pared (arriba con el cartel "Gerencia", abajo), escritorio (I/C/D con papeles, cuadernos y sello), sillón, archivero (arriba/abajo), biblioteca (arriba/abajo), ventana y lámpara, con la paleta y el contorno de los muebles actuales. Correr el script y después `armar-atlas.py`, y verificar que `atlas.ts` tiene los nombres nuevos.
- [x] 1.2 Actualizar `frontend/src/sala/graficos/ORIGEN.md` con los muebles nuevos.

## 2. Habitaciones y puertas (lógica pura)

- [x] 2.1 En `sala/mapa.ts`: sumar `id`, `nombre`, `puertas` y `usables` a `Mapa`, pasar `crearMapa()` a `crearSala()` con salón y oficina, abrir la puerta "Gerencia" (x=5–6, filas 1–2) y diseñar la oficina (22×13, casi la vista entera) con su puerta abajo. Actualizar `mapa.test.ts`: el inicio, los frentes de la mesa y del escritorio son libres, los bordes son sólidos salvo las puertas, y cada destino de puerta es piso libre fuera de toda zona de puerta.
- [x] 2.2 En `sala/interaccion.ts`: `Interactuable` con `'escritorio'`, `objetoCercano` sobre `usables`, y `puertaPisada(jugador, mapa)`. Tests: junto al escritorio da `'escritorio'`; parado en la zona de la puerta del salón da la puerta a la oficina; en el destino da `null`.
- [x] 2.3 En `sala/dibujo.ts`: `calcularCamara` centra los mapas más chicos que la vista. Test con la oficina (desplazamiento negativo y centrado) y con el salón (igual que hoy).

## 3. Conversión y alta compartida

- [x] 3.1 Crear `features/solicitudes/conversion.ts` con `aValores` (movida desde `EditarSolicitudPage`) y `aDatosActualizacion(solicitud, estado)`. Tests: monto y tasa como string sin perder decimales y estado reemplazado.
- [x] 3.2 `useCrearSolicitud({ alCrear })`: sin la opción, sigue navegando a `/app` con el aviso. Verificar que el test del formulario clásico sigue verde y sumar uno para la opción.

## 4. Sala: cambio de habitación y aviso

- [x] 4.1 Sacar el aviso de `SalaJuego.tsx` a `sala/AvisoSala.tsx`, con los casos de mesa, escritorio ("Usar el escritorio"), persona, conversación y último aviso.
- [x] 4.2 En `SalaJuego.tsx`: habitación actual en ref y estado, paso por las puertas con `puertaPisada`, fundido de ~250 ms (instantáneo con reducir movimiento), anuncio `aria-live` del nombre de la habitación e instrucciones que mencionen la oficina. Test: con el personaje en la puerta, después de un cuadro se anuncia "Oficina de gerencia".
- [x] 4.3 Hoja: pasar `alCrear` (cerrar, aviso "Solicitud creada. La podés ver en la oficina.", `key` nueva). Actualizar el test "Crear desde la hoja" de `SalaJuego.test.tsx`: no navega, muestra el aviso y al reabrir la hoja está vacía.

## 5. Expediente

- [x] 5.1 Extraer `features/solicitudes/componentes/DatosSolicitud.tsx` de `TarjetaSolicitud` sin cambiar cómo se ve la tarjeta (los tests de la lista siguen verdes).
- [x] 5.2 `sala/FichaExpediente.tsx`: datos, insignia, sello y botones Aprobar, Rechazar, Editar y Borrar con nombres accesibles ("Aprobar la solicitud de Ana"); las decididas solo tienen Borrar.
- [x] 5.3 `sala/Expediente.tsx`: `<dialog>` de papel, cuadernos como pestañas (arranca en Pendientes), carga, vacío, error con reintento, confirmaciones de aprobar, rechazar y borrar, "recién decididas" visibles ~1,2 s, vista de edición con `FormularioSolicitud`, `aria-live` para sellos y errores, y estilos en `index.css`.
- [x] 5.4 Tests de `Expediente` con `fetch` simulado, uno por escenario del spec `sala-oficina-gestion`: abre en Pendientes, cambiar de cuaderno, backend caído con reintento, aprobar (cuerpo del `PUT` con estado APROBADA y sello), cancelar la confirmación (sin pedido), 409 (mensaje y nuevo pedido), decididas sin botones, editar el monto, error de DNI al editar, borrar.
- [x] 5.5 Abrir el expediente desde `SalaJuego` (E y botón) y devolver el foco al cerrarlo. Test de integración: junto al escritorio, "Usar el escritorio" abre el diálogo "Solicitudes".

## 6. Cierre

- [x] 6.1 README: la oficina y el expediente en la sección de la sala.
- [x] 6.2 `npm test`, `npm run lint` y `npm run build` en verde, y prueba a mano en el navegador: entrar y salir de la oficina, aprobar, rechazar, editar y borrar, crear desde la mesa y ver la solicitud en la oficina.
