# Spec Delta

## ADDED Requirements

### Requirement: Enlaces de contacto
Al final del recorrido 3D (cuando aparecen el árbol y el saludo) y en la versión simple SHALL
mostrarse tres enlaces del autor: "Portfolio" (https://juan-fernandez-portfolio-beta.vercel.app/),
"LinkedIn" (https://www.linkedin.com/in/dev-juan-fernandez) y "GitHub"
(https://github.com/Juanma7882). Cada uno SHALL abrirse en una pestaña nueva y su nombre accesible
SHALL avisar que se abre en otra pestaña. Durante el resto del recorrido 3D los enlaces NO SHALL
mostrarse, para no tapar la escena.

#### Scenario: Llegar al árbol
- **WHEN** se scrollea hasta la sección final del recorrido 3D
- **THEN** se ven los enlaces Portfolio, LinkedIn y GitHub, que se abren en una pestaña nueva

#### Scenario: Durante el recorrido
- **WHEN** la cámara todavía está en el cuarto o en el monitor
- **THEN** los enlaces no se muestran

#### Scenario: Versión simple
- **WHEN** se muestra la versión simple
- **THEN** debajo de "Entrar a la app" se ven los mismos tres enlaces
