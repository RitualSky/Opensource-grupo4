# Evidencia de validacion local

Fecha de ejecucion: 9 de diciembre de 2026. Estos resultados describen esta
integracion local y no se atribuyen como porcentajes individuales.

## Pruebas y calidad

| Componente | Comando | Resultado observado |
|---|---|---|
| Backend | `mvn -f backend\pom.xml test jacoco:report` | BUILD SUCCESS; 68 pruebas, 0 fallos, 0 errores, 0 omitidas. |
| Backend | `mvn -f backend\pom.xml jacoco:check@check` | BUILD SUCCESS; todos los gates configurados se cumplieron. |
| Backend | JaCoCo | 96.74 % lineas, 95.11 % ramas y 92.58 % metodos. El gate del POM exige 95 % de lineas. |
| Frontend | `npm run lint` | Todos los archivos pasan ESLint. |
| Frontend | `npm run build` | Compilacion de produccion completada. |
| Frontend | `npm run test:coverage` | 52 pruebas aprobadas; 100 % lineas, sentencias y funciones; 95.80 % ramas. |

El intento final de `mvn clean verify` no pudo limpiar `backend\target` porque
el JAR estaba abierto por el backend que se mantiene ejecutandose para la
demostracion. Las pruebas y el gate de JaCoCo se ejecutaron por separado y
pasaron. Karma emitio avisos 404 para `/assets/logo.jpg` durante algunas
pruebas; las 52 pruebas terminaron correctamente.

## Comprobacion HTTP en vivo

Backend: `http://127.0.0.1:8080`. Frontend: `http://127.0.0.1:4200`.

| Solicitud de solo lectura | HTTP | Resultado |
|---|---:|---|
| `GET /` del frontend | 200 | La aplicacion web responde. |
| `GET /api/v1/catalogos` | 200 | 5 docentes, 4 cursos, 4 sedes y ciclos. |
| `GET /api/v1/cargas-academicas` | 200 | 3 cargas. |
| `GET /api/v1/cargas-academicas/agrupadas?ciclo=2026-2` | 200 | 3 grupos de carga. |
| `GET /api/v1/disponibilidades?ciclo=2026-2` | 200 | 9 bloques de disponibilidad. |
| `GET /api/v1/reemplazos` | 200 | 1 reemplazo. |
| `GET /api/v1/silabos?ciclo=2026-2` | 200 | 3 silabos. |
| `GET /api/v1/reportes/carga-academica?ciclo=2026-2` | 200 | Resumen con ciclo, sede, cargas, horas, agrupacion por sede y docente. |
| `GET /api/v1/auditoria` | 200 | 7 eventos. |
| `GET /v3/api-docs` | 200 | OpenAPI disponible. |

## Escenarios CP

Los escenarios CP-01 a CP-08 estan cubiertos por pruebas automatizadas de las
reglas, filtros, edicion, anulacion y contratos HTTP. CP-09 esta verificado
por las suites backend y frontend indicadas arriba. Los nombres de las pruebas
y los resultados detallados estan en los reportes Surefire, JaCoCo y Karma
generados localmente.

## Pendiente de evidencia

- Capturas reales de los flujos de interfaz; no se sustituyeron por imagenes
  inventadas ni por mockups.
- Resultado SonarQube/SonarCloud: no ejecutado; requiere instancia y acceso del
  equipo.
- Perfil `prod` con PostgreSQL real: configurado, pero no probado contra una
  instancia.
- Participacion individual y porcentajes: pendiente de validar con los
  integrantes y las evidencias del aula virtual.
- Confirmar docente, ciclo y grafia del nombre del integrante: el informe del
  equipo y el enunciado no coinciden en esos campos.
