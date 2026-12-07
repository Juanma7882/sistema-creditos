## Por qué

Pedir un crédito hoy es llenar un formulario más. La idea es que la pantalla de
nueva solicitud sea una pequeña sala de banco donde la persona camina con su
personaje hasta una mesa y completa ahí la solicitud. Es una forma de mostrar en
la entrega algo jugable sin tocar las reglas de negocio, que ya están probadas.

## Qué cambia

- `/app/nueva` abre por defecto una **sala de banco jugable**: vista desde arriba
  en pixel art, el personaje entra por la puerta y se mueve con flechas o WASD.
  Choca con paredes, mostrador y muebles.
- Sobre una mesa hay un **formulario de solicitud**. Al acercarse aparece un aviso
  y con E (o Enter, o el botón "Usar la mesa") se abre la hoja encima del juego.
- La hoja es el **mismo formulario de alta** que ya existe, con aspecto de papel:
  las mismas validaciones, la misma vista previa de cuota, los mismos errores del
  backend y el mismo resultado (al crear se vuelve a la lista con el aviso).
- En el salón hay gente del banco: la empleada detrás del mostrador, un guardia en la
  puerta, un ejecutivo de traje, una clienta esperando y un señor haciendo la cola. Se
  puede hablar con cada uno, y la empleada y el guardia indican dónde está la mesa.
- El **formulario clásico** queda disponible con el botón "Usar formulario clásico"
  (`/app/nueva?modo=clasico`). Se elige solo en celulares, con "reducir movimiento",
  cuando la app está dentro del monitor del recorrido 3D (iframe) o si el navegador
  no puede dibujar la sala.
- Gráficos: salón de packs de pixel art libres (CC0) con créditos en el README; los
  personajes son dibujo propio. Todo es original: no copia el mapa, los personajes ni
  la estética de ningún juego.
- La edición de solicitudes no cambia.

## Capacidades

### Nuevas
- `sala-juego-solicitud`: sala jugable para crear una solicitud desde una mesa,
  con caída automática o manual al formulario clásico.

### Modificadas
- Ninguna. Las reglas de alta (`solicitudes-credito-ui` → "Alta y edición con
  validación", "Vista previa de cuota") se cumplen igual dentro de la hoja.

## Fuera de alcance

- Controles táctiles (en pantallas táctiles chicas va directo al clásico).
- Sonido y música.
- Llenar el formulario por diálogo con la empleada, campo por campo.
- Llevar la sala a la edición o a la lista.

## Impacto

- Frontend: `features/solicitudes/paginas/NuevaSolicitudPage.tsx` (elige modo),
  módulo nuevo `frontend/src/sala/` cargado con lazy, imágenes del pack en el repo.
- Sin dependencias npm nuevas (canvas 2D del navegador).
- Backend y API: sin cambios.
- README: sección de la sala y créditos de los gráficos.
