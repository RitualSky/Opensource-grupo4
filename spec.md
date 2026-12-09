# Especificacion de lo que se tiene que hacer

## Stack

- Frontend: angular 22
- Backend: Spring Boot 3.x, Java 17

## Historias de usuario

Las siguientes historias describen las pantallas de referencia que se deben
implementar en el frontend Angular, junto con las API correspondientes en el
backend Spring Boot.

### H01. Gestión de disponibilidad docente

![Imagen de referencia de H01: gestión de disponibilidad docente](./docs/hus/H01-Gestion-disponibilidad.png)

### H02. Nueva asignación de carga

![Imagen de referencia de H02: nueva asignación de carga](./docs/hus/H02-Nueva-asignacion-carga.png)

### H03. Consulta y filtrado de cargas académicas

![Imagen de referencia de H03: consulta y filtrado de cargas académicas](./docs/hus/H03-Consulta-filtrado-cargas-academicas.png)

### H04. Edición y anulación de carga académica

![Imagen de referencia de H04: edición y anulación de carga académica](./docs/hus/H04-Edicion-y-anulacion-carga-academica.png)

### H05. Contingencias y reemplazos docentes

![Imagen de referencia de H05: contingencias y reemplazos docentes](./docs/hus/H05-Contingencias-reemplazos-docentes.png)

### H06. Gestión y aprobación de sílabos

![Imagen de referencia de H06: gestión y aprobación de sílabos](./docs/hus/H06-Gestion-y-aprobacion-silabos.png)

## Base de datos

Revisa el diagrama entidad-relación de [`docs/bd`](./docs/bd/). Verifica que
respalde las interfaces y ajusta el modelo si es necesario.

## Arquitectura

Consulta la definición y el diagrama de [`docs/arch`](./docs/arch/) para
entender el flujo y la relación entre el frontend y el backend del repositorio.

## Escenarios y métricas de prueba

ID	Escenario de prueba	Resultado esperado
CP-01	Registrar una carga con docente disponible, perfil compatible y horario sin conflictos.	La carga se registra correctamente.
CP-02	Registrar una carga que se cruce con otra asignación del docente.	El sistema rechaza la operación e informa el conflicto.
CP-03	Asignar clases en sedes diferentes con menos de 60 minutos de traslado.	El sistema rechaza la asignación.
CP-04	Asignar un curso a un docente que no cuenta con la especialidad requerida.	El sistema rechaza la operación.
CP-05	Superar el límite de horas semanales permitido.	El sistema impide guardar la carga.
CP-06	Consultar cargas por ciclo, sede o docente.	El sistema muestra los registros correspondientes a los filtros seleccionados.
CP-07	Editar una carga académica con datos válidos.	El sistema actualiza la información y vuelve a aplicar las reglas de validación.
CP-08	Enviar una solicitud con información incompleta o inválida.	El sistema devuelve un error controlado.
CP-09	Ejecutar pruebas automatizadas sobre los servicios principales.	Las pruebas verifican los casos válidos y los casos de error definidos.

Para evaluar la calidad de la solución se consideran la cantidad de escenarios ejecutados, la cantidad de escenarios aprobados y fallidos, el porcentaje de pruebas aprobadas y la cobertura de código obtenida. El proyecto establece como meta alcanzar una cobertura superior al 95 %, la cual debe sustentarse mediante el reporte generado por la herramienta de pruebas utilizada.

## Calidad y diseño

- Sigue los patrones existentes y revisa el código antes de agregar nuevas
  funcionalidades.
- Añade pruebas unitarias para frontend y backend, procurando una cobertura
  cercana al 100 % y manteniendo la calidad del código.
- Mejora la presentación del frontend para que no tenga una apariencia
  similar a Bootstrap.
- Usa el mecanismo de persistencia que ya utiliza el proyecto.

## Resultado esperado

Las funcionalidades deben operar de acuerdo con las interfaces de referencia
incluidas en `docs`.

Documenta lo implementado y explica cómo ejecutar y probar el frontend y el
backend, incluidos los requisitos o instalaciones adicionales.