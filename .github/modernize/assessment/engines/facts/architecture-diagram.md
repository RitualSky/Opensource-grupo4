# Architecture Diagram

The application separates its Angular user interface from the Spring Boot API.
This view reflects the code and configuration currently present in the repository.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer"]
        Browser["Web Browser"]
    end
    subgraph UiLayer["Presentation - Angular 22"]
        AngularApp["Angular Single Page Application"]
        HttpClient["HttpClient and RxJS"]
    end
    subgraph ApiLayer["Application - Spring Boot 3.5"]
        RestApi["REST Controllers and DTOs"]
        Validation["Bean Validation and CORS"]
        DomainServices["Domain Services"]
        ErrorAdvice["Global Exception Handler"]
    end
    subgraph DataLayer["Persistence"]
        Jpa["Spring Data JPA"]
        H2Db[("H2 in-memory database")]
        PostgresDb[("PostgreSQL database")]
    end

    Browser -->|"uses"| AngularApp
    AngularApp -->|"sends requests"| HttpClient
    HttpClient -->|"HTTP JSON"| RestApi
    RestApi -->|"validates input"| Validation
    Validation -->|"delegates requests"| DomainServices
    DomainServices -->|"uses repositories"| Jpa
    Jpa -->|"dev profile"| H2Db
    Jpa -->|"prod profile"| PostgresDb
    ErrorAdvice -.->|"formats API errors"| RestApi
```

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Presentation | Angular, TypeScript, RxJS | Angular 22, TypeScript 6 | Screens, forms, and HTTP client |
| API | Spring Boot Web and Validation | Spring Boot 3.5, Java 17 | REST endpoints and input validation |
| Business logic | Spring services | Spring Boot 3.5 | Scheduling rules and workflow operations |
| Data access | Spring Data JPA and Hibernate | Boot-managed | Repository-based persistence |
| Development database | H2 | Boot-managed | In-memory local development and tests |
| Production database | PostgreSQL | Driver configured | Persistent production storage |
| API documentation | springdoc OpenAPI | 2.8.17 | OpenAPI document and Swagger UI |
| Testing | JUnit 5, Mockito, MockMvc, Karma | Project-managed | Backend and Angular test suites |

### Data Storage & External Services

The `dev` profile uses H2 with schema and demonstration data loaded from SQL.
The `prod` profile connects to PostgreSQL using environment variables and
validates the pre-created schema. The application has no configured external
service, cache, or message broker integration.

### Key Architectural Decisions

- Controllers exchange DTOs and delegate business rules to Spring services.
- Spring Data repositories isolate JPA persistence from business operations.
- H2 and PostgreSQL are selected by Spring profile; production schema changes
  must be applied before startup.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    subgraph cPresentation["Presentation"]
        cApp["AppComponent"]
        cLoadFeature["CargaAcademicaComponent"]
        cForm["CargaFormComponent"]
        cList["CargaListComponent"]
        cApiClient["CargaAcademicaService"]
    end
    subgraph cApiLayer["REST API"]
        cControllers["REST Controllers"]
    end
    subgraph cBusinessLayer["Business Logic"]
        cServices["Catalog, load, report, replacement, syllabus, audit, schedule services"]
    end
    subgraph cDataLayer["Data Access"]
        cRepositories["Spring Data JPA repositories"]
        cEntities["JPA entities"]
        cDatabase[("H2 or PostgreSQL")]
    end
    subgraph cCrossCutting["Cross-Cutting Concerns"]
        cErrorAdvice["GlobalExceptionHandler"]
        cCors["CorsConfig"]
        cLoading["Loading interceptor"]
        cError["Error interceptor"]
        cNotifications["NotificationService"]
    end

    cApp -->|"uses"| cApiClient
    cLoadFeature -->|"uses"| cApiClient
    cForm -->|"emits assignment"| cLoadFeature
    cList -->|"emits filters and actions"| cLoadFeature
    cApiClient -->|"HTTP JSON"| cControllers
    cControllers -->|"delegates"| cServices
    cServices -->|"queries and persists"| cRepositories
    cRepositories -->|"loads and saves"| cEntities
    cEntities -->|"persisted in"| cDatabase
    cErrorAdvice -.->|"returns uniform errors"| cControllers
    cCors -.->|"allows local frontend"| cControllers
    cLoading -.->|"tracks requests"| cApiClient
    cError -.->|"normalizes failures"| cApiClient
    cNotifications -.->|"shows user feedback"| cApp
```

### Component Inventory

| Component | Layer | Type | Responsibility |
|---|---|---|---|
| `AppComponent` | Presentation | Angular component | Navigation, dashboards, catalogs, availability, replacements, syllabi, reports, and history |
| `CargaAcademicaComponent` | Presentation | Angular component | Coordinates load form, list filters, edits, and cancellations |
| `CargaFormComponent` | Presentation | Angular component | Validates and emits assignment form data |
| `CargaListComponent` | Presentation | Angular component | Displays, filters, and emits load actions |
| `CargaAcademicaService` | Presentation | Angular service | Calls the versioned REST API |
| REST controllers | API | Spring MVC controllers | Expose DTO-based `/api/v1` endpoints |
| Domain services | Business Logic | Spring services | Apply scheduling, catalog, reporting, replacement, syllabus, audit, and schedule rules |
| JPA repositories | Data Access | Spring Data repositories | Read and write domain entities |
| JPA entities | Data Access | Persistence model | Represent teachers, courses, campuses, availability, loads, syllabi, replacements, and audit events |
| `GlobalExceptionHandler` | Cross-Cutting | REST advice | Maps exceptions to consistent JSON error responses |
| `CorsConfig` | Cross-Cutting | Web MVC configuration | Allows the local Angular development origins |
| Loading and error interceptors | Cross-Cutting | Angular HTTP interceptors | Track request activity and normalize HTTP failures |
| `NotificationService` | Cross-Cutting | Angular service | Presents success and actionable error messages |
