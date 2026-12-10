# Estado de tareas y contratos de integración

Esta rama local `feature/entrega-final` integra el trabajo previo de
`feature/jojanms` con cambios de `origin/master`. No se ha publicado todavía.
Las tareas señaladas en el informe con otros responsables tienen
implementación en esta integración; coordinar con el equipo antes de
sobrescribirlas o llevarlas a otras ramas.

## Trabajo de Johan Martínez

| Tarea | Estado | Implementación / validación |
|---|---|---|
| T-02 / HU-02: repositorios, DTOs y mappers | Completa | Repositorios para entidades base, filtros por ciclo/día y respuestas DTO. |
| T-03 / HU-02: reglas para registrar cargas | Completa | Disponibilidad, especialidad, máximo semanal, cruce, traslado de 60 minutos y exclusión de la propia carga al editar. Las cargas anuladas no bloquean. |
| T-04 / HU-01: CRUD de catálogos y disponibilidad | Completa | Endpoints e interfaces CRUD para sedes, docentes, cursos y disponibilidad por ciclo; DTOs, validación y manejo uniforme de errores. |
| Pruebas de esta integración | Completa para el gate configurado | 68 pruebas backend pasan; JaCoCo reportó 96.74 % de líneas, 95.11 % de ramas y 92.58 % de métodos. El gate del backend exige 95 % de líneas. Angular pasó 52 pruebas: 100 % de líneas, sentencias y funciones, y 95.80 % de ramas. Estos resultados describen la rama integrada, no atribuyen porcentajes individuales. |

## Tareas del equipo integradas en esta rama

| Responsable indicado en el informe | Tarea | Estado y contrato |
|---|---|---|
| Ariel Valdivia (responsable indicado en el informe) | T-05 / HU-03: consultas de cargas (CP-06) | Funcionalidad integrada y cubierta por API; no aparece una rama `feature/ariel` ni un PR de Ariel en la consulta actual de GitHub. Validar autoría y evidencia individual con el equipo. |
| Ariel Valdivia (responsable indicado en el informe) | T-06 / HU-04: edición y anulación (CP-07) | Funcionalidad integrada y cubierta por API; no aparece una rama `feature/ariel` ni un PR de Ariel en la consulta actual de GitHub. Validar autoría y evidencia individual con el equipo. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-07 / HU-10: reportes y exportación | Completa en esta integración. `GET /api/v1/reportes/carga-academica?ciclo=&sedeId=&docenteId=` agrupa horas por sede/docente; `/exportar` acepta los mismos filtros y entrega CSV UTF-8. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-08 / HU-10: reportes Angular | Completa en esta integración. La vista Reportes presenta totales por sede/docente, permite filtrar por sede/docente y exporta el resultado a CSV. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-09 / HU-05 y HU-06: trazabilidad | Completa en esta integración. `AuditoriaService` registra cambios de cargas, sílabos y reemplazos; `GET /api/v1/auditoria` permite filtrar eventos. |
| Gianfranco Carrasco (`feature/gianfranco`) | T-10 / transversal HU-01 a HU-10: pruebas globales | Parcial. Backend: 68 pruebas, build de tests y gate JaCoCo de líneas aprobados (96.74 % líneas, 95.11 % ramas; 92.58 % métodos). Frontend: 52 pruebas, lint y build aprobados (100 % líneas/sentencias/funciones, 95.80 % ramas). SonarQube/SonarCloud no se ha ejecutado y requiere acceso del equipo. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-11 / HU-09: estado de sílabos | Completa en esta integración. `GET/POST /api/v1/silabos` y `PUT /{id}/estado`, con transiciones, observaciones y DTOs. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-12 / HU-09: interfaz de sílabos | Completa en esta integración. La vista permite filtrar, observar, aprobar y abrir el documento asociado. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-13 / HU-10: carga agrupada | Completa en esta integración. `GET /api/v1/cargas-academicas/agrupadas` agrupa cargas activas, con filtros opcionales por ciclo/sede/docente. |
| Miguel Ángel Jesus Rimachi (`feature/migueljesus`) | T-14 / HU-10: distribución de horas | Completa en esta integración. Vista de Reportes con distribución por sede/docente y descarga CSV. |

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
- No se ha producido ni verificado un análisis SonarQube/SonarCloud en esta
  máquina. Configurar el servidor/proyecto y token del equipo antes de informar
  ese resultado.
- Las capturas reales de la interfaz y el registro de participación individual
  deben agregarse por el equipo; los resultados HTTP y de pruebas no sustituyen
  esas evidencias.
- El informe recibido tiene discrepancias en docente, ciclo y grafía del nombre
  de Johan; confirmar esos datos antes de entregar la versión final.
- Para integrar esta rama con el trabajo de cada integrante, revisar conflictos
  y conservar una sola implementación por contrato.
