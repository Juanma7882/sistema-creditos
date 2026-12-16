# Solicitudes de crédito: mini feature full stack

Pantalla, endpoint y base de datos para cargar solicitudes de crédito, calcular la
cuota con sistema francés y gestionarlas: crear, listar con filtro por estado,
editar solo las pendientes y borrar con confirmación.

Proyecto personal, hecho por mi cuenta. Todos los datos de ejemplo son ficticios.

**Juan Fernández** · [Portfolio](https://juan-fernandez-portfolio-beta.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/dev-juan-fernandez) · [GitHub](https://github.com/Juanma7882)

## Demo en video

[![Ver la demo en YouTube](docs/img/portada-video.jpg)](https://youtu.be/xz7ndq8WivM)

## Publicado en

**https://sistema-creditos-beta.vercel.app**

- Frontend en Vercel. Vercel reenvía `/api/*` al backend, igual que nginx en local: el
  navegador ve un solo origen y no hace falta CORS (`frontend/vercel.json`).
- Backend en Render, con el mismo `Dockerfile` (`render.yaml`), y PostgreSQL en Neon.
- El backend usa el plan gratis de Render, que se duerme tras unos 15 minutos sin uso: **el
  primer pedido puede tardar cerca de un minuto** o fallar. Si la lista no carga, reintentá
  en unos segundos.
- Es una demo abierta: cualquiera puede crear o borrar solicitudes. Los datos son ficticios.

---

## Levantarlo

Requisito: Docker.

```bash
docker compose up --build
```

Abrir **http://localhost:8090**: arranca un recorrido 3D con la app adentro del monitor.
Para ir directo a la app: **http://localhost:8090/app** (o el botón "Saltar intro").

**Para desarrollar:**

- `docker compose --profile dev up` también levanta Vite en **http://localhost:5173**,
  con el código de `frontend/` montado. Los cambios aparecen al instante, sin F5.
- `docker compose up --build --watch` vuelve a armar las imágenes solo cuando cambia el
  código. Sirve para probar el build de producción.

**Nueva solicitud es una sala de banco jugable:** caminás con las flechas o WASD hasta
la mesa con el signo **!** y apretás **E** (o "Usar la mesa") para completar la hoja.
Por la puerta **"Gerencia"** pasás a la oficina: en el escritorio se ven, filtran,
aprueban, rechazan, editan y borran las solicitudes.
El botón "Usar formulario clásico" lleva al formulario de siempre.

Levanta tres contenedores: PostgreSQL, el backend (Spring Boot) y el frontend
(nginx sirviendo React). Para apagarlo: `docker compose down` (con `-v` también
borra los datos).

> El puerto se cambia con `APP_PORT` en un archivo `.env` (ver `.env.example`).

## Correr los tests

```bash
cd backend && ./mvnw verify     # 19 tests: cálculo de cuota + integración con MockMvc y H2
cd frontend && pnpm install && pnpm test   # 109 tests: formato, reducers, formulario, recorrido 3D, sala, oficina y detección
```

En Windows sin Git Bash: `mvnw.cmd verify`. No hace falta tener Maven instalado.

---

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Data JPA, Bean Validation, Flyway, Maven Wrapper |
| Base | PostgreSQL 17 (H2 en modo PostgreSQL solo para tests) |
| Frontend | React 19 + TypeScript, Vite, Redux Toolkit, React Router, Zod, Tailwind CSS |
| Capa 3D | three.js, React Three Fiber, drei, postprocessing (bloom) |
| Sala de nueva solicitud | canvas 2D propio (sin librerías), piso y paredes CC0 de Kenney; muebles y personajes propios |
| Tests | JUnit 5 + MockMvc · Vitest + Testing Library |
| Infra | Docker Compose, nginx |

## Arquitectura

```
Navegador ──► nginx (:8090) ──┬─► archivos de React (build de Vite)
                              └─► /api/* ──► Spring Boot (:8080) ──► PostgreSQL
                                             controller → service → repository
                                                           └─► CalculadoraCuota
```

Solo nginx está publicado. El backend y la base quedan en la red interna de Docker.

**Backend** (`backend/src/main/java/com/banco/solicitudes/`)

```
solicitud/   controller, service (@Transactional), repository, entidad, excepciones 404/409
  dto/       records de entrada y salida con Bean Validation
calculo/     CalculadoraCuota: Java puro, sin Spring, fácil de testear
error/       ManejadorErrores: toda excepción sale con el mismo formato JSON
```

**Frontend** (`frontend/src/`)

```
app/                  store de Redux y hooks tipados
features/solicitudes/ api, slice, esquema Zod, hook de simulación, componentes y páginas
shared/               formato es-AR, banner de error, layout, límite de error
inicio/               elige entre el recorrido 3D y la versión simple; loader con el nombre
scene/                escena 3D: recorrido, cámara, cuarto/ (objetos) y final/ (árbol 3D al lado del escritorio)
sala/                 sala jugable: salón y oficina, movimiento, puertas, dibujo, la hoja y el expediente
```

## API

| Método | Ruta | Respuestas |
|---|---|---|
| `GET` | `/api/solicitudes?estado=PENDIENTE` | 200 (filtro opcional) |
| `GET` | `/api/solicitudes/{id}` | 200 · 404 |
| `POST` | `/api/solicitudes` | 201 + `Location` · 400 |
| `PUT` | `/api/solicitudes/{id}` | 200 · 400 · 404 · 409 si ya no está pendiente |
| `DELETE` | `/api/solicitudes/{id}` | 204 · 404 |
| `POST` | `/api/solicitudes/simulacion` | 200 · 400 (calcula sin guardar) |

Ejemplo de alta:

```json
{ "nombreSolicitante": "Ana Prueba", "dni": "12345678", "monto": "150000.50", "plazoMeses": 12, "tasaAnual": "75.5" }
```

Todos los errores tienen la misma forma:

```json
{
  "estado": 400,
  "error": "Bad Request",
  "mensaje": "Hay datos inválidos",
  "errores": [{ "campo": "dni", "motivo": "El DNI debe tener 7 u 8 dígitos, sin puntos" }]
}
```

## Cálculo de la cuota

Sistema francés (cuota fija):

```
cuota = monto × i × (1 + i)^n / ((1 + i)^n − 1)
i = tasa nominal anual / 100 / 12        n = plazo en meses
```

- Todo en `BigDecimal`. Las cuentas intermedias usan 34 dígitos de precisión
  (`MathContext.DECIMAL128`) y se redondea **una sola vez, al final**, a 2 decimales
  con `HALF_UP`.
- **Tasa 0:** la fórmula dividiría por cero, así que la cuota es `monto / plazo`.
- **Total a pagar = cuota × plazo**, o sea lo que la persona paga de verdad. Con tasa
  0 y una división que no da exacta puede quedar centavos abajo del monto
  (1000 en 3 cuotas → 333,33 × 3 = 999,99). Está documentado en un test.

Valores verificados en los tests:

| Monto | Tasa anual | Plazo | Cuota | Total |
|---|---|---|---|---|
| 100.000 | 12 % | 12 | 8.884,88 | 106.618,56 |
| 500.000 | 60 % | 24 | 36.235,45 | 869.650,80 |
| 1.200 | 0 % | 12 | 100,00 | 1.200,00 |

---

## Decisiones y por qué

### Backend

- **`BigDecimal` siempre, y `NUMERIC(15,2)` en la base.** `double` no representa
  bien los decimales (0,1 + 0,2 ≠ 0,3); con plata eso no es aceptable.
- **El cálculo en una clase aparte (`CalculadoraCuota`).** No depende de Spring ni
  de la base: se testea con un `new` y valores conocidos.
- **Endpoint de simulación.** El front muestra la cuota mientras escribís sin repetir
  el cálculo en JavaScript. Hay una sola implementación y vive en el backend.
- **El `PUT` también recibe el estado.** Así se aprueba o rechaza una solicitud
  pendiente; desde ese momento cualquier edición devuelve **409**.
- **`@Transactional` en cada método del servicio**, con `readOnly` en las lecturas.
  Queda explícito qué escribe y qué no. La simulación no lleva transacción porque no
  toca la base.
- **La API devuelve DTOs (records), nunca la entidad.** El contrato JSON no cambia
  si cambia la tabla.
- **Flyway + `ddl-auto: validate`.** El esquema lo define la migración versionada;
  Hibernate solo verifica que la entidad coincida.
- **Los tests usan H2 en modo PostgreSQL con la misma migración.** El SQL de la
  migración también queda probado. Además lo verifiqué contra PostgreSQL real con
  Docker.
- **Restricciones `CHECK` en la tabla.** Son una segunda barrera por si alguien
  escribe en la base sin pasar por la API.
- **Sin Lombok.** Prefiero que el código sea explícito y fácil de seguir.

### Frontend

- **El front no hace cuentas con dinero.** Solo formatea con
  `Intl.NumberFormat('es-AR')` lo que devuelve el backend.
- **El dinero viaja como texto** (`"150000.50"`). Jackson lo convierte directo a
  `BigDecimal`, sin pasar nunca por un número de punto flotante.
- **Redux guarda la lista y el estado de cada operación** (`listado`, `guardado`,
  `borrado`: inactivo / cargando / éxito / error). El contenido del formulario va en
  estado local: solo le importa a esa pantalla.
- **Rutas con React Router** (`/app`, `/app/nueva`, `/app/:id/editar`). El filtro va
  en la URL (`?estado=APROBADA`): se puede compartir y sobrevive a un F5.
- **Lazy loading por ruta.** Las páginas de formulario (y Zod, que solo usan ellas)
  son un archivo aparte que se descarga recién al crear o editar. Un `Suspense` muestra
  "Cargando…" y un límite de error cubre el caso de que la descarga falle.
- **Zod con las mismas reglas que Bean Validation.** Avisa antes de enviar; igual el
  backend valida todo, porque el front es comodidad y no seguridad. Si el backend
  responde 400, el error se pinta debajo del campo que corresponde.
- **Vista previa de la cuota con debounce y cancelación.** Espera 400 ms sin cambios
  antes de pedir y cancela el pedido anterior con `AbortController`, así nunca se
  muestra una cuota que no corresponde a lo que está escrito.
- **El slice ignora respuestas viejas.** Si cambiás el filtro rápido, solo cuenta la
  respuesta del último pedido (se compara el `requestId`).
- **Confirmación con `<dialog>` nativo.** El navegador ya resuelve el foco atrapado
  y el cierre con Escape, sin sumar una librería.
- **Accesibilidad básica.** Labels asociados, errores con `aria-describedby`, foco al
  primer error, estado con texto y no solo con color, banners con `role="alert"`,
  enlace "Saltar al contenido" y respeto de "reducir movimiento".

### Capa 3D

- **Va primero lo funcional:** la app vive sola en `/app`. El 3D está en `/` y es un
  agregado: si falla (sin WebGL, descarga cortada), se muestra la versión simple.
- **Lazy loading:** three.js y la escena son un archivo aparte (~290 KB comprimido)
  que se descarga solo en `/`. El loader con el nombre está fuera de ese archivo,
  así aparece al instante mientras se descarga.
- **Versión simple automática** con "reducir movimiento", celulares, equipos de 2
  núcleos o menos y sin WebGL. `?modo=simple` y `?modo=3d` fuerzan una u otra.
- **La app dentro del monitor es un `<iframe src="/app">`** pegado a la pantalla con
  `<Html transform>` de drei. El `Html` de drei renderiza en otra raíz de React y no
  recibiría el store ni el router; el iframe carga la app real, completa y aislada.
  Solo se activa cuando la cámara está frente al monitor.
- **Recorrido como datos:** una lista de puntos clave (posición, hacia dónde mira,
  cuánto parallax) y una función pura que interpola entre ellos, con tests. El scroll
  es el nativo del navegador; la cámara se acerca con un suavizado que se comporta
  igual a cualquier cantidad de FPS.
- **Todo hecho con código:** geometrías básicas de three.js y texturas dibujadas con
  canvas 2D (mural pixelado, carteles, polaroids, notas, ciudad nocturna). No hay
  modelos ni fuentes que descargar.
- **El final es un árbol 3D al lado del escritorio:** después de la app, la cámara se
  aleja del monitor y gira a la derecha, donde un árbol de Navidad se arma solo: tres
  cometas suben en espiral y las agujas, luces y adornos aparecen a su paso; al final
  salta la estrella y se escribe el saludo. Las piezas viven en coordenadas de un cono
  (`final/modeloArbol.ts`, sin three.js, con tests) y se dibujan con pocas llamadas: las
  agujas son un solo `LineSegments`, las luces dos `Points` con mezcla aditiva, los
  adornos una malla instanciada. "Armarlo" es ir dibujando más de cada lista (vienen
  ordenadas por momento de aparición) y descubrir el follaje con un plano de recorte.
  Un clic en el árbol lo vuelve a armar. Está inspirado en el pen *Christmas Tree 2026*
  de NANOUU, reescrito para 3D y simplificado. El saludo se escribe animando el trazo de
  un SVG, como en el pen *Escritura animada* de Carmen Ansio; en vez de un trazo dibujado
  a mano, se anima el contorno de una fuente cursiva del sistema.
- **Bloom selectivo:** solo brillan los materiales con color mayor a 1; el resto de
  la escena no se lava.
- **Rendimiento:** resolución limitada a 1,5x y `PerformanceMonitor`: si caen los FPS,
  se apaga el bloom y baja la resolución. Las teclas del teclado son una malla instanciada
  (una sola llamada de dibujo). El árbol no existe en pantalla hasta que la cámara deja el monitor.

### Sala de nueva solicitud

- **El formulario no cambia:** la hoja de la mesa es el mismo `FormularioSolicitud` dentro
  de un `<dialog>` modal (trampa de foco y Escape sin código propio). El aspecto de papel
  sale de redefinir los colores del tema en `.hoja`: las clases de Tailwind leen
  variables, así que el formulario se ve crema sin tocarlo. El alta se comparte con el
  modo clásico en el hook `useCrearSolicitud`.
- **Canvas 2D y un loop propio** con `requestAnimationFrame`. La resolución lógica es
  384 × 216 y se escala por un entero con `image-rendering: pixelated`, así el pixel art
  queda nítido. Lo que cambia en cada cuadro vive en refs: React solo se re-renderiza
  cuando cambia qué hay cerca o se abre la hoja.
- **La lógica es pura y tiene tests:** el mapa es una grilla de datos, `mover()` recibe
  jugador, teclas y tiempo y devuelve el jugador nuevo (colisión por eje, para deslizarse
  contra las paredes; diagonal normalizada; paso de tiempo limitado), y `objetoCercano()`
  decide si se puede usar la mesa o hablar con la empleada.
- **El teclado escucha solo en el canvas**, no en `window`: las teclas del juego nunca
  chocan con lo que se escribe en la hoja, y las flechas no desplazan la página.
- **Formulario clásico automático** con "reducir movimiento", en celulares, sin canvas y
  dentro de un iframe (el monitor del recorrido 3D muestra `/app`, y una sala jugable ahí
  adentro no tendría sentido). `?modo=clasico` y `?modo=sala` fuerzan uno u otro.
- **Dos habitaciones:** el salón y la oficina son dos mapas; `puertaPisada()` detecta la
  puerta y el personaje aparece un tile hacia adentro de la puerta de llegada (fuera de su
  zona, así no rebota). Al cambiar hay un fundido de 250 ms (ninguno con "reducir
  movimiento") y se anuncia la habitación. Una habitación más chica que la vista queda
  centrada.
- **La oficina y el expediente:** el escritorio abre un `<dialog>` de papel con los
  cuadernos como pestañas (Pendientes, Aprobadas, Rechazadas, Todas) y las solicitudes
  como fichas. Aprobar y rechazar piden confirmación y dejan un sello; como el backend
  ya cambia el estado con el `PUT`, se manda la solicitud completa con el estado nuevo.
  Editar usa el mismo formulario y borrar, la misma confirmación que la lista. Si el
  backend responde 409 (otra persona ya la decidió), se muestra el mensaje y se vuelve a
  pedir la lista.
- **Crear sin salir:** desde la hoja de la mesa, al crear la sala se queda abierta con el
  aviso "Solicitud creada. La podés ver en la oficina." y la hoja vuelve en blanco.
- **Lazy loading:** la sala es un archivo aparte (~9 KB comprimido, con los gráficos adentro).
- **Gente en el banco:** la empleada, un guardia en la puerta, un ejecutivo de traje,
  una clienta esperando y un señor en la cola. No se pueden atravesar y se puede hablar
  con todos (E); si hay varios al alcance, gana el más cercano.
- **Gráficos:** tiles de 16 px juntados en un atlas (origen de cada tile en
  `frontend/src/sala/graficos/ORIGEN.md`). Piso y paredes: *Roguelike pack* de
  [Kenney](https://www.kenney.nl), licencia
  [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Los muebles son dibujo propio
  (`frontend/scripts/dibujar-muebles.py`): mostrador con vidrio, mesa de formularios,
  bancos, cajeros, dispenser, plantas, reloj, cartel, cuadros y alfombra, y en la oficina
  la puerta "Gerencia", el escritorio con papeles, cuadernos, sello y lámpara, el sillón,
  archiveros, bibliotecas y la ventana. Los personajes son dibujo
  propio, generados con `frontend/scripts/dibujar-personajes.py`: cada uno se arma con
  piezas en texto (cabeza, torso, piernas) y su paleta de colores. El jugador camina en
  4 direcciones (el costado izquierdo es el derecho espejado), y el resto se da vuelta
  hacia el jugador cuando se le acerca. El diseño del salón
  también es propio.

### Infra

- **Un solo puerto publicado.** nginx sirve el front y reenvía `/api` al backend:
  el navegador ve un solo origen, así que no hace falta configurar CORS.
- **Builds de varias etapas.** Se compila con JDK y Node, y se ejecuta con JRE y
  nginx. Primero se copian `pom.xml` y `pnpm-lock.yaml`, así Docker reutiliza la
  capa de dependencias si solo cambió el código.
- **Healthcheck de PostgreSQL.** El backend arranca cuando la base acepta conexiones,
  y así Flyway no falla al iniciar.
- **Sin credenciales reales en el repo.** El compose trae valores de desarrollo que
  se reemplazan con un `.env`, que está en `.gitignore`.

## Qué dejé afuera (y qué haría después)

- Tabla de cuotas mes a mes (amortización).
- Paginación del listado.
- Bloqueo optimista con `@Version`: hoy, si dos personas editan a la vez, gana la última.
- Autenticación y auditoría de quién aprueba.
- Tests end-to-end con Playwright y CI en GitHub Actions.
- En la sala: controles táctiles, sonido y llenar la solicitud hablando con la empleada.
- En la capa 3D: la moneda animada al enviar y las interacciones chicas sobre los
  objetos, que eran los primeros recortes previstos.

## Desarrollo sin Docker

```bash
# Backend: necesita un PostgreSQL. La conexión se configura con DB_URL, DB_USER y DB_PASSWORD.
cd backend && ./mvnw spring-boot:run

# Frontend (pnpm; con `corepack enable` se usa la versión fijada en package.json).
# Vite reenvía /api a API_URL (por defecto http://localhost:8080).
cd frontend && pnpm install && pnpm dev
```

## Estructura del repo

```
backend/     API Spring Boot
frontend/    React + Vite (capa 3D en frontend/src/scene/, sala en frontend/src/sala/)
openspec/    especificaciones de cada etapa, escritas antes de programar
```

## Uso de IA

Usé IA como asistente para escribir código y documentación. Las decisiones las tomé
yo, revisé cada etapa antes de avanzar y puedo explicar cada línea del proyecto.
