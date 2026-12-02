# Modelo de datos

Base `sistema_incidentes` (MySQL 8, `utf8mb4`). Definida en `src/database/schema.sql` del backend.

```mermaid
erDiagram
    USUARIO ||--o{ INCIDENTE : reporta
    CATEGORIA ||--o{ INCIDENTE : clasifica
    INCIDENTE ||--o{ CONSULTA_IA : tiene
    CONSULTA_IA ||--o{ RESPUESTA_IA : recibe
    RESPUESTA_IA ||--o{ FUENTE_RESPUESTA : cita
    ARTICULO_CONOCIMIENTO ||--o{ FUENTE_RESPUESTA : "es fuente de"
    RESPUESTA_IA ||--o{ CALIFICACION : recibe

    USUARIO {
        bigint id PK
        varchar nombre
        varchar correo UK
        varchar area
        timestamp creado_en
    }
    CATEGORIA {
        bigint id PK
        varchar nombre UK
        varchar descripcion
    }
    INCIDENTE {
        bigint id PK
        varchar titulo
        text descripcion
        bigint categoria_id FK
        enum prioridad
        enum estado
        datetime fecha_creacion
        datetime fecha_resolucion
        bigint usuario_id FK
    }
    ARTICULO_CONOCIMIENTO {
        bigint id PK
        varchar titulo
        text problema
        text sintomas
        text causa
        text solucion
        datetime fecha_creacion
        enum estado
        boolean verificado
    }
    CONSULTA_IA {
        bigint id PK
        bigint incidente_id FK
        text pregunta
        datetime fecha_consulta
        enum estado
    }
    RESPUESTA_IA {
        bigint id PK
        bigint consulta_id FK
        longtext respuesta
        datetime fecha_respuesta
    }
    FUENTE_RESPUESTA {
        bigint id PK
        bigint respuesta_id FK
        bigint articulo_id FK
        decimal similitud
    }
    CALIFICACION {
        bigint id PK
        bigint respuesta_id FK
        tinyint puntuacion
        varchar comentario
        datetime creado_en
    }
```

## Tablas

| Tabla                   | Propósito                                                  | Reglas importantes                                                                                   |
| ----------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `usuario`               | Personas que reportan incidentes.                          | `correo` único. La API no expone el correo.                                                          |
| `categoria`             | Tipos de incidente (redes, software, hardware…).           | `nombre` único.                                                                                      |
| `incidente`             | Incidentes reportados.                                     | FK a categoría y usuario con `ON DELETE RESTRICT`. Índices por estado, prioridad, categoría y fecha. |
| `articulo_conocimiento` | Soluciones documentadas.                                   | Solo `ACTIVO` + `verificado` se usan para responder.                                                 |
| `consulta_ia`           | Preguntas registradas desde un incidente.                  | Se borran en cascada con el incidente.                                                               |
| `respuesta_ia`          | Respuestas escritas por el flujo externo.                  | Se borran en cascada con la consulta.                                                                |
| `fuente_respuesta`      | Artículos usados en cada respuesta y su similitud (0 a 1). | Par `(respuesta_id, articulo_id)` único.                                                             |
| `calificacion`          | Valoración de 1 a 5 de una respuesta.                      | `CHECK puntuacion BETWEEN 1 AND 5`.                                                                  |

> La API actual no expone `fuente_respuesta`; por eso el frontend no muestra las fuentes de cada respuesta.

## Datos de ejemplo (`data.sql`)

| Tabla                   | Registros                   |
| ----------------------- | --------------------------- |
| `usuario`               | 10                          |
| `categoria`             | 6                           |
| `articulo_conocimiento` | 10 (8 activos, 2 inactivos) |
| `incidente`             | 50                          |
| `consulta_ia`           | 6                           |
| `respuesta_ia`          | 4                           |

El script **vacía las tablas** antes de insertar (`TRUNCATE`): úsalo solo en desarrollo.

## Estados de un incidente

```mermaid
stateDiagram-v2
    [*] --> ABIERTO
    ABIERTO --> EN_PROGRESO
    EN_PROGRESO --> RESUELTO: asigna fecha_resolucion
    RESUELTO --> CERRADO
    CERRADO --> ABIERTO: limpia fecha_resolucion
    RESUELTO --> EN_PROGRESO: limpia fecha_resolucion
```

La API permite pasar de cualquier estado a cualquier otro; el diagrama muestra el flujo que propone la interfaz
con su botón de “siguiente paso”. Los botones del panel **Cambiar estado** permiten cualquier transición.
