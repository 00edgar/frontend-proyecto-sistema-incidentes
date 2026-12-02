# Cambios

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado [SemVer](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-01

### Agregado

- Panel con métricas por estado, críticos sin resolver, distribución e incidentes recientes.
- Incidentes: listado con filtros en la URL y paginación, registro, detalle y cambio de estado.
- Consultas al asistente: historial, nuevas preguntas y calificación de respuestas.
- Base de conocimiento: búsqueda, filtros, alta, edición, activación y verificación.
- Pantalla de acceso con clave de escritura en la sesión y modo de solo lectura.
- Tema claro y oscuro, diseño adaptable e indicador del estado de la API.
- Entornos `development`, `test`, `staging` y `production` con proxy hacia el backend.
- Imagen Docker con nginx y `docker-compose.yml` con MySQL, backend y frontend.
- Integración continua con lint, formato, pruebas, compilación, imagen Docker y validación de commits.
- Documentación de la API del backend, instalación, modelo de datos, arquitectura, entornos y despliegue.
