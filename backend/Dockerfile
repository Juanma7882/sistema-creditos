# --- Etapa 1: compilar con el JDK y Maven Wrapper ---
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Primero solo lo necesario para bajar dependencias: si después cambia solo el código,
# Docker reutiliza esta capa y no vuelve a descargar todo.
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline

COPY src src
# Los tests se corren aparte con ./mvnw verify (ver README).
RUN ./mvnw -B -q package -DskipTests

# --- Etapa 2: imagen final, solo con el JRE y el .jar ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# No correr como root dentro del contenedor.
RUN addgroup -S app && adduser -S app -G app
USER app

COPY --from=build /app/target/solicitudes-credito-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
# El heap se calcula sobre la memoria del contenedor (512 MB en el plan gratis de Render) y deja
# un cuarto libre para el resto de la JVM. En local no cambia nada.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
