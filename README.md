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
| Persistencia | Spring Data JPA; H2 en archivo durante el desarrollo y PostgreSQL en producción |
| Contrato de API | REST sobre HTTP, con JSON |

## Requisitos

- Java 25.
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

El perfil `dev` se activa por defecto y utiliza una base H2 local en
`backend/data/carga_academica.mv.db`; no necesitas instalar un servidor de base
de datos. Los registros permanecen después de reiniciar el backend y los datos
de ejemplo se insertan solo cuando las tablas están vacías. La API queda
disponible en `http://localhost:8080`. La consola de H2 está en
`http://localhost:8080/h2-console` (usuario `sa`, sin contraseña; JDBC URL
`jdbc:h2:file:./data/carga_academica;MODE=PostgreSQL`).
La interfaz de Swagger está en `http://localhost:8080/swagger-ui.html`.

En una segunda terminal, inicia el frontend:

```powershell
cd frontend
npm ci
npm start
```

La aplicación web estará en `http://localhost:4200`. La URL base de la API se
configura en [`frontend/src/environments/environment.ts`](./frontend/src/environments/environment.ts).

## Autenticación con Microsoft Entra ID

La aplicación muestra la puerta de inicio de sesión antes de cargar las vistas.
El frontend obtiene un access token delegado con MSAL y Spring valida su firma,
tenant, audiencia y scope `access_as_user` antes de permitir cualquier ruta
`/api/**`.

Configura la app registration de Entra con la plataforma **Single-page
application (SPA)** y agrega `http://localhost:4200` como redirect URI. Expón
también el scope de API
`api://59385a6b-54e6-4a8e-95ca-fb6ac125c9c3/access_as_user` y otorga el
consentimiento requerido. El scope y los identificadores públicos se configuran
en [`frontend/src/environments/environment.ts`](./frontend/src/environments/environment.ts).
No se debe agregar un client secret al frontend.

En el manifiesto de la app registration que expone la API, configura
`"requestedAccessTokenVersion": 2`. El backend valida tokens v2; si el valor
está en `null` o `1`, Entra puede emitir tokens v1 que el backend rechazará.
Después de cambiarlo, cierra sesión y vuelve a entrar para obtener un token
nuevo.

El backend usa el tenant y la audiencia configurados en `application.yml`. Para
otros entornos, configura las variables antes de iniciar Spring:

```powershell
$env:ENTRA_TENANT_ID = "c80093b0-33d2-460d-bb11-7ce775fd3199"
$env:ENTRA_API_AUDIENCE = "59385a6b-54e6-4a8e-95ca-fb6ac125c9c3"
$env:CORS_ALLOWED_ORIGINS = "https://academico.ejemplo.edu"
```

El redirect URI del frontend se obtiene de `window.location.origin`; registra
el origen de cada despliegue en Entra y en `CORS_ALLOWED_ORIGINS`.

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

## Despliegue en Azure con GitHub Actions

El workflow [`deploy-azure.yml`](./.github/workflows/deploy-azure.yml) se
ejecuta en pull requests hacia `master` y en cada push a `master`. Construye
ambas aplicaciones, ejecuta sus pruebas y espera a que SonarCloud apruebe el
quality gate. El despliegue de ambos App Service solo se ejecuta en `master`
y únicamente si todos esos pasos pasan.

### Checklist de configuración

1. En SonarCloud, crea o vincula el proyecto del repositorio y confirma que
   exista un quality gate configurado. El análisis del workflow usa
   [`sonar-project.properties`](./sonar-project.properties), incluyendo
   cobertura JaCoCo y LCOV.
2. En **Settings → Secrets and variables → Actions** del repositorio, agrega:

   **Secrets**

   | Nombre | Valor |
   |---|---|
   | `SONAR_TOKEN` | Token de SonarCloud |
   | `AZURE_WEBAPP_PUBLISH_PROFILE_BACKEND` | Publish profile descargado del App Service Java |
   | `AZURE_WEBAPP_PUBLISH_PROFILE_FRONTEND` | Publish profile descargado del App Service Node |

   **Variables**

   | Nombre | Valor |
   |---|---|
   | `SONAR_ORGANIZATION` | Clave de organización de SonarCloud |
   | `SONAR_PROJECT_KEY` | Clave del proyecto de SonarCloud |
   | `AZURE_WEBAPP_NAME_BACKEND` | Nombre del App Service Java |
   | `AZURE_WEBAPP_NAME_FRONTEND` | Nombre del App Service Node |
   | `BACKEND_API_URL` | URL HTTPS de la API, por ejemplo `https://mi-api.azurewebsites.net/api/v1` |

3. Configura el App Service **Java** para usar Java 25 y agrega estas variables
   de aplicación: `SPRING_PROFILES_ACTIVE=prod`, `DB_URL`, `DB_USERNAME`,
   `DB_PASSWORD`, `ENTRA_TENANT_ID`, `ENTRA_API_AUDIENCE`, `ENTRA_API_SCOPE`
   y `CORS_ALLOWED_ORIGINS` (el origen HTTPS del App Service frontend). Configura
   el comando de inicio como
   `java -jar /home/site/wwwroot/carga-academica-1.0.0.jar`. La base de datos
   PostgreSQL debe existir y tener el esquema preparado antes de iniciar la API.
4. Configura el App Service **Node** con un runtime Node compatible y el comando
   de inicio `pm2 serve /home/site/wwwroot --no-daemon --spa` para servir los
   archivos Angular y resolver rutas de la SPA. El frontend se construye con
   `BACKEND_API_URL`, así que su valor debe ser la URL pública de la API.
5. Registra el origen HTTPS del frontend como redirect URI de tipo SPA en
   Microsoft Entra ID. Verifica también que `CORS_ALLOWED_ORIGINS` en el backend
   contenga ese mismo origen.
6. En **Settings → Branches**, protege `master` y marca como requerido el check
   **Build, tests, and SonarCloud quality gate**. Así SonarCloud pasa antes del
   merge; después del merge el workflow repite las verificaciones y despliega
   ambas aplicaciones solo si el quality gate está aprobado.

Los publish profiles y las credenciales de base de datos son secretos: no los
guardes en el repositorio. Si Azure no ofrece Java 25 para el App Service
existente, será necesario desplegar el backend como contenedor con Java 25.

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
