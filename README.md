# Sistema de gestión de carga académica y sílabos docentes

Aplicación web para apoyar la programación académica de docentes que dictan
clases en distintas sedes. El repositorio contiene un frontend Angular y una
API REST desarrollada con Spring Boot.

## Estado actual

La funcionalidad implementada permite consultar, registrar, editar y anular
cargas académicas, además de consultar los catálogos que alimentan el
formulario. La API valida la especialidad del docente, su disponibilidad, los
cruces de horario, el tiempo de traslado entre sedes y el máximo de horas
semanales.

Las interfaces de referencia de las historias de usuario y los diagramas del
sistema están en [`docs/`](./docs/).

## Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | Angular 22, TypeScript, RxJS |
| Backend | Java 25, Spring Boot 3.5 |
| Persistencia | Spring Data JPA y PostgreSQL; H2 en memoria solo para pruebas |
| Contrato de API | REST sobre HTTP, con JSON |

## Requisitos

- Java 25.
- Maven 3.9 o posterior.
- Node.js compatible con Angular 22: `^22.22.3`, `^24.15.0` o `>=26.0.0`.
- npm, incluido con Node.js.
- Docker Desktop con PostgreSQL mediante Compose, o PostgreSQL 15 o compatible.
- Chrome o un navegador Chromium compatible para ejecutar las pruebas del
  frontend con Karma.

## Inicio rápido

Inicia PostgreSQL en Docker desde la raíz del repositorio:

```powershell
docker compose up -d postgres
```

Luego inicia el backend:

```powershell
cd backend
mvn spring-boot:run
```

El perfil `dev` se activa por defecto y guarda los datos en PostgreSQL
(`localhost:5432/mi_bd`). El esquema y los datos de ejemplo se inicializan al
arrancar; los registros creados por la aplicación permanecen en el volumen
`pgdata`, incluso al reiniciar los contenedores. La API queda disponible en
`http://localhost:8080` y Swagger en `http://localhost:8080/swagger-ui.html`.

En una segunda terminal, inicia el frontend:

```powershell
cd frontend
npm ci
npm start
```

La aplicación web estará en `http://localhost:4200`. La URL base de la API se
configura en [`frontend/src/environments/environment.ts`](./frontend/src/environments/environment.ts).

## Inicio con Docker Compose

Con Docker Desktop en modo Linux containers y la virtualización habilitada,
desde la raíz del repositorio ejecuta:

```powershell
docker compose up --build -d
```

La aplicación queda en `http://localhost:4200`, la API en
`http://localhost:8080` y PostgreSQL en `localhost:5432`. Compose crea la base
`mi_bd` con el usuario `postgres` y la contraseña local predeterminada
`secret_2025`; puedes cambiarlos con las variables `POSTGRES_DB`,
`POSTGRES_USER` y `POSTGRES_PASSWORD`. El backend usa el perfil `prod` y prepara
el esquema y los datos de ejemplo al iniciar una base vacía.

Para detener los contenedores sin borrar la base de datos, ejecuta
`docker compose down`. Los datos persisten en el volumen `pgdata`.

### Comprobar que los datos se guardan en PostgreSQL

Desde la raíz del repositorio, verifica que PostgreSQL esté activo:

```powershell
docker compose ps
```

El servicio `postgres` debe aparecer como `Up` y, cuando termine de iniciar,
como `healthy`. Comprueba a qué base estás conectado:

```powershell
docker compose exec postgres psql -U postgres -d mi_bd -c "SELECT current_database(), current_user;"
```

Consulta las cargas guardadas:

```powershell
docker compose exec postgres psql -U postgres -d mi_bd -c "SELECT id, ciclo_academico, docente_id, curso_id, estado FROM cargas_academicas ORDER BY id DESC LIMIT 10;"
```

Para comprobar una escritura nueva, registra una carga desde la aplicación y
vuelve a ejecutar la consulta: debe aparecer una fila con su nuevo `id`.
También puedes revisar el total de registros:

```powershell
docker compose exec postgres psql -U postgres -d mi_bd -c "SELECT COUNT(*) AS total_cargas FROM cargas_academicas;"
```

`docker compose down` conserva los datos. **No uses `docker compose down -v`**
si quieres conservarlos: la opción `-v` elimina el volumen `pgdata`.

## Autenticación con Microsoft Entra ID

La aplicación muestra la puerta de inicio de sesión antes de cargar las vistas.
El frontend ofrece dos flujos: cuentas institucionales, usando el tenant
configurado, y cuentas personales de Microsoft (por ejemplo, `@outlook.com` y
`@hotmail.com`), usando la autoridad `consumers`. Spring valida la firma,
audiencia y scope `access_as_user`, y solo acepta tokens emitidos por el tenant
institucional configurado o por el tenant de cuentas personales; no acepta
otros tenants empresariales antes de permitir cualquier ruta `/api/**`.

Configura la app registration de Entra con tipos de cuenta que incluyan cuentas
personales de Microsoft y con la plataforma **Single-page application (SPA)**;
agrega `http://localhost:4200` como redirect URI. Expón también el scope de API
`api://59385a6b-54e6-4a8e-95ca-fb6ac125c9c3/access_as_user` y otorga el
consentimiento requerido. El scope y los identificadores públicos se configuran
en [`frontend/src/environments/environment.ts`](./frontend/src/environments/environment.ts).
No se debe agregar un client secret al frontend.

En el manifiesto de la app registration que expone la API, configura
`"requestedAccessTokenVersion": 2`. El backend valida tokens v2; si el valor
está en `null` o `1`, Entra puede emitir tokens v1 que el backend rechazará.
Después de cambiarlo, cierra sesión y vuelve a entrar para obtener un token
nuevo.

El backend usa el tenant institucional y la audiencia configurados en
`application.yml`; la validación también permite el emisor reservado para
cuentas personales de Microsoft. Para otros entornos, configura las variables
antes de iniciar Spring:

```powershell
$env:ENTRA_TENANT_ID = "c80093b0-33d2-460d-bb11-7ce775fd3199"
$env:ENTRA_API_AUDIENCE = "59385a6b-54e6-4a8e-95ca-fb6ac125c9c3"
$env:CORS_ALLOWED_ORIGINS = "https://academico.ejemplo.edu"
```

El redirect URI del frontend se obtiene de `window.location.origin`; registra
el origen de cada despliegue en Entra y en `CORS_ALLOWED_ORIGINS`.

## Ejecutar con PostgreSQL

El perfil `dev` ya usa PostgreSQL por defecto con la configuración de Compose.
Para conectar el perfil `prod` a otra instancia, prepara el esquema con
[`backend/src/main/resources/schema.sql`](./backend/src/main/resources/schema.sql)
y configura las variables de entorno:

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
| `GET` | `/cargas-academicas/{id}` | Obtiene una carga |
| `POST` | `/cargas-academicas` | Registra una carga |
| `PUT` | `/cargas-academicas/{id}` | Actualiza una carga |
| `DELETE` | `/cargas-academicas/{id}` | Anula una carga |
| `GET` | `/catalogos` | Obtiene docentes, cursos, sedes y ciclos |
| `GET` | `/disponibilidades?docenteId=` | Lista disponibilidad docente |
| `POST` | `/disponibilidades` | Registra un bloque de disponibilidad |
| `DELETE` | `/disponibilidades/{id}` | Elimina disponibilidad |
| `GET` | `/reemplazos` | Lista contingencias y reemplazos |
| `POST` | `/reemplazos` | Registra un reemplazo docente |
| `PUT` | `/reemplazos/{id}/confirmar` | Confirma un reemplazo |
| `GET` | `/silabos?ciclo=&estado=` | Lista sílabos con filtros |
| `POST` | `/silabos` | Registra un sílabo |
| `PUT` | `/silabos/{id}/estado` | Cambia el estado de aprobación |

Las operaciones de escritura validan los datos de entrada y las reglas de
negocio. Los errores se devuelven en un formato uniforme.

## Pruebas

Ejecuta las pruebas del backend desde `backend/`:

```powershell
mvn test
mvn clean verify
```

`mvn clean verify` genera el reporte de JaCoCo en
`backend/target/site/jacoco/index.html` y verifica una cobertura de líneas
mínima de 95 % para `pe.edu.grupo4.carga.service`.

Ejecuta las pruebas del frontend desde `frontend/`:

```powershell
npm test -- --watch=false
```

Karma ejecuta las pruebas en modo headless; asegúrate de tener disponible
Chrome o configura un navegador Chromium compatible.

## Análisis SonarCloud con GitHub Actions

El workflow [`deploy-azure.yml`](./.github/workflows/deploy-azure.yml) ejecuta
las pruebas del backend y frontend, y analiza el repositorio en SonarCloud en
pull requests hacia `master` y en cada push a `master`. Espera el resultado del
quality gate y no realiza despliegues.

En **Settings → Secrets and variables → Actions** del repositorio configura:

| Tipo | Nombre | Valor |
|---|---|---|
| Secret | `SONAR_TOKEN` | Token de SonarCloud |
| Variable | `SONAR_ORGANIZATION` | Clave de organización de SonarCloud |
| Variable | `SONAR_PROJECT_KEY` | Clave del proyecto de SonarCloud |

El análisis usa [`sonar-project.properties`](./sonar-project.properties), con
los reportes de cobertura JaCoCo y LCOV. Para bloquear merges sin aprobación,
protege `master` y exige el check **Tests and SonarCloud quality gate**.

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
- [Diagrama de arquitectura](./docs/arch/diagrama-arch.png)
- [Modelo de base de datos](./docs/bd/modelado-base-datos.png)

### Historias de usuario de referencia

Historias de usuario:
[H01: disponibilidad](./docs/hus/H01-Gestion-disponibilidad.png),
[H02: nueva asignación](./docs/hus/H02-Nueva-asignacion-carga.png),
[H03: consulta de cargas](./docs/hus/H03-Consulta-filtrado-cargas-academicas.png),
[H04: edición y anulación](./docs/hus/H04-Edicion-y-anulacion-carga-academica.png),
[H05: reemplazos docentes](./docs/hus/H05-Contingencias-reemplazos-docentes.png),
[H06: sílabos](./docs/hus/H06-Gestion-y-aprobacion-silabos.png).
