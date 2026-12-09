# Estado de tareas y contratos de integración

Este estado corresponde a `feature/jojanms`, completada a petición del usuario
para integrar el alcance completo del proyecto. Las tareas señaladas en el
informe con otros responsables ya tienen implementación en esta rama; deben
coordinarse con el equipo antes de sobrescribirlas o llevarlas a otras ramas.

## Trabajo de Johan Martínez

| Tarea | Estado | Implementación / validación |
|---|---|---|
| T-02 / HU-02: repositorios, DTOs y mappers | Completa | Repositorios para entidades base, filtros por ciclo/día y respuestas DTO. |
| T-03 / HU-02: reglas para registrar cargas | Completa | Disponibilidad, especialidad, máximo semanal, cruce, traslado de 60 minutos y exclusión de la propia carga al editar. Las cargas anuladas no bloquean. |
| T-04 / HU-01: CRUD de catálogos y disponibilidad | Completa | Endpoints CRUD de sedes, docentes, cursos y disponibilidad por ciclo; DTOs, validación y manejo uniforme de errores. |
| Pruebas de Johan | Completa | 57 pruebas backend pasan con MockMvc/H2; JaCoCo verificó 95 % de líneas del bundle y mínimo 95 % en los paquetes de servicio. |

## Tareas del equipo integradas en esta rama

| Responsable indicado en el informe | Tarea | Estado y contrato |
|---|---|---|
| Ariel Valdivia (`feature/ariel`) | T-05 / HU-03: consultas de cargas (CP-06) | Completa. `GET /api/v1/cargas-academicas` filtra por ciclo, sede y docente; `/agrupadas` devuelve DTOs agrupados por ciclo/sede/docente. |
| Ariel Valdivia (`feature/ariel`) | T-06 / HU-04: edición y anulación (CP-07) | Completa. `PUT /api/v1/cargas-academicas/{id}` reutiliza validaciones y excluye la carga editada; `DELETE` cambia estado a `ANULADA`. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-07: reportes y exportación | Completa. `GET /api/v1/reportes/carga-academica?ciclo=&sedeId=` agrupa horas por sede/docente; `/exportar` entrega CSV UTF-8. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-08: reportes Angular | Completa. La vista Reportes presenta totales por sede/docente y permite exportar CSV. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-09: trazabilidad | Completa. `AuditoriaService` registra cambios de cargas, sílabos y reemplazos; `GET /api/v1/auditoria` permite filtrar eventos. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-10: pruebas globales | Completa. Backend verificado con Maven/Java 17 y H2; frontend con build y pruebas Karma. JaCoCo exige 95 % de líneas en paquetes de servicio. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-11: estado de sílabos | Completa. `GET/POST /api/v1/silabos` y `PUT /{id}/estado`, con transiciones, observaciones y DTOs. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-12: interfaz de sílabos | Completa. La vista permite filtrar, observar, aprobar y abrir el documento asociado. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-13: carga agrupada | Completa. `GET /api/v1/cargas-academicas/agrupadas` agrupa cargas activas, con filtros opcionales por ciclo/sede/docente. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-14: distribución de horas | Completa. Vista de Reportes con distribución por sede/docente y descarga CSV. |

## Historias inicialmente sin responsable

| Historia | Estado | Contrato |
|---|---|---|
| HU-05: reemplazos y contingencias | Completa | `POST /api/v1/reemplazos` valida docente, especialidad, disponibilidad, cruces y traslado; los reemplazos se confirman o descartan con `PUT /{id}/confirmar` y `PUT /{id}/descartar`. |
| HU-06: revisión y aprobación de sílabos | Completa | Registro pendiente; transición a observado (requiere comentario) o aprobado; un sílabo aprobado es terminal. |
| HU-07: disponibilidad desde perfil docente | Completa para consulta por identificador | `GET /api/v1/docentes/{id}/disponibilidades?ciclo=`; no existe autenticación en el alcance actual para limitar el acceso al docente autenticado. |
| HU-08: horario semanal del docente | Completa | `GET /api/v1/docentes/{id}/horario?ciclo=` responde cargas activas ordenadas y total de horas. |

## Cierre y limitaciones

- Los endpoints usan DTOs en sus fronteras; no exponen entidades JPA.
- El perfil `prod` usa `ddl-auto: validate`; las bases PostgreSQL existentes
  deben actualizarse con el esquema antes del despliegue.
- No se añadió autenticación/autorización; la consulta de perfil usa el ID
  proporcionado en la ruta.
- Para integrar esta rama con el trabajo de cada integrante, revisar conflictos
  y conservar una sola implementación por contrato.
