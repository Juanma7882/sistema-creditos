## Decisiones

- **Vite 8 + React 19 + TypeScript.** Vite estaba fuera de la lista original; el usuario lo aprobó.
- **React Router 7 (modo declarativo).** Rutas `/app`, `/app/nueva`, `/app/:id/editar`
  (decisión 2 del usuario). `BrowserRouter` + `Routes`, sin loaders de datos: los
  datos los maneja Redux.
- **Lazy loading:** `React.lazy` + `Suspense` en las páginas de formulario (Zod y el
  formulario solo se descargan al crear o editar). La gran ganancia llega en la etapa 4:
  la escena 3D (three.js) va a ser un chunk aparte que `/app` nunca descarga.
- **Redux:** la lista y el estado de cada operación (`listado`, `guardado`, `borrado`:
  inactivo / cargando / éxito / error). El contenido del formulario, la simulación y
  la solicitud que se está editando van en estado local.
- **Filtro en la URL** (`?estado=`): se puede compartir y sobrevive a un F5. Filtra
  el backend (`GET /api/solicitudes?estado=`).
- **Dinero:** los inputs son texto; se envían a la API como string ("150000.50")
  y Jackson los convierte a BigDecimal sin pasar por punto flotante. La respuesta
  solo se formatea.
- **Errores:** `api.ts` convierte todo en un `ErrorApi` con tipo (red, validación,
  no encontrada, conflicto, servidor) y los errores por campo del backend.
- **Confirmación de baja:** `<dialog>` nativo con `showModal()`. Trae foco atrapado
  y cierre con Escape sin sumar una librería.
- **Proxy de Vite** para `/api`: un solo origen, sin CORS. El destino se configura
  con `API_URL` (en tu máquina el 8080 lo ocupa un Apache).
- **Tests:** Vitest + Testing Library: formato, reducers del slice y formulario
  (errores de Zod, errores 400 del servidor, foco).
