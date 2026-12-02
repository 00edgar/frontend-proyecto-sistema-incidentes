# Arquitectura del frontend

Aplicación de una sola página (SPA) con **React 19**, **React Router 7** y **Vite 8**, sin librerías de estado ni
de estilos: CSS propio con variables y componentes pequeños.

## Estructura

```
src/
├── main.jsx                 Monta la app con router, notificaciones y catálogos
├── App.jsx                  Tabla de rutas
├── config/entorno.js        Lee y normaliza las variables VITE_ del entorno actual
├── api/
│   ├── cliente.js           fetch + tiempo límite + x-api-key + ApiError
│   ├── servicios.js         Una función por endpoint del backend
│   ├── sesion.js            Clave de escritura en sessionStorage
│   └── constantes.js        ENUM del backend con etiqueta y color
├── context/Catalogos.jsx    Categorías y usuarios cargados una sola vez
├── hooks/
│   ├── useConsulta.js       Carga de datos con cancelación y recarga
│   ├── useSesion.js         ¿Hay clave guardada? (se actualiza en vivo)
│   └── useTema.js           Tema claro/oscuro
├── components/
│   ├── layout/              Layout (menú + cabecera), EncabezadoPagina, EstadoServidor
│   └── ui/                  Boton, Campo, Tarjeta, Insignia, Aviso, Modal, Paginacion, Estrellas, Notificaciones, Icono…
├── pages/
│   ├── Panel.jsx            Resumen y métricas
│   ├── incidentes/          Lista, nuevo, detalle y consultas al asistente
│   ├── articulos/           Lista, detalle y formulario (crear/editar)
│   ├── Acceso.jsx           Clave de escritura
│   ├── Ayuda.jsx            Guía y datos de conexión
│   └── NoEncontrado.jsx
├── styles/                  variables.css · base.css · layout.css · componentes.css
├── utils/formato.js         Fechas, tiempos relativos, duraciones, bytes UTF-8
└── test/                    Configuración y utilidades de pruebas
```

## Rutas

| Ruta                    | Pantalla                       | Endpoints usados                                                                                 |
| ----------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `/`                     | Panel                          | `GET /incidentes` (conteos y recientes), `GET /articulos`                                        |
| `/incidentes`           | Lista con filtros y paginación | `GET /incidentes`                                                                                |
| `/incidentes/nuevo`     | Registro de incidente          | `POST /incidentes`                                                                               |
| `/incidentes/:id`       | Detalle, estado y consultas    | `GET/PATCH /incidentes/:id…`, `GET/POST …/consultas-ia`, `POST /consultas-ia/:id/calificaciones` |
| `/articulos`            | Base de conocimiento           | `GET /articulos`                                                                                 |
| `/articulos/nuevo`      | Nuevo artículo                 | `POST /articulos`                                                                                |
| `/articulos/:id`        | Detalle, activar y verificar   | `GET /articulos/:id`, `PATCH /articulos/:id/estado`                                              |
| `/articulos/:id/editar` | Edición                        | `PUT /articulos/:id`                                                                             |
| `/acceso`               | Clave de escritura             | —                                                                                                |
| `/ayuda`                | Ayuda                          | —                                                                                                |

Todas las pantallas usan además `GET /categorias`, `GET /usuarios` (contexto de catálogos) y `GET /health`
(indicador de la cabecera, cada 60 s).

## Flujo de datos

```mermaid
flowchart LR
    P[Página] -->|useConsulta| S[servicios.js]
    P -->|acciones| S
    S --> C[cliente.js]
    C -->|fetch /api/v1/...| X[Proxy Vite o nginx]
    X --> B[(Backend Express)]
    C -.->|ApiError| P
    K[sesion.js] -->|x-api-key| C
```

- **Lecturas:** `useConsulta(fn, deps)` ejecuta la función, cancela la petición anterior si cambian los
  filtros y conserva los datos previos mientras carga (sin parpadeos).
- **Escrituras:** las páginas llaman al servicio, muestran el error con `AvisoError` (incluye `detalles` de
  validación) y confirman con una notificación.
- **Filtros en la URL:** las listas guardan filtros y página en la query string, así los enlaces se pueden
  compartir y el botón “atrás” funciona.
- **Validación doble:** los formularios aplican las mismas reglas que el backend (`validaciones.js`) para avisar
  antes de enviar; el backend sigue siendo la fuente de verdad.
- **Modo solo lectura:** sin clave, los botones de escritura se deshabilitan y se explica cómo habilitarlos.

## Sistema de diseño

Paleta amigable definida en `src/styles/variables.css` (con equivalente para tema oscuro):

| Uso        | Variable           | Claro     | Oscuro    |
| ---------- | ------------------ | --------- | --------- |
| Principal  | `--color-primario` | `#3b82c4` | `#6aa8e0` |
| Acento     | `--color-acento`   | `#2aa39a` | `#4cc3b8` |
| Éxito      | `--color-exito`    | `#2f8f5b` | `#5cc28a` |
| Aviso      | `--color-aviso`    | `#a86a00` | `#f0b54a` |
| Peligro    | `--color-peligro`  | `#c8463d` | `#f0837a` |
| Fondo      | `--fondo`          | `#f5f7fb` | `#141a21` |
| Superficie | `--superficie`     | `#ffffff` | `#1c232c` |
| Menú       | `--barra-fondo`    | `#1f3b57` | `#10161d` |

Cada color tiene una variante `-suave` para fondos de insignias y avisos. Los estados y prioridades usan siempre
el mismo tono (`constantes.js`): abierto = info, en progreso = aviso, resuelto = éxito, cerrado = neutro;
crítica = peligro, alta = aviso, media = info, baja = éxito.

Accesibilidad: foco visible, etiquetas asociadas a cada campo, `aria-invalid` y mensajes de error con
`role="alert"`, modales con `aria-modal` y cierre con Escape, y respeto de `prefers-reduced-motion`.

Diseño adaptable: menú lateral fijo en escritorio y desplegable en pantallas menores a 820 px.

## Pruebas

Vitest + Testing Library en `jsdom`. `src/test/utilidades.jsx` ofrece:

- `simularApi({ 'GET /ruta': { status, cuerpo } })` — reemplaza `fetch` y responde por método y ruta.
- `renderizar(<Pagina />, { ruta, patron })` — monta con router, notificaciones y catálogos.

Las pruebas cubren el cliente HTTP, la configuración de entornos, el formato de datos y los flujos principales
de cada pantalla (filtros, registro, cambio de estado, preguntas, calificaciones, artículos, panel y acceso).
