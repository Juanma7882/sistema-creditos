## Por qué

Etapa 2: la pantalla de la mini feature. Consume la API del backend ya terminada
(`solicitudes-credito`) y cumple la parte de frontend de la consigna.

## Qué cambia

- App React + TypeScript (Vite) en `frontend/`, con Redux Toolkit, Zod, Tailwind
  (paleta violeta oscura) y React Router.
- Rutas: `/app` (lista con filtro), `/app/nueva`, `/app/:id/editar`. `/` redirige
  a `/app` hasta que llegue la capa 3D (etapa 4).
- Lazy loading por ruta: las páginas de formulario (y más adelante la escena 3D)
  se descargan recién cuando se visitan.
- Vista previa de cuota con el endpoint de simulación (el front no calcula).
- Estados de carga, error, vacío y éxito; accesibilidad básica.
- Algunos tests con Vitest + Testing Library.

## Capacidades

### Nuevas
- `solicitudes-credito-ui`: interfaz web para gestionar solicitudes de crédito.

## Fuera de alcance

- Capa 3D (etapa 4), Docker (etapa 3).
- Paginación, autenticación, tabla de cuotas.

## Impacto

- Nueva carpeta `frontend/`. El backend no cambia.
