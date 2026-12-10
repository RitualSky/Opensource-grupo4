# Sistema de gestión de carga académica y sílabos docentes

Aplicación web para apoyar la programación académica de docentes que dictan
clases en distintas sedes. El repositorio contiene un frontend Angular y una
API REST desarrollada con Spring Boot.

## Estado actual

La aplicación permite administrar disponibilidad docente, registrar y
consultar cargas, gestionar contingencias y reemplazos, revisar sílabos,
consultar horarios y exportar reportes. La API valida especialidad,
disponibilidad por ciclo y sede, topes semanales, cruces y traslados entre
sedes. También registra auditoría de las operaciones relevantes.

Las interfaces de referencia de las historias de usuario y los diagramas del
sistema están en [`docs/`](./docs/).

## Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | Angular 22, TypeScript, RxJS |
| Backend | Java 17, Spring Boot 3.5 |
| Persistencia | Spring Data JPA; H2 en desarrollo y PostgreSQL en producción |
| Contrato de API | REST sobre HTTP, con JSON |

## Requisitos

- Java 17 (JDK 17; Maven compiler target 17).
- Maven 3.9 o posterior.
- Node.js compatible con Angular 22: `^22.22.3`, `^24.15.0` o `>=26.0.0`.
- npm, incluido con Node.js.
- PostgreSQL 15 o compatible, solo si se ejecuta con el perfil `prod`.
- Chrome o un navegador Chromium compatible para ejecutar las pruebas del
  frontend con Karma.

## Inicio rápido

Inicia el backend en una terminal, desde la raíz del repositorio:

```powershell
cd backend
mvn spring-boot:run
```

El perfil `dev` se activa por defecto y utiliza H2 en memoria con datos de
desarrollo: cuatro sedes, cinco docentes, cuatro cursos, horarios
disponibles, tres cargas, sílabos, un reemplazo y eventos iniciales de
auditoría. La API queda disponible en `http://localhost:8080`. La consola de
H2 está en `http://localhost:8080/h2-console` (usuario `sa`, sin contraseña).
La interfaz de Swagger está en `http://localhost:8080/swagger-ui.html`.

En una segunda terminal, inicia el frontend:

```powershell
cd frontend
npm ci
npm start
```

La aplicación web estará en `http://localhost:4200`. La URL base de la API se
configura en [`frontend/src/environments/environment.ts`](./frontend/src/environments/environment.ts).

## Ejecutar con PostgreSQL

1. Crea una base de datos PostgreSQL y prepara sus tablas usando
   [`backend/src/main/resources/schema.sql`](./backend/src/main/resources/schema.sql).
2. Configura las variables de entorno y activa el perfil `prod`:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/carga_academica"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "tu-clave-local"
cd backend
mvn spring-boot:run "-Dspring-boot.run.profiles=prod"
```

El perfil `prod` valida el esquema al iniciar y no crea ni modifica tablas
automáticamente. Mantén las credenciales fuera del repositorio.

## API disponible

La API usa el prefijo `/api/v1`.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/cargas-academicas?ciclo=&sedeId=&docenteId=` | Lista cargas con filtros opcionales |
| `GET` | `/cargas-academicas/agrupadas?ciclo=&sedeId=&docenteId=` | Agrupa cargas activas por ciclo, sede y docente |
| `GET` | `/cargas-academicas/{id}` | Obtiene una carga |
| `POST` | `/cargas-academicas` | Registra una carga |
| `PUT` | `/cargas-academicas/{id}` | Actualiza una carga |
| `DELETE` | `/cargas-academicas/{id}` | Anula una carga |
| `GET` | `/catalogos` | Obtiene docentes, cursos, sedes y ciclos |
| `GET` | `/disponibilidades?ciclo=&docenteId=` | Lista disponibilidad por ciclo y docente |
| `POST` | `/disponibilidades` | Registra un bloque de disponibilidad |
| `GET` | `/disponibilidades/{id}` | Obtiene un bloque de disponibilidad |
| `PUT` | `/disponibilidades/{id}` | Actualiza disponibilidad, incluido el ciclo académico |
| `DELETE` | `/disponibilidades/{id}` | Elimina disponibilidad |
| `GET` | `/docentes/{id}/disponibilidades?ciclo=` | Consulta la disponibilidad de un docente y ciclo |
| `GET` | `/docentes/{id}/horario?ciclo=` | Obtiene el horario semanal de cargas activas |
| `GET/POST` | `/sedes` | Lista o registra sedes |
| `GET/PUT/DELETE` | `/sedes/{id}` | Consulta, actualiza o elimina una sede |
| `GET/POST` | `/docentes` | Lista o registra docentes |
| `GET/PUT/DELETE` | `/docentes/{id}` | Consulta, actualiza o elimina un docente |
| `GET/POST` | `/cursos` | Lista o registra cursos |
| `GET/PUT/DELETE` | `/cursos/{id}` | Consulta, actualiza o elimina un curso |
| `GET` | `/reemplazos` | Lista contingencias y reemplazos |
| `POST` | `/reemplazos` | Registra un reemplazo docente |
| `PUT` | `/reemplazos/{id}/confirmar` | Confirma un reemplazo |
| `PUT` | `/reemplazos/{id}/descartar` | Descarta una solicitud de reemplazo |
| `GET` | `/reportes/carga-academica?ciclo=&sedeId=&docenteId=` | Resumen de cargas y horas, filtrable por sede y docente |
| `GET` | `/reportes/carga-academica/exportar?ciclo=&sedeId=&docenteId=` | Exporta el detalle filtrado de cargas como CSV UTF-8 |
| `GET` | `/silabos?ciclo=&estado=` | Lista sílabos con filtros |
| `POST` | `/silabos` | Registra un sílabo |
| `PUT` | `/silabos/{id}/estado` | Cambia el estado de aprobación |
| `GET` | `/auditoria?tipoEntidad=&entidadId=` | Lista hasta 200 eventos de auditoría |

Las operaciones de escritura validan los datos de entrada y las reglas de
negocio. La disponibilidad se guarda por ciclo académico. Los errores se
devuelven en un formato uniforme con `timestamp`, `status`, `error`, `mensaje`
y `path`; `message` se conserva como alias por compatibilidad con el frontend.
La especificación OpenAPI está disponible en
`http://localhost:8080/swagger-ui.html`.

La interfaz Angular incluye administración CRUD de sedes/docentes/cursos,
programación y consulta de cargas, disponibilidad, registro y revisión de
sílabos, reemplazos, horario docente, reportes CSV filtrables e historial.
Los contratos request/response se documentan en
[`docs/api/ejemplos-johan.md`](./docs/api/ejemplos-johan.md).

## Pruebas

Ejecuta las pruebas del backend desde `backend/`:

```powershell
mvn test
mvn clean verify
```

`mvn clean verify` genera el reporte de JaCoCo en
`backend/target/site/jacoco/index.html` y verifica una cobertura de líneas
mínima de 95 % en los paquetes de servicios de cargas, catálogos,
disponibilidad, reportes y auditoría.
En la última ejecución local, 68 pruebas backend pasaron; JaCoCo reportó
96.74 % de líneas, 95.11 % de ramas y 92.58 % de métodos. La configuración
del gate exige 95 % de líneas, no de métodos.

Ejecuta las pruebas del frontend desde `frontend/`:

```powershell
npm test -- --watch=false
npm run test:coverage
npm run lint
npm run build
```

Karma ejecuta las pruebas en modo headless; asegúrate de tener disponible
Chrome o configura un navegador Chromium compatible. La cobertura verifica un
mínimo del 95 % de líneas y sentencias; la última ejecución reportó 100 % de
líneas, sentencias y funciones, y 95.80 % de ramas, con 52 pruebas aprobadas.
ESLint valida TypeScript y plantillas Angular.

## Ramas y Pull Requests

- Usa ramas breves con el formato `feature/<integrante>-<tarea>` (por ejemplo,
  `feature/jojanms`).
- Abre Pull Requests hacia `master`; describe las historias atendidas, enlaza
  los issues y adjunta los comandos/resultados de pruebas.
- Revisa los cambios de otros integrantes y no incluyas archivos generados,
  credenciales ni cambios ajenos al alcance del Pull Request.

## Supuestos del repositorio

- Backend Java 17, Spring Boot 3.5 y Angular 22, según el acuerdo de entrega.
- El esquema de `schema.sql` es la fuente del perfil `prod`; las tablas nuevas
  o columnas añadidas deben desplegarse antes de arrancar la aplicación con
  `ddl-auto: validate`.
- El campo de error `message` se mantiene además de `mensaje` por compatibilidad
  con el cliente Angular existente.
- El perfil de docente se consulta por su identificador; la aplicación no
  incorpora autenticación ni control de identidad del docente.
- La última verificación local de cobertura mide líneas ejecutables; no equivale
  a una evaluación SonarQube/SonarCloud, que requiere un servidor y credenciales
  proporcionadas por el equipo.

## Estructura del repositorio

```text
backend/
  src/main/java/pe/edu/grupo4/
    base/       # Entidades y repositorios compartidos
    carga/      # Controladores, DTO, servicios y persistencia de cargas
    shared/     # Catálogos y manejo compartido de errores
  src/main/resources/
    application.yml
    schema.sql
    data.sql
frontend/
  src/app/
    core/       # Modelos, servicios e interceptores
    features/   # Funcionalidades de la interfaz
docs/
  arch/         # Definición y diagrama de arquitectura
  bd/           # Diagrama de base de datos
  hus/          # Historias de usuario de referencia
```

## Documentación

- [Definición de arquitectura](./docs/arch/Definicion-arch.md)
- [Diagramas C4 y relaciones de componentes](./docs/arch/Definicion-arch.md)
- [Inventario y diagrama de componentes](./.github/modernize/assessment/engines/facts/architecture-diagram.md)
- [Modelo de base de datos](./docs/bd/modelado-base-datos.png)
- [Diagrama ER y script SQL](./docs/bd/modelo-er.md)
- [Pendientes y contratos del equipo](./PENDIENTES.md)

### Historias de usuario de referencia

Historias de usuario:
[H01: disponibilidad](./docs/hus/H01-Gestion-disponibilidad.png),
[H02: nueva asignación](./docs/hus/H02-Nueva-asignacion-carga.png),
[H03: consulta de cargas](./docs/hus/H03-Consulta-filtrado-cargas-academicas.png),
[H04: edición y anulación](./docs/hus/H04-Edicion-y-anulacion-carga-academica.png),
[H05: reemplazos docentes](./docs/hus/H05-Contingencias-reemplazos-docentes.png),
[H06: sílabos](./docs/hus/H06-Gestion-y-aprobacion-silabos.png).

## Material de entrega

- [Informe final en Word](./docs/entrega/Informe_Final_IS303.docx) y
  [PDF](./docs/entrega/Informe_Final_IS303.pdf).
- [Presentación en PowerPoint](./docs/entrega/Presentacion_IS303.pptx) y
  [PDF](./docs/entrega/Presentacion_IS303.pdf).
- [Plantilla de participación en Word](./docs/entrega/Plantilla_Reporte_Participacion.docx)
  y [PDF](./docs/entrega/Plantilla_Reporte_Participacion.pdf).
- [Evidencia de validación local](./docs/entrega/evidencia-validacion.md).
- [ZIP del proyecto](./docs/entrega/Proyecto_IS303_Opensource_Grupo4.zip), que
  excluye dependencias instaladas, artefactos de build, coberturas y `.git`.
