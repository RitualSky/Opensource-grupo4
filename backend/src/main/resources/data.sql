INSERT INTO sedes(nombre,distrito)
SELECT 'Sede Miraflores','Miraflores' WHERE NOT EXISTS (SELECT 1 FROM sedes)
UNION ALL SELECT 'Sede San Isidro','San Isidro' WHERE NOT EXISTS (SELECT 1 FROM sedes)
UNION ALL SELECT 'Sede Los Olivos','Los Olivos' WHERE NOT EXISTS (SELECT 1 FROM sedes)
UNION ALL SELECT 'Campus Monterrico','Santiago de Surco' WHERE NOT EXISTS (SELECT 1 FROM sedes);

INSERT INTO docentes(nombres,apellidos,especialidad,modalidad_tiempo_parcial,max_horas_semanales)
SELECT 'Ana','Torres','Programación',TRUE,20 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Luis','Mendoza','Gestión',TRUE,20 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Carla','Rojas','Diseño',TRUE,20 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Pedro','Salazar','Matemática',TRUE,16 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Elena','Vega','Programación',TRUE,20 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Marco','Díaz','Gestión',TRUE,20 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Lucía','Paredes','Diseño',TRUE,20 WHERE NOT EXISTS (SELECT 1 FROM docentes)
UNION ALL SELECT 'Rafael','Cruz','Matemática',TRUE,16 WHERE NOT EXISTS (SELECT 1 FROM docentes);

INSERT INTO cursos(codigo,nombre,especialidad_requerida,horas_semanales)
SELECT 'INF201','Programación Orientada a Objetos','Programación',4 WHERE NOT EXISTS (SELECT 1 FROM cursos)
UNION ALL SELECT 'ADM310','Gestión de Proyectos','Gestión',3 WHERE NOT EXISTS (SELECT 1 FROM cursos)
UNION ALL SELECT 'DIS101','Diseño de Interfaces','Diseño',4 WHERE NOT EXISTS (SELECT 1 FROM cursos)
UNION ALL SELECT 'MAT205','Matemática Aplicada','Matemática',4 WHERE NOT EXISTS (SELECT 1 FROM cursos);

INSERT INTO disponibilidades_docente(docente_id,dia_semana,hora_inicio,hora_fin,sede_id)
SELECT 1,'MONDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),1 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 1,'MONDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),2 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 1,'WEDNESDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),1 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 2,'TUESDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),3 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 2,'THURSDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),2 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 3,'FRIDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),4 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 3,'MONDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),1 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente)
UNION ALL SELECT 4,'SATURDAY',CAST('08:00' AS TIME),CAST('22:00' AS TIME),3 WHERE NOT EXISTS (SELECT 1 FROM disponibilidades_docente);

INSERT INTO cargas_academicas(ciclo_academico,docente_id,curso_id,seccion,sede_id,dia_semana,hora_inicio,hora_fin,estado)
SELECT '2026-2',1,1,'A',1,'MONDAY',CAST('14:00' AS TIME),CAST('16:00' AS TIME),'ACTIVA' WHERE NOT EXISTS (SELECT 1 FROM cargas_academicas)
UNION ALL SELECT '2026-2',2,2,'B',3,'TUESDAY',CAST('08:00' AS TIME),CAST('11:00' AS TIME),'ACTIVA' WHERE NOT EXISTS (SELECT 1 FROM cargas_academicas)
UNION ALL SELECT '2026-2',4,4,'C',3,'SATURDAY',CAST('08:00' AS TIME),CAST('11:00' AS TIME),'ACTIVA' WHERE NOT EXISTS (SELECT 1 FROM cargas_academicas);

INSERT INTO silabos(ciclo_academico,curso_id,docente_id,version,url_documento,estado_aprobacion,observaciones,fecha_actualizacion)
SELECT '2026-2',1,1,'v1.0','https://example.com/silabo-inf201.pdf','PENDIENTE','Pendiente de revisión',CURRENT_TIMESTAMP WHERE NOT EXISTS (SELECT 1 FROM silabos)
UNION ALL SELECT '2026-2',2,2,'v1.0','https://example.com/silabo-adm310.pdf','OBSERVADO','Ampliar bibliografía',CURRENT_TIMESTAMP WHERE NOT EXISTS (SELECT 1 FROM silabos)
UNION ALL SELECT '2026-2',4,4,'v2.0','https://example.com/silabo-mat205.pdf','APROBADO','Aprobado',CURRENT_TIMESTAMP WHERE NOT EXISTS (SELECT 1 FROM silabos);
