# experiencia-3d Specification

## Purpose
TBD - created by archiving change capa-3d. Update Purpose after archive.

## Requirements

### Requirement: Carga diferida
La ruta `/` SHALL descargar el código 3D solo cuando se va a mostrar el recorrido;
`/app` SHALL funcionar sin descargarlo.

#### Scenario: Entrada directa a la app
- **WHEN** se abre `/app`
- **THEN** no se descarga el código de la escena 3D

### Requirement: Loader con el nombre
Mientras se prepara la escena, SHALL mostrarse el nombre cambiando de tipografía
cada 500 ms con un fundido.

#### Scenario: Carga inicial
- **WHEN** se abre `/` en modo 3D
- **THEN** se ve el loader hasta que la escena está lista

### Requirement: Recorrido con scroll
El scroll SHALL mover la cámara desde la vista del cuarto hasta el monitor, donde
la app de crédito queda usable, y después se mete en la pantalla, donde está el árbol final.

#### Scenario: App dentro del monitor
- **WHEN** la cámara llega al monitor
- **THEN** la pantalla muestra la app real y se puede crear, editar y borrar ahí mismo

### Requirement: Salidas y versión simple
SHALL existir siempre un botón "Saltar intro" que lleva a `/app`. Con "reducir
movimiento", pantalla táctil chica, equipo lento o sin WebGL, SHALL mostrarse una
versión simple sin 3D. `?modo=simple` y `?modo=3d` fuerzan una u otra.

#### Scenario: Reducir movimiento
- **WHEN** el sistema operativo pide reducir el movimiento
- **THEN** se muestra la versión simple, con acceso a la app
