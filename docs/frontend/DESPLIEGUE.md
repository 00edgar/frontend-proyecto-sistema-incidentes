# Despliegue

## Opción 1: pila completa con Docker Compose

Levanta MySQL, el backend y el frontend con un solo comando. Necesita ambos repositorios en la misma carpeta:

```
proyectos/
├── backend-proyecto-sistema-incidentes/
└── frontend-proyecto-sistema-incidentes/
```

```bash
cd frontend-proyecto-sistema-incidentes
cp .env.docker.example .env.docker      # completa API_KEY y contraseñas
docker compose --env-file .env.docker up -d --build
```

| Servicio | URL                                   |
| -------- | ------------------------------------- |
| Frontend | <http://localhost:8080>               |
| API      | <http://localhost:3000/api/v1/health> |
| Swagger  | <http://localhost:8080/api-docs>      |

- MySQL ejecuta `schema.sql` y `data.sql` del backend **solo la primera vez** (volumen vacío). Para iniciar sin
  datos de ejemplo usa `SEED_FILE=./docker/sin-datos.sql`.
- Para reiniciar la base: `docker compose --env-file .env.docker down -v` (borra los datos).
- Para un build de pre-producción: `FRONTEND_MODO=staging`.

Comandos útiles:

```bash
docker compose --env-file .env.docker logs -f backend
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker down
```

## Opción 2: solo la imagen del frontend

```bash
docker build -t sistema-incidentes-frontend .                       # producción
docker build --build-arg MODO=staging -t sistema-incidentes-frontend:staging .

docker run -d -p 8080:80 -e BACKEND_URL=http://10.0.0.5:3000 sistema-incidentes-frontend
```

La imagen es multi-etapa: compila con Node 22 y sirve `dist/` con nginx 1.27. Al arrancar, nginx reemplaza
`${BACKEND_URL}` en `docker/nginx/default.conf.template`.

La configuración de nginx:

- Reenvía `/api/` y `/api-docs` al backend (sin CORS).
- Devuelve `index.html` para cualquier otra ruta (React Router).
- Caché de un año para `/assets/` (nombres con hash) y `no-cache` para `index.html`.
- gzip, `X-Content-Type-Options`, `X-Frame-Options` y `Referrer-Policy`.
- `GET /healthz` para la sonda de salud del contenedor.

## Opción 3: servidor propio

```bash
npm ci
npm run build          # o npm run build:staging
# Copia dist/ al servidor web y aplica la misma configuración de docker/nginx/default.conf.template
```

## Lista de verificación antes de publicar

- [ ] Backend con `API_KEY` nueva (no la de desarrollo) y `TRUST_PROXY=1`.
- [ ] Base de producción **sin** `data.sql`.
- [ ] `npm run check` y `npm run build` en verde (lo valida el CI).
- [ ] `GET /api/v1/health` responde `200` a través del dominio del frontend.
- [ ] HTTPS en el balanceador o proxy de entrada (la clave viaja en un encabezado).
- [ ] `RATE_LIMIT_MAX` acorde a la cantidad de personas que comparten IP.
