# --- Etapa 1: compilar el build de producción ---
FROM node:22-alpine AS build
WORKDIR /app

# Dependencias primero (capa reutilizable mientras no cambie package-lock.json).
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Etapa 2: nginx sirve los archivos estáticos y reenvía /api al backend ---
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
