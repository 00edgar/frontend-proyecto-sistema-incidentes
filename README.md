# Frontend - Sistema de gestión de incidentes

Interfaz web para registrar y dar seguimiento a incidentes tecnológicos, consultar la base de conocimiento y
calificar las respuestas del asistente. Consume la API REST de
[backend-proyecto-sistema-incidentes](https://github.com/00edgar/backend-proyecto-sistema-incidentes).

## Funcionalidades

- **Panel:** totales por estado, críticos sin resolver, distribución e incidentes recientes.
- **Incidentes:** listado con filtros (estado, prioridad, categoría, persona, rango de fechas) y paginación;
  registro con validación; detalle con cambio de estado y tiempo de resolución.
- **Consultas al asistente:** historial por incidente, nuevas preguntas y calificación de respuestas (1 a 5).
- **Base de conocimiento:** búsqueda sin acentos, filtros, alta, edición, activación y verificación de artículos.
- **Acceso:** modo de solo lectura por defecto; la clave de escritura se guarda solo en la sesión del navegador.
- Tema claro y oscuro, diseño adaptable a móvil e indicador en vivo del estado de la API.

## Tecnologías

React 19 · React Router 7 · Vite 8 · CSS con variables · Vitest + Testing Library · ESLint + Prettier ·
Docker (nginx) · GitHub Actions.

## Requisitos

- Node.js 20 o superior.
- El backend en ejecución (ver [docs/backend/INSTALACION-BACKEND.md](docs/backend/INSTALACION-BACKEND.md)).

## Inicio rápido

```bash
# Backend (en su repositorio)
npm install && npm run dev                       # http://localhost:3000

# Frontend
npm install
npm run dev                                      # http://localhost:5173
```

Vite reenvía `/api` al backend, así que no hace falta configurar CORS. Para guardar cambios, abre **Acceso** y
escribe el valor de `API_KEY` del backend.

¿Todo con Docker? `cp .env.docker.example .env.docker` y `docker compose --env-file .env.docker up -d --build`
(ver [despliegue](docs/frontend/DESPLIEGUE.md)).

## Scripts

| Comando                 | Uso                                               |
| ----------------------- | ------------------------------------------------- |
| `npm run dev`           | Servidor de desarrollo (entorno `development`).   |
| `npm run build`         | Compilación de producción en `dist/`.             |
| `npm run build:staging` | Compilación de pre-producción.                    |
| `npm run preview`       | Sirve `dist/` localmente con el proxy al backend. |
| `npm test`              | Pruebas (entorno `test`).                         |
| `npm run lint`          | ESLint.                                           |
| `npm run format`        | Prettier.                                         |
| `npm run check`         | Lint, formato y pruebas.                          |

## Entornos

| Entorno     | Archivo            | Comando                 |
| ----------- | ------------------ | ----------------------- |
| development | `.env.development` | `npm run dev`           |
| test        | `.env.test`        | `npm test`              |
| staging     | `.env.staging`     | `npm run build:staging` |
| production  | `.env.production`  | `npm run build`         |

Los valores locales van en `.env.[modo].local` (no se suben). Detalle en [docs/frontend/ENTORNOS.md](docs/frontend/ENTORNOS.md).

## Documentación

| Documento                                                      | Contenido                                                   |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| [Guía de la API](docs/backend/GUIA-API.md)                     | Endpoints, cuerpos, respuestas, errores y límites.          |
| [Instalación del backend](docs/backend/INSTALACION-BACKEND.md) | Puesta en marcha, variables, operación y problemas comunes. |
| [Modelo de datos](docs/backend/MODELO-DATOS.md)                | Tablas, relaciones y estados.                               |
| [Arquitectura del frontend](docs/frontend/ARQUITECTURA.md)     | Estructura, rutas, flujo de datos y diseño.                 |
| [Entornos](docs/frontend/ENTORNOS.md)                          | Modos, variables y acoplamiento con el backend.             |
| [Despliegue](docs/frontend/DESPLIEGUE.md)                      | Docker Compose, imagen y nginx.                             |
| [Cómo contribuir](docs/CONTRIBUIR.md)                          | Ramas, commits convencionales y Pull Requests.              |
| [Cambios](CHANGELOG.md)                                        | Historial de versiones.                                     |
