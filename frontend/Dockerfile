# --- Etapa 1: compilar el build de producción ---
FROM node:22-alpine AS build
WORKDIR /app

# pnpm en la versión fijada en package.json (campo packageManager), vía corepack.
RUN corepack enable

# Dependencias primero (capa reutilizable mientras no cambie pnpm-lock.yaml).
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# --- Etapa 2: nginx sirve los archivos estáticos y reenvía /api al backend ---
FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
