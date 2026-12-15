# Tasks

## 1. Enlaces en el sitio

- [x] 1.1 Agregar `ENLACES` (Portfolio, LinkedIn, GitHub) a `frontend/src/inicio/marca.ts` y crear un componente compartido `EnlacesContacto` que los muestre en pestaña nueva con `aria-label` "(se abre en otra pestaña)". Verificar con un test que renderiza los tres enlaces con href, `target="_blank"` y `rel="noopener noreferrer"`
- [x] 1.2 Mostrar `EnlacesContacto` en `VersionSimple` debajo de "Entrar a la app" y verificar con `?modo=simple` en el navegador
- [x] 1.3 Mostrar `EnlacesContacto` en `Experiencia` solo cuando la sección sea `final`, sin chocar con la leyenda de abajo. Verificar en el navegador que no aparecen durante el recorrido y sí al llegar al árbol

## 2. README

- [x] 2.1 Agregar la línea del autor con los tres enlaces debajo de la introducción del `README.md` y verificar que se vea en la vista previa de Markdown

## 3. Verificación

- [x] 3.1 Verificar que `pnpm lint`, `pnpm build` y `pnpm test` pasan
