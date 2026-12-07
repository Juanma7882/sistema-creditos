## Por qué

Etapa 4: una capa visual que haga memorable la entrega, sin poner en riesgo lo
funcional. La app de crédito sigue funcionando sola en `/app`.

## Qué cambia

- La ruta `/` pasa a ser un recorrido 3D (React Three Fiber + drei + bloom) que se
  carga con lazy loading: quien entra directo a `/app` nunca descarga three.js.
- Recorrido con el scroll: loader con el nombre → cuarto gamer violeta → la cámara
  se acerca al monitor → la app interactiva dentro de la pantalla → la cámara se mete en la
  pantalla → adentro, árbol de Navidad que se arma con luces y "¡Felices fiestas!" escrito a mano.
- Protecciones: "Saltar intro", versión simple para celulares, equipos lentos y
  "reducir movimiento", y geometría hecha en código (sin modelos 3D).

## Capacidades

### Nuevas
- `experiencia-3d`: recorrido 3D de presentación con la app embebida.

## Fuera de alcance (recortes en el orden acordado)

- Moneda animada al enviar.
- Interacciones chicas sobre los objetos (hover, clicks).

## Impacto

- `frontend/src/scene/` (escena) y `frontend/src/inicio/` (elige qué versión mostrar).
- Dependencias nuevas: three, @react-three/fiber, @react-three/drei,
  @react-three/postprocessing (+ postprocessing).
- Referencias visuales: escritorio (imagen del usuario), árbol (pen "Christmas Tree 2026")
  y saludo (pen "Escritura animada").
