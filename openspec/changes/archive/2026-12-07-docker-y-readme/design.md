## Decisiones

- **Un único puerto publicado (8090):** el navegador solo habla con nginx. El backend
  y la base quedan en la red interna de Docker y no se exponen a la máquina. El 8080
  de la máquina del usuario ya está ocupado y además es un puerto muy común.
- **Builds de varias etapas:** se compila con JDK y Node, y se ejecuta con JRE y nginx.
  Las imágenes finales no llevan Maven, node_modules ni el código fuente.
- **Caché de dependencias:** primero se copian `pom.xml` y `package-lock.json` y se
  descargan las dependencias; después el código. Si cambia solo el código, Docker
  reutiliza la capa con las dependencias ya descargadas.
- **Healthcheck de PostgreSQL** + `depends_on: condition: service_healthy`: el backend
  arranca cuando la base acepta conexiones, así Flyway no falla al iniciar.
- **Credenciales:** valores de desarrollo por defecto en el compose (no son secretos
  reales) y se pueden reemplazar con un `.env` (hay un `.env.example`). El `.env` está
  en `.gitignore`.
- **Tests fuera de la imagen** (`-DskipTests`): se corren con `./mvnw verify` y
  `npm test`. Así `docker compose up` es más rápido y no depende de que H2 corra
  dentro del build.
- **Usuario sin privilegios** en la imagen del backend.
