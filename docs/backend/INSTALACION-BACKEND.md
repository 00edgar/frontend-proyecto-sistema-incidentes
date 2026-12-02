# Instalación y operación del backend

Pasos para dejar el backend listo para el frontend en un equipo de desarrollo, y tareas habituales de operación.

## Requisitos

| Herramienta | Versión        |
| ----------- | -------------- |
| Node.js     | 20 o superior  |
| MySQL       | 8.0 o superior |
| Git         | cualquiera     |

## Puesta en marcha (desarrollo)

```bash
# 1. Clonar ambos repositorios en la misma carpeta
git clone https://github.com/00edgar/backend-proyecto-sistema-incidentes.git
git clone https://github.com/00edgar/frontend-proyecto-sistema-incidentes.git

# 2. Base de datos
cd backend-proyecto-sistema-incidentes
mysql -u root -p < src/database/schema.sql   # crea sistema_incidentes (se puede repetir)
mysql -u root -p < src/database/data.sql     # datos de ejemplo: VACÍA las tablas antes de insertar

# 3. Configuración
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"   # pega el valor en API_KEY

# 4. Dependencias y arranque
npm install
npm run dev        # http://localhost:3000
```

Comprobación:

```bash
curl http://localhost:3000/api/v1/health     # {"estado":"ok","baseDatos":"ok"}
```

Swagger: <http://localhost:3000/api-docs>.

Después, en el frontend: `npm install && npm run dev` y abre <http://localhost:5173>. Vite reenvía `/api` al
puerto 3000, por lo que **no hace falta habilitar CORS** en el backend.

### Usuario de MySQL dedicado (recomendado)

```sql
CREATE USER 'incidentes'@'localhost' IDENTIFIED BY 'una-contraseña-segura';
GRANT SELECT, INSERT, UPDATE, DELETE ON sistema_incidentes.* TO 'incidentes'@'localhost';
```

Y en `.env`: `DB_USER=incidentes`, `DB_PASSWORD=...`.

## Variables de entorno

| Variable              | Obligatoria | Predeterminado | Descripción                                                             |
| --------------------- | ----------- | -------------- | ----------------------------------------------------------------------- |
| `PORT`                | No          | `3000`         | Puerto HTTP.                                                            |
| `DB_HOST`             | Sí          | —              | Host de MySQL.                                                          |
| `DB_PORT`             | No          | `3306`         | Puerto de MySQL.                                                        |
| `DB_USER`             | Sí          | —              | Usuario de MySQL.                                                       |
| `DB_PASSWORD`         | No          | vacío          | Contraseña de MySQL.                                                    |
| `DB_NAME`             | Sí          | —              | Debe ser `sistema_incidentes`.                                          |
| `DB_CONNECTION_LIMIT` | No          | `10`           | Conexiones máximas del pool.                                            |
| `API_KEY`             | Sí          | —              | Clave de escritura, mínimo 16 caracteres.                               |
| `TRUST_PROXY`         | No          | sin proxy      | Número de proxies de confianza (usa `1` detrás del nginx del frontend). |
| `RATE_LIMIT_MAX`      | No          | `100`          | Peticiones por IP cada 15 minutos.                                      |

Si falta o es inválida alguna variable, el proceso termina con código 1 y lista todos los problemas.

## Scripts

| Comando          | Uso                               |
| ---------------- | --------------------------------- |
| `npm start`      | Inicia la API.                    |
| `npm run dev`    | Inicia con recarga automática.    |
| `npm test`       | Pruebas (base de datos simulada). |
| `npm run lint`   | ESLint.                           |
| `npm run format` | Prettier.                         |
| `npm run check`  | Lint + formato + pruebas.         |

## Estructura del código

```
server.js                 Punto de entrada (carga .env y llama a iniciar)
src/
├── servidor.js           Valida entorno, comprueba MySQL, abre el puerto y apaga ordenadamente
├── app.js                Express: health, limitador, Swagger y routers
├── config/               entorno.js (validación de variables) y db.js (pool en UTC)
├── routers/              Rutas + autenticación + validadores por endpoint
├── controllers/          Forma de la respuesta HTTP ({ data }, { data, pagination })
├── services/             Reglas de negocio y errores de dominio (HttpError)
├── models/               SQL parametrizado (una clase por tabla)
├── validators/           Reglas de cuerpos, filtros, ENUM e IDs
├── middlewares/          API key, límite de peticiones y manejo de errores
├── docs/openapi.js       Contrato publicado en /api-docs
└── database/             schema.sql, data.sql y migraciones
n8n/                      Flujos de automatización exportados (indexación y búsqueda de artículos)
tests/                    Pruebas con node:test
```

Flujo de una petición: `router → validador → controlador → servicio → modelo → MySQL`, y cualquier error
termina en `middlewares/manejarErrores.js`, que responde `{ error, detalles? }`.

## Migraciones

Si la base se creó antes de que existiera la columna `verificado` en `articulo_conocimiento`:

```bash
mysql -u root -p sistema_incidentes < src/database/migration_articulo_verificado.sql
```

Es idempotente: si la columna ya existe no hace cambios.

## Flujos de automatización (`n8n/`)

El backend incluye tres flujos exportados de n8n que trabajan sobre la base de conocimiento:

| Archivo                    | Webhook                      | Función                                                            |
| -------------------------- | ---------------------------- | ------------------------------------------------------------------ |
| `IndexacionArticulos.json` | `POST /indexacion-articulos` | Indexa (o retira) artículos activos y verificados en Qdrant.       |
| `BusquedaSemantica.json`   | `POST /busqueda-semantica`   | Busca los artículos más parecidos a una descripción.               |
| `AsistenciaRag.json`       | —                            | Plantilla para responder las consultas pendientes (sin nodos aún). |

Los webhooks exigen el encabezado `x-token-secreto`. Variables de entorno de n8n que usan: `N8N_TOKEN_SECRETO`,
`QDRANT_URL`, `QDRANT_COLECCION`, `PROVEEDOR_MODELO_URL_BASE`, `PROVEEDOR_MODELO_API_KEY`,
`PROVEEDOR_MODELO_NOMBRE_EMBEDDINGS`, `UMBRAL_SIMILITUD`, `LIMITE_MINIMO_FUENTES` y `LIMITE_MAXIMO_FUENTES`.

El frontend **no** llama a n8n: solo registra preguntas (`PENDIENTE`) y muestra lo que esos flujos escriben en
`respuesta_ia`. Tras cambiar la verificación o el estado de un artículo, vuelve a ejecutar la indexación.

## Solución de problemas

| Síntoma                                                       | Causa probable y solución                                                                                               |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `Configuración inválida: API_KEY es obligatoria…`             | Completa `API_KEY` en `.env` (≥ 16 caracteres).                                                                         |
| `No se pudo iniciar la API: connect ECONNREFUSED`             | MySQL no está en ejecución o `DB_HOST`/`DB_PORT` son incorrectos.                                                       |
| `ER_ACCESS_DENIED_ERROR`                                      | Usuario o contraseña de MySQL incorrectos.                                                                              |
| `EADDRINUSE`                                                  | El puerto 3000 está ocupado: cambia `PORT` (y `API_PROXY_TARGET` del frontend).                                         |
| `Unknown collation 'utf8mb4_0900_ai_ci'` al cargar el esquema | Estás usando MariaDB o MySQL 5.7: usa MySQL 8, o reemplaza la colación por `utf8mb4_unicode_ci` solo en tu copia local. |
| El frontend muestra “No se pudo conectar con el servidor”     | El backend está detenido o el proxy apunta a otro puerto.                                                               |
| El frontend muestra “La clave de acceso no es válida”         | La clave escrita en **Acceso** no coincide con `API_KEY`.                                                               |
| `429` frecuentes                                              | Sube `RATE_LIMIT_MAX`; detrás de proxy define `TRUST_PROXY=1`.                                                          |
