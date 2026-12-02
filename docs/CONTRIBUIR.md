# Cómo contribuir

## Ramas

```
main      ← versiones publicadas (solo recibe merges desde dev, con etiqueta vX.Y.Z)
 └─ dev   ← integración; aquí se fusionan todas las ramas de trabajo
     ├─ feature/<tema>   nuevas funcionalidades     p. ej. feature/incidentes
     ├─ fix/<tema>       correcciones               p. ej. fix/ajustes-visuales
     ├─ docs/<tema>      documentación
     ├─ ci/<tema>        integración continua
     └─ hotfix/<tema>    urgencias desde main (se fusiona en main y en dev)
```

Flujo:

```bash
git checkout dev && git pull
git checkout -b feature/mi-cambio
# ... commits ...
npm run check
git push -u origin feature/mi-cambio
# Abre un Pull Request hacia dev
```

Los merges se hacen con `--no-ff` para conservar la historia de cada rama. Para publicar una versión:

```bash
git checkout main && git merge --no-ff dev -m "chore(release): versión 1.1.0"
git tag -a v1.1.0 -m "v1.1.0" && git push origin main --tags
```

## Commits convencionales

Formato: `tipo(alcance opcional): descripción en minúsculas y en imperativo`

| Tipo       | Uso                                             |
| ---------- | ----------------------------------------------- |
| `feat`     | Nueva funcionalidad                             |
| `fix`      | Corrección de un error                          |
| `docs`     | Solo documentación                              |
| `style`    | Estilos visuales o formato sin cambio de lógica |
| `refactor` | Reestructura sin cambiar comportamiento         |
| `perf`     | Mejora de rendimiento                           |
| `test`     | Pruebas                                         |
| `build`    | Dependencias, Vite, Docker, entornos            |
| `ci`       | Flujos de GitHub Actions                        |
| `chore`    | Mantenimiento, merges, versiones                |
| `revert`   | Revierte un commit                              |

Alcances usados: `api`, `ui`, `layout`, `core`, `incidentes`, `consultas`, `articulos`, `panel`, `acceso`,
`env`, `docker`, `config`, `estilos`, `merge`, `release`.

Ejemplos:

```
feat(incidentes): listar incidentes con filtros en la URL y paginación
fix(api): mostrar mensaje de conexión cuando el proxy responde 502 o 504
docs: documentar la API del backend
```

Valida tus mensajes antes de subir:

```bash
node scripts/validar-commits.js origin/dev HEAD
```

El CI ejecuta la misma validación en cada Pull Request.

Reglas del repositorio:

- Un commit = un cambio con sentido propio.
- Sin líneas de coautoría (`Co-authored-by`) en los mensajes.
- No subir archivos `.env.*.local`, `.env.docker` ni claves.

## Antes de abrir un Pull Request

- [ ] `npm run check` (lint, formato y pruebas) pasa.
- [ ] Probado contra el backend real con `npm run dev`.
- [ ] Si cambia la interfaz, adjunta capturas (claro y oscuro).
- [ ] Si cambia el contrato con el backend, actualiza `docs/backend/GUIA-API.md`.

## Estilo de código

- ESLint + Prettier (comillas simples, comas finales, 120 columnas), igual que el backend.
- Nombres en español, coherentes con el backend (`incidente`, `articulo`, `consulta`).
- Componentes de interfaz en `src/components/ui`; pantallas en `src/pages`.
- Colores solo mediante variables de `src/styles/variables.css`.
