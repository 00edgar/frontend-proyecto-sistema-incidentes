# ---- Etapa 1: compilación ----
FROM node:22-alpine AS compilacion
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# MODO elige el archivo .env.[modo]: production (predeterminado) o staging.
ARG MODO=production
RUN npx vite build --mode ${MODO}

# ---- Etapa 2: servidor web ----
FROM nginx:1.27-alpine

# URL interna del backend a la que nginx reenvía /api y /api-docs (sin barra final).
ENV BACKEND_URL=http://backend:3000

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=compilacion /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1/healthz || exit 1
