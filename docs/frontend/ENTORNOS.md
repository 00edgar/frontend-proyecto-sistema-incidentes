# Entornos

El frontend separa cuatro entornos con los modos de Vite. Cada uno tiene su archivo `.env.[modo]` versionado
(sin secretos) y admite un `.env.[modo].local` propio de cada equipo que **no** se sube.

| Entorno       | Comando                 | Archivo            | Backend                                           | Uso                        |
| ------------- | ----------------------- | ------------------ | ------------------------------------------------- | -------------------------- |
| `development` | `npm run dev`           | `.env.development` | `API_PROXY_TARGET` (por defecto `localhost:3000`) | Trabajo diario             |
| `test`        | `npm test`              | `.env.test`        | Simulado en las pruebas                           | Pruebas automatizadas y CI |
| `staging`     | `npm run build:staging` | `.env.staging`     | `BACKEND_URL` de nginx                            | Pre-producción / revisión  |
| `production`  | `npm run build`         | `.env.production`  | `BACKEND_URL` de nginx                            | Usuarios finales           |

Orden de carga de Vite: `.env.[modo]` → `.env.[modo].local` (este último gana).

## Variables

| Variable              | Llega al navegador | Predeterminado          | Descripción                                                        |
| --------------------- | ------------------ | ----------------------- | ------------------------------------------------------------------ |
| `VITE_ENTORNO`        | Sí                 | modo actual             | Nombre del entorno; fuera de producción se muestra en la cabecera. |
| `VITE_API_BASE_URL`   | Sí                 | `/api/v1`               | Base de la API. Relativa = mismo origen vía proxy.                 |
| `VITE_API_DOCS_URL`   | Sí                 | `/api-docs`             | Enlace a Swagger en la pantalla Ayuda.                             |
| `VITE_API_TIMEOUT_MS` | Sí                 | `15000`                 | Tiempo máximo por petición (1 000–120 000).                        |
| `VITE_PAGINA_TAMANO`  | Sí                 | `10`                    | Incidentes por página (1–100).                                     |
| `API_PROXY_TARGET`    | No                 | `http://localhost:3000` | Backend al que el servidor de Vite reenvía `/api` y `/api-docs`.   |
| `DEV_PORT`            | No                 | `5173`                  | Puerto de `npm run dev`.                                           |
| `PREVIEW_PORT`        | No                 | `4173`                  | Puerto de `npm run preview`.                                       |

> ⚠️ Todo lo que empieza con `VITE_` queda dentro del JavaScript publicado. **Nunca** pongas la `API_KEY`
> del backend en una variable `VITE_`: la clave se escribe en la pantalla **Acceso** y vive solo en la sesión.

## Acoplamiento con el backend

El backend no habilita CORS, así que el navegador siempre habla con **su mismo origen** y un proxy reenvía:

```
Desarrollo:  navegador → Vite :5173 ──/api──▶ backend :3000
Producción:  navegador → nginx :80  ──/api──▶ BACKEND_URL (p. ej. http://backend:3000)
```

### Cambiar el backend en desarrollo

```bash
# .env.development.local  (no se sube)
API_PROXY_TARGET=http://192.168.1.50:3000
```

### Backend en otro dominio

Si se publica el backend en otro dominio sin proxy, define `VITE_API_BASE_URL=https://api.midominio.com/api/v1`
y habilita CORS en el backend para el dominio del frontend (con el encabezado `x-api-key` permitido).

## Correspondencia con el backend

| Frontend      | Backend recomendado                                                                |
| ------------- | ---------------------------------------------------------------------------------- |
| `development` | `npm run dev` con `data.sql` cargado.                                              |
| `staging`     | Base separada, `API_KEY` distinta a producción, `TRUST_PROXY=1`.                   |
| `production`  | Base propia sin `data.sql`, `API_KEY` aleatoria de 64 caracteres, `TRUST_PROXY=1`. |
