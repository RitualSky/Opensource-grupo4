# Modelo entidad-relación

El esquema ejecutable está en [`schema.sql`](../../backend/src/main/resources/schema.sql);
los registros de desarrollo están en
[`data.sql`](../../backend/src/main/resources/data.sql).

```mermaid
erDiagram
    DOCENTE ||--o{ DISPONIBILIDAD_DOCENTE : declara
    SEDE ||--o{ DISPONIBILIDAD_DOCENTE : corresponde
    DOCENTE ||--o{ CARGA_ACADEMICA : recibe
    CURSO ||--o{ CARGA_ACADEMICA : programa
    SEDE ||--o{ CARGA_ACADEMICA : alberga
    CARGA_ACADEMICA ||--o{ REEMPLAZO_CONTINGENCIA : origina
    DOCENTE ||--o{ REEMPLAZO_CONTINGENCIA : titular
    DOCENTE ||--o{ REEMPLAZO_CONTINGENCIA : reemplazante
    CURSO ||--o{ SILABO : documenta
    DOCENTE ||--o{ SILABO : prepara

    DOCENTE {
        bigint id PK
        string nombres
        string apellidos
        string correo UK
        string especialidad
        boolean modalidad_tiempo_parcial
        int max_horas_semanales
        string estado
    }
    CURSO {
        bigint id PK
        string codigo UK
        string nombre
        string especialidad_requerida
        int horas_semanales
    }
    SEDE {
        bigint id PK
        string nombre
        string distrito
        string direccion
    }
    DISPONIBILIDAD_DOCENTE {
        bigint id PK
        string ciclo_academico
        bigint docente_id FK
        string dia_semana
        time hora_inicio
        time hora_fin
        bigint sede_id FK
    }
    CARGA_ACADEMICA {
        bigint id PK
        string ciclo_academico
        bigint docente_id FK
        bigint curso_id FK
        string seccion
        bigint sede_id FK
        string dia_semana
        time hora_inicio
        time hora_fin
        string estado
    }
    REEMPLAZO_CONTINGENCIA {
        bigint id PK
        bigint carga_id FK
        bigint docente_original_id FK
        bigint docente_reemplazo_id FK
        date fecha
        string motivo
        string estado
    }
    SILABO {
        bigint id PK
        string ciclo_academico
        bigint curso_id FK
        bigint docente_id FK
        string version
        string url_documento
        string estado_aprobacion
        string observaciones
        timestamp fecha_actualizacion
    }
    AUDITORIA {
        bigint id PK
        string tipo_entidad
        bigint entidad_id
        string accion
        string descripcion
        timestamp fecha
    }
```

La disponibilidad está aislada por ciclo, docente y día mediante el índice
`idx_disponibilidad_docente_ciclo_dia`. Las cargas se validan por ciclo,
docente y día mediante `idx_carga_docente_ciclo_dia`. La tabla `AUDITORIA`
almacena eventos de varias clases de entidades; `tipo_entidad` e `entidad_id`
identifican el objeto auditado y no forman una FK polimórfica.
