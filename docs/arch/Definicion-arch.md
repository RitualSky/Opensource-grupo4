# Arquitectura del sistema

## Alcance implementado

El sistema implementa una interfaz Angular y una API REST Spring Boot para
administrar catálogos, disponibilidad, cargas académicas, reemplazos, sílabos,
reportes, horarios e historial de auditoría. La API es la fuente de verdad para
las reglas del dominio; la interfaz agrega validaciones de experiencia de uso.

## C4 - Contexto

```mermaid
flowchart LR
    Coordinacion["Coordinación académica"]
    Sistema["Sistema de Gestión de Carga Académica y Sílabos"]

    Coordinacion -->|"programa, consulta y supervisa"| Sistema
```

La aplicación no se integra con proveedores externos ni incluye autenticación
en el alcance actual. El perfil docente se consulta mediante el identificador
recibido por la API.

## C4 - Contenedores

```mermaid
flowchart LR
    Coordinacion["Coordinación académica"]
    Navegador["Navegador web"]
    Angular["Aplicación web Angular 22"]
    Api["API REST Spring Boot 3.5 y Java 17"]
    BaseDatos[("H2 dev o PostgreSQL prod")]

    Coordinacion -->|"interactúa"| Navegador
    Navegador -->|"sirve la aplicación"| Angular
    Angular -->|"HTTP y JSON"| Api
    Api -->|"Spring Data JPA"| BaseDatos
```

## C4 - Componentes y organización

El diagrama de componentes, su inventario y los flujos entre capas se
mantienen en el
[diagrama de arquitectura](../../.github/modernize/assessment/engines/facts/architecture-diagram.md).
En el backend, los controladores REST traducen HTTP a DTOs, los servicios
implementan reglas de negocio, los repositorios consultan entidades JPA y
`GlobalExceptionHandler` devuelve errores JSON uniformes. En Angular,
`AppComponent` organiza los módulos principales y `CargaAcademicaComponent`
coordina el formulario y la consulta de cargas.

## Capas del backend

| Capa | Paquetes principales | Responsabilidad |
|---|---|---|
| Presentación REST | `base.controller`, `carga.controller`, `carga.reportes.controller`, `carga.auditoria.controller` | Define endpoints `/api/v1` y valida DTOs de entrada. |
| Servicios de dominio | `base.service`, `carga.service`, `carga.reportes.service`, `carga.auditoria.service` | Aplica reglas de carga, disponibilidad, reportes, sílabos, reemplazos y auditoría. |
| Persistencia | `base.repository`, `carga.repository`, `base.entity`, `carga.entity` | Consulta y persiste el modelo relacional mediante Spring Data JPA. |
| Transversal | `shared.config`, `shared.exception` | Configura CORS y maneja errores de forma uniforme. |

## Flujos relevantes

1. La interfaz envía DTOs JSON a los controladores REST.
2. Los controladores delegan al servicio correspondiente; las validaciones de
   negocio no se consideran satisfechas por las validaciones visuales.
3. Los servicios consultan catálogos y cargas mediante repositorios, aplican
   las reglas y devuelven DTOs.
4. La disponibilidad se filtra por ciclo académico; los reportes aceptan ciclo,
   sede y docente; las cargas activas alimentan horario, reportes y exportación.
5. El manejador global devuelve errores con `timestamp`, `status`, `error`,
   `mensaje` y `path`. El cliente acepta además el alias `message`.

## Datos y configuración

El perfil `dev` usa H2 en memoria, `schema.sql` y `data.sql`. El perfil `prod`
usa PostgreSQL configurado por `DB_URL`, `DB_USERNAME` y `DB_PASSWORD`, y
valida un esquema preparado previamente. Los datos de auditoría se guardan en
la tabla `AUDITORIA`; `tipo_entidad` y `entidad_id` forman una referencia
polimórfica sin clave foránea.

## Decisiones y límites

- Los DTOs mantienen el contrato HTTP separado de las entidades JPA.
- El servicio de carga valida disponibilidad, especialidad, tope semanal,
  cruces y traslados entre sedes al crear y editar.
- No se afirma autenticación ni control por identidad: las rutas que consultan
  al docente requieren un ID explícito.
- Los cambios del esquema de producción deben desplegarse antes de arrancar la
  aplicación con `ddl-auto: validate`.
