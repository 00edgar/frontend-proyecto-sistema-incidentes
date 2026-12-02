# Guía de la API del backend

Referencia de la API REST de [backend-proyecto-sistema-incidentes](https://github.com/00edgar/backend-proyecto-sistema-incidentes)
tal como la consume este frontend. La documentación interactiva (Swagger) está en `/api-docs` del backend.

- **Base:** `/api/v1`
- **Formato:** JSON (`Content-Type: application/json`), cuerpo máximo de 1 MB.
- **Fechas:** ISO 8601 en UTC (`2026-10-19T08:20:04.000Z`). El frontend las convierte a la hora local.

## Índice

1. [Autenticación](#autenticación)
2. [Límite de peticiones](#límite-de-peticiones)
3. [Formato de respuestas y errores](#formato-de-respuestas-y-errores)
4. [Catálogos de valores](#catálogos-de-valores)
5. [Endpoints](#endpoints)
6. [Uso desde el frontend](#uso-desde-el-frontend)

## Autenticación

| Operación              | Requiere clave | Encabezado             |
| ---------------------- | -------------- | ---------------------- |
| `GET` (consultas)      | No             | —                      |
| `POST`, `PUT`, `PATCH` | Sí             | `x-api-key: <API_KEY>` |

- `API_KEY` se define en el `.env` del backend (mínimo 16 caracteres) y es una clave compartida.
- Sin clave o con una clave incorrecta, la API responde `401 { "error": "Credenciales inválidas o ausentes." }`.
- Si el backend se ejecuta sin `API_KEY`, las escrituras responden `503`.

> En el frontend la clave **no** se escribe en variables de entorno ni en el código: la persona la escribe en la
> pantalla **Acceso** y se guarda en `sessionStorage` (se borra al cerrar la pestaña).

## Límite de peticiones

- 100 peticiones por IP cada 15 minutos en `/api` (configurable con `RATE_LIMIT_MAX`).
- `GET /api/v1/health` no cuenta.
- Al superarlo: `429 { "error": "Demasiadas peticiones. Intenta nuevamente más tarde." }` y encabezados `RateLimit-*`.
- Detrás de nginx o un balanceador, configura `TRUST_PROXY=1` en el backend para que cuente la IP real.

El panel del frontend hace 8 peticiones por carga (conteos por estado). Si muchas personas comparten la misma IP
(oficina detrás de NAT), sube `RATE_LIMIT_MAX`.

## Formato de respuestas y errores

Respuestas correctas:

```json
{ "data": { "id": 12, "titulo": "No conecta la VPN" } }
```

Listados paginados (solo `GET /incidentes`):

```json
{
  "data": [{ "id": 12, "titulo": "No conecta la VPN", "estado": "ABIERTO" }],
  "pagination": { "page": 1, "limit": 20, "total": 50, "total_pages": 3 }
}
```

Errores:

```json
{
  "error": "Validación fallida.",
  "detalles": ["descripcion es obligatoria.", "usuario_id debe ser un entero positivo."]
}
```

| Código | Significado                                                                     |
| ------ | ------------------------------------------------------------------------------- |
| `200`  | Consulta o actualización correcta.                                              |
| `201`  | Registro creado.                                                                |
| `400`  | Datos inválidos, JSON mal formado, valor fuera del ENUM o relación inexistente. |
| `401`  | Falta `x-api-key` o es incorrecta.                                              |
| `404`  | Recurso o ruta inexistente.                                                     |
| `413`  | Cuerpo mayor a 1 MB.                                                            |
| `429`  | Límite de peticiones superado.                                                  |
| `500`  | Error inesperado (el detalle solo queda en el log del servidor).                |
| `503`  | Base de datos sin conexión (`/health`) o `API_KEY` sin configurar.              |

## Catálogos de valores

| Campo                      | Valores                                              | Predeterminado |
| -------------------------- | ---------------------------------------------------- | -------------- |
| Estado de incidente        | `ABIERTO`, `EN_PROGRESO`, `RESUELTO`, `CERRADO`      | `ABIERTO`      |
| Prioridad                  | `BAJA`, `MEDIA`, `ALTA`, `CRITICA`                   | `MEDIA`        |
| Estado de artículo         | `ACTIVO`, `INACTIVO`                                 | `ACTIVO`       |
| Estado de consulta         | `PENDIENTE`, `RESPONDIDA`, `SIN_RESULTADOS`, `ERROR` | `PENDIENTE`    |
| Puntuación de calificación | Entero de 1 a 5                                      | —              |

Límites de texto: título de incidente 180 caracteres, título de artículo 200, comentario de calificación 500,
y los campos largos (`descripcion`, `problema`, `sintomas`, `causa`, `solucion`, `pregunta`) 65 535 bytes UTF-8.
Los textos se guardan sin espacios al inicio ni al final.

## Endpoints

### Salud

#### `GET /api/v1/health`

```json
200 { "estado": "ok", "baseDatos": "ok" }
503 { "estado": "degradado", "baseDatos": "sin conexión" }
```

### Catálogos

| Método | Ruta          | Respuesta `data`                                          |
| ------ | ------------- | --------------------------------------------------------- |
| `GET`  | `/categorias` | `[{ id, nombre, descripcion }]` ordenado por nombre       |
| `GET`  | `/usuarios`   | `[{ id, nombre, area }]` ordenado por nombre (sin correo) |

### Incidentes

Objeto incidente:

```json
{
  "id": 12,
  "titulo": "No conecta la VPN",
  "descripcion": "La conexión expira al iniciar sesión.",
  "categoria_id": 1,
  "prioridad": "ALTA",
  "estado": "ABIERTO",
  "fecha_creacion": "2026-10-19T08:20:04.000Z",
  "fecha_resolucion": null,
  "usuario_id": 2
}
```

#### `GET /incidentes`

Filtros opcionales en la URL:

| Parámetro      | Tipo            | Notas                                    |
| -------------- | --------------- | ---------------------------------------- |
| `estado`       | ENUM            |                                          |
| `prioridad`    | ENUM            |                                          |
| `categoria_id` | entero positivo |                                          |
| `usuario_id`   | entero positivo |                                          |
| `desde`        | `YYYY-MM-DD`    | Día UTC, inclusive. `desde` ≤ `hasta`.   |
| `hasta`        | `YYYY-MM-DD`    | Día UTC, inclusive. Máximo `9998-12-31`. |
| `page`         | entero ≥ 1      | Predeterminado `1`.                      |
| `limit`        | entero 1–100    | Predeterminado `20`.                     |

Orden: más recientes primero (`fecha_creacion DESC, id DESC`).

#### `POST /incidentes` 🔑

```json
{
  "titulo": "No conecta la VPN",
  "descripcion": "La conexión expira al iniciar sesión.",
  "categoria_id": 1,
  "usuario_id": 2,
  "prioridad": "ALTA",
  "estado": "ABIERTO"
}
```

`prioridad` y `estado` son opcionales. Si se crea como `RESUELTO` o `CERRADO` se asigna `fecha_resolucion`.
Responde `201` con el incidente. Una categoría o usuario inexistente responde `400`.

#### `GET /incidentes/:id`

`200` con el incidente o `404`.

#### `PATCH /incidentes/:id/estado` 🔑

```json
{ "estado": "RESUELTO" }
```

- A `RESUELTO` o `CERRADO`: se asigna `fecha_resolucion` (se conserva si ya existía).
- A `ABIERTO` o `EN_PROGRESO`: `fecha_resolucion` vuelve a `null`.

### Consultas al asistente

Las preguntas se registran en estado `PENDIENTE`. Un proceso externo (los flujos de la carpeta `n8n/` del backend)
es el que agrega respuestas y cambia el estado; la API solo registra preguntas, muestra el historial y guarda
calificaciones.

#### `GET /incidentes/:incidenteId/consultas-ia`

Historial agrupado, de la consulta más reciente a la más antigua:

```json
{
  "data": [
    {
      "id": 4,
      "incidente_id": 12,
      "pregunta": "¿Cómo restablezco la VPN?",
      "fecha_consulta": "2026-10-19T09:00:00.000Z",
      "estado": "RESPONDIDA",
      "respuestas": [
        {
          "id": 7,
          "respuesta": "Actualiza el perfil VPN y reinicia el servicio.",
          "fecha_respuesta": "2026-10-19T09:00:05.000Z",
          "calificaciones": [{ "id": 1, "puntuacion": 4, "comentario": "Funcionó", "creado_en": "…" }]
        }
      ]
    }
  ]
}
```

`404` si el incidente no existe.

#### `POST /incidentes/:incidenteId/consultas-ia` 🔑

```json
{ "pregunta": "¿Cómo restablezco la VPN?" }
```

`201` con `{ id, incidente_id, pregunta, fecha_consulta, estado: "PENDIENTE" }`.

#### `POST /consultas-ia/:consultaId/calificaciones` 🔑

```json
{ "respuesta_id": 7, "puntuacion": 5, "comentario": "La solución fue útil." }
```

`respuesta_id` debe pertenecer a la consulta de la URL; si no, `404`. `comentario` es opcional (máx. 500).

### Artículos de conocimiento

Objeto artículo:

```json
{
  "id": 2,
  "titulo": "Error de timeout al conectar a la VPN corporativa",
  "problema": "…",
  "sintomas": "…",
  "causa": "…",
  "solucion": "…",
  "fecha_creacion": "2026-10-03T10:15:00.000Z",
  "estado": "ACTIVO",
  "verificado": true
}
```

Solo los artículos `ACTIVO` y `verificado: true` se usan para responder consultas.

| Método  | Ruta                    | Clave | Cuerpo / notas                                                                                          |
| ------- | ----------------------- | ----- | ------------------------------------------------------------------------------------------------------- |
| `GET`   | `/articulos`            | No    | Filtros `estado` y `verificado` (`true`/`false`). Ordenado por título.                                  |
| `POST`  | `/articulos`            | 🔑    | `titulo`, `problema`, `sintomas`, `causa`, `solucion` obligatorios; `estado` y `verificado` opcionales. |
| `GET`   | `/articulos/:id`        | No    | `404` si no existe.                                                                                     |
| `PUT`   | `/articulos/:id`        | 🔑    | Reemplazo completo (mismas reglas que `POST`).                                                          |
| `PATCH` | `/articulos/:id/estado` | 🔑    | Solo `estado` y/o `verificado` (booleano). Otra propiedad → `400`.                                      |

## Uso desde el frontend

Todas las llamadas pasan por `src/api/cliente.js` y están agrupadas en `src/api/servicios.js`:

| Servicio        | Funciones                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `saludApi`      | `consultar()` (trata el `503` como estado degradado)                                                    |
| `catalogosApi`  | `categorias()`, `usuarios()`                                                                            |
| `incidentesApi` | `listar(filtros)`, `obtener(id)`, `crear(datos)`, `cambiarEstado(id, estado)`                           |
| `consultasApi`  | `historial(incidenteId)`, `crear(incidenteId, pregunta)`, `calificar(consultaId, datos)`                |
| `articulosApi`  | `listar(filtros)`, `obtener(id)`, `crear(datos)`, `reemplazar(id, datos)`, `cambiarEstado(id, cambios)` |

El cliente agrega `x-api-key` en las escrituras, aplica un tiempo límite (`VITE_API_TIMEOUT_MS`) y convierte
cualquier error en `ApiError { status, message, detalles }`, que las pantallas muestran con el componente `AvisoError`.

Ejemplos con `curl` (útiles para probar el backend sin la interfaz):

```bash
curl http://localhost:3000/api/v1/incidentes?estado=ABIERTO&limit=5

curl -X POST http://localhost:3000/api/v1/incidentes \
  -H "Content-Type: application/json" -H "x-api-key: $API_KEY" \
  -d '{"titulo":"No conecta la VPN","descripcion":"Expira al iniciar sesión.","categoria_id":1,"usuario_id":2}'

curl -X PATCH http://localhost:3000/api/v1/incidentes/12/estado \
  -H "Content-Type: application/json" -H "x-api-key: $API_KEY" -d '{"estado":"RESUELTO"}'
```
