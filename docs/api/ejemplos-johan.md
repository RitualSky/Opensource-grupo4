# Ejemplos de API: cargas, catálogos y disponibilidad

Base URL local: `http://localhost:8080/api/v1`.
Los ejemplos muestran los contratos JSON de las operaciones implementadas en
los endpoints de carga, sedes, docentes, cursos y disponibilidad.

## Cargas académicas

### Registrar carga — `POST /cargas-academicas`

Request:

```json
{
  "cicloAcademico": "2026-2",
  "docenteId": 1,
  "cursoId": 1,
  "seccion": "A",
  "sedeId": 1,
  "diaSemana": "MONDAY",
  "horaInicio": "18:00",
  "horaFin": "20:00"
}
```

Response `201 Created`:

```json
{
  "id": 15,
  "cicloAcademico": "2026-2",
  "docenteId": 1,
  "docente": "Ana Torres",
  "cursoId": 1,
  "curso": "Programación Orientada a Objetos",
  "seccion": "A",
  "sedeId": 1,
  "sede": "Campus San Miguel",
  "diaSemana": "MONDAY",
  "horaInicio": "18:00:00",
  "horaFin": "20:00:00",
  "estado": "ACTIVA",
  "horasAcumuladas": 4.0
}
```

### Consultar cargas

- `GET /cargas-academicas?ciclo=2026-2&sedeId=1&docenteId=1` responde un arreglo
  con elementos `CargaAcademicaResponse`.
- `GET /cargas-academicas/15` responde un elemento `CargaAcademicaResponse`.
- `PUT /cargas-academicas/15` acepta el mismo JSON que el registro y devuelve
  el recurso actualizado.
- `DELETE /cargas-academicas/15` anula la carga y responde `204 No Content`.

## Sedes

### Crear — `POST /sedes`

Request:

```json
{
  "nombre": "Campus San Miguel",
  "distrito": "San Miguel",
  "direccion": "Av. La Marina 1234"
}
```

Response `201 Created`:

```json
{
  "id": 5,
  "nombre": "Campus San Miguel",
  "distrito": "San Miguel",
  "direccion": "Av. La Marina 1234"
}
```

`GET /sedes` responde un arreglo de `SedeResponse`; `GET /sedes/5` y
`PUT /sedes/5` responden un `SedeResponse`; `DELETE /sedes/5` responde
`204 No Content`.

## Docentes

### Crear — `POST /docentes`

Request:

```json
{
  "nombres": "María",
  "apellidos": "Quispe",
  "correo": "maria.quispe@example.edu.pe",
  "especialidad": "Programación",
  "modalidadTiempoParcial": true,
  "maxHorasSemanales": 20,
  "estado": "ACTIVO"
}
```

Response `201 Created`:

```json
{
  "id": 5,
  "nombres": "María",
  "apellidos": "Quispe",
  "nombreCompleto": "María Quispe",
  "correo": "maria.quispe@example.edu.pe",
  "especialidad": "Programación",
  "modalidadTiempoParcial": true,
  "maxHorasSemanales": 20,
  "estado": "ACTIVO"
}
```

`GET /docentes` responde un arreglo de `DocenteResponse`; `GET /docentes/5` y
`PUT /docentes/5` responden un `DocenteResponse`; `DELETE /docentes/5` responde
`204 No Content`. El correo debe ser único.

## Cursos

### Crear — `POST /cursos`

Request:

```json
{
  "codigo": "INF401",
  "nombre": "Arquitectura de Software",
  "especialidadRequerida": "Programación",
  "horasSemanales": 4
}
```

Response `201 Created`:

```json
{
  "id": 5,
  "codigo": "INF401",
  "nombre": "Arquitectura de Software",
  "especialidadRequerida": "Programación",
  "horasSemanales": 4
}
```

`GET /cursos` responde un arreglo de `CursoResponse`; `GET /cursos/5` y
`PUT /cursos/5` responden un `CursoResponse`; `DELETE /cursos/5` responde
`204 No Content`. El código debe ser único.

## Disponibilidad por ciclo

### Crear — `POST /disponibilidades`

Request:

```json
{
  "cicloAcademico": "2026-2",
  "docenteId": 1,
  "diaSemana": "MONDAY",
  "horaInicio": "08:00",
  "horaFin": "12:00",
  "sedeId": 1
}
```

Response `201 Created`:

```json
{
  "id": 9,
  "cicloAcademico": "2026-2",
  "docenteId": 1,
  "docente": "Ana Torres",
  "diaSemana": "MONDAY",
  "horaInicio": "08:00:00",
  "horaFin": "12:00:00",
  "sedeId": 1,
  "sede": "Campus San Miguel"
}
```

- `GET /disponibilidades?ciclo=2026-2&docenteId=1` responde un arreglo de
  `DisponibilidadResponse`.
- `GET /disponibilidades/9` y `PUT /disponibilidades/9` responden un
  `DisponibilidadResponse`.
- `DELETE /disponibilidades/9` responde `204 No Content`.

## Errores

Todos los errores usan la forma común:

```json
{
  "timestamp": "2026-12-09T22:00:00Z",
  "status": 422,
  "error": "Unprocessable Entity",
  "mensaje": "Horario fuera de disponibilidad del docente",
  "message": "Horario fuera de disponibilidad del docente",
  "path": "/api/v1/cargas-academicas"
}
```

Errores de validación son `400`, recursos no encontrados `404`, cruces de
horario/traslados y restricciones de integridad `409`, y reglas de negocio
semánticas (disponibilidad, especialidad y tope semanal) `422`.

## Cargas agrupadas

### Consultar — `GET /cargas-academicas/agrupadas?ciclo=2026-2&sedeId=1&docenteId=1`

Response `200 OK`:

```json
[
  {
    "cicloAcademico": "2026-2",
    "sedeId": 1,
    "sede": "Campus San Miguel",
    "docenteId": 1,
    "docente": "Ana Torres",
    "horasAsignadas": 4,
    "cargas": [
      {
        "id": 1,
        "cicloAcademico": "2026-2",
        "docenteId": 1,
        "docente": "Ana Torres",
        "cursoId": 1,
        "curso": "Programación Orientada a Objetos",
        "seccion": "A",
        "sedeId": 1,
        "sede": "Campus San Miguel",
        "diaSemana": "MONDAY",
        "horaInicio": "14:00:00",
        "horaFin": "16:00:00",
        "estado": "ACTIVA",
        "horasAcumuladas": 4.0
      }
    ]
  }
]
```

## Horario y disponibilidad del perfil docente

- `GET /docentes/1/disponibilidades?ciclo=2026-2` responde un arreglo de
  `DisponibilidadResponse`, igual al listado filtrado de disponibilidad.
- `GET /docentes/1/horario?ciclo=2026-2` responde un resumen:

```json
{
  "docenteId": 1,
  "docente": "Ana Torres",
  "cicloAcademico": "2026-2",
  "horasSemanales": 4,
  "cargas": []
}
```

## Reemplazos y contingencias

### Crear — `POST /reemplazos`

Request:

```json
{
  "cargaId": 1,
  "docenteReemplazoId": 5,
  "fecha": "2026-12-07",
  "motivo": "Licencia médica"
}
```

Response `201 Created` contiene `id`, la carga (`carga`), docente original y
reemplazante, fecha, motivo y estado `REGISTRADO`.

- `GET /reemplazos` responde una lista de reemplazos.
- `PUT /reemplazos/9/confirmar` responde el mismo DTO con estado `CONFIRMADO`.
- `PUT /reemplazos/9/descartar` responde el mismo DTO con estado `DESCARTADO`.

## Sílabos

### Registrar — `POST /silabos`

Request:

```json
{
  "cicloAcademico": "2026-2",
  "cursoId": 1,
  "docenteId": 1,
  "version": "v1.0",
  "urlDocumento": "https://example.com/silabo-inf201.pdf",
  "observaciones": null
}
```

Response `201 Created`:

```json
{
  "id": 4,
  "cicloAcademico": "2026-2",
  "curso": { "id": 1, "nombre": "Programación Orientada a Objetos" },
  "docente": { "id": 1, "nombres": "Ana", "apellidos": "Torres" },
  "version": "v1.0",
  "urlDocumento": "https://example.com/silabo-inf201.pdf",
  "estadoAprobacion": "PENDIENTE",
  "observaciones": null,
  "fechaActualizacion": "2026-12-09T22:00:00Z"
}
```

- `GET /silabos?ciclo=2026-2&estado=OBSERVADO` responde una lista de
  `SilaboResponse`.
- `PUT /silabos/4/estado` acepta `{"estado":"OBSERVADO","observaciones":"Completar bibliografía"}` o
  `{"estado":"APROBADO","observaciones":null}` y devuelve el sílabo actualizado.

## Reportes

- `GET /reportes/carga-academica?ciclo=2026-2&sedeId=1&docenteId=1` responde:

```json
{
  "cicloAcademico": "2026-2",
  "sedeId": 1,
  "sede": "Campus San Miguel",
  "cargasActivas": 1,
  "horasAsignadas": 4,
  "porSede": [
    { "sedeId": 1, "sede": "Campus San Miguel", "cargasActivas": 1, "horasAsignadas": 4 }
  ],
  "porDocente": [
    { "docenteId": 1, "docente": "Ana Torres", "cargasActivas": 1, "horasAsignadas": 4 }
  ]
}
```

- Ambos parámetros `sedeId` y `docenteId` son opcionales; el reporte y el CSV
  aplican los filtros especificados sobre las cargas activas del ciclo.
- `GET /reportes/carga-academica/exportar?ciclo=2026-2&sedeId=1&docenteId=1`
  descarga un archivo `text/csv; charset=UTF-8` con la fila de encabezados y
  las cargas activas que coincidan con los filtros.

## Historial de auditoría

- `GET /auditoria?tipoEntidad=SILABO` devuelve hasta 200 eventos del tipo
  solicitado. Se puede combinar con `entidadId`.

```json
[
  {
    "id": 12,
    "tipoEntidad": "SILABO",
    "entidadId": 4,
    "accion": "APROBADO",
    "descripcion": "El estado cambió de PENDIENTE a APROBADO",
    "fecha": "2026-12-09T22:00:00Z"
  }
]
```
