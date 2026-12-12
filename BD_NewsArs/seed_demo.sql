USE newsars_db;
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT IGNORE INTO usuarios
(nombre_completo, username, correo, password_hash, rol_creativo, biografia, estado_texto, ubicacion, sitio_web, avatar_url, banner_url, color_acento, perfil_privado)
VALUES
('Inés Rivera', 'ines.rivera', 'ines.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Ilustradora 2D', 'Ilustración editorial y mundos oníricos.', 'En línea', 'Bogotá, Colombia', 'https://example.com/ines', 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'morado', 0),
('Mara Vela', 'mara.vela', 'mara.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Arquitecta creativa', 'Diseño de ciudades posibles y espacios colectivos.', 'Creando', 'Medellín, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'azul', 0),
('Nicolás Vega', 'nico.vega', 'nico.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Artista 3D', 'Modelado espacial, motion y diseño procedimental.', 'Explorando mundos', 'Cali, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'naranja', 0),
('Alma Solís', 'alma.solis', 'alma.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Directora de arte', 'Dirección visual para historias independientes.', 'En línea', 'Cartagena, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'morado', 0),
('Leo Tan', 'leo.tan', 'leo.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Diseñador de cómics', 'Secuencias visuales, color y narrativa gráfica.', 'Creando', 'Barranquilla, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'azul', 0),
('Valeria Ruiz', 'valeria.ruiz', 'valeria.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Fotógrafa documental', 'Paisajes humanos y memorias urbanas.', 'En línea', 'Bucaramanga, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'naranja', 0),
('Tomás Luna', 'tomas.luna', 'tomas.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Desarrollador creativo', 'Experiencias interactivas y arte generativo.', 'Explorando mundos', 'Manizales, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'morado', 0),
('Sofía Quintero', 'sofia.quintero', 'sofia.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Periodista cultural', 'Noticias independientes sobre arte y comunidad.', 'En línea', 'Pereira, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'azul', 0),
('Camilo Ríos', 'camilo.rios', 'camilo.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Ilustrador de conceptos', 'Personajes, criaturas y mundos fantásticos.', 'Creando', 'Tunja, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'naranja', 0),
('Lucía Moreno', 'lucia.moreno', 'lucia.demo@newsars.test', '$2y$10$ssv9tQqXvbhnIPmjvmyrpOxE7SL1V4BUsJ4yyiTLDsM0gbUhnAbFG', 'Artista de collage', 'Collage digital y archivo visual colectivo.', 'En línea', 'Ibagué, Colombia', NULL, 'assets/img/default-avatar.svg', 'assets/img/default-banner.svg', 'morado', 1);

UPDATE usuarios SET
  nombre_completo = CASE username
    WHEN 'ines.rivera' THEN 'Inés Rivera'
    WHEN 'nico.vega' THEN 'Nicolás Vega'
    WHEN 'alma.solis' THEN 'Alma Solís'
    WHEN 'leo.tan' THEN 'Leo Tan'
    WHEN 'valeria.ruiz' THEN 'Valeria Ruiz'
    WHEN 'tomas.luna' THEN 'Tomás Luna'
    WHEN 'sofia.quintero' THEN 'Sofía Quintero'
    WHEN 'camilo.rios' THEN 'Camilo Ríos'
    WHEN 'lucia.moreno' THEN 'Lucía Moreno'
    ELSE nombre_completo
  END,
  rol_creativo = CASE username
    WHEN 'leo.tan' THEN 'Diseñador de cómics'
    WHEN 'valeria.ruiz' THEN 'Fotógrafa documental'
    ELSE rol_creativo
  END,
  biografia = CASE username
    WHEN 'ines.rivera' THEN 'Ilustración editorial y mundos oníricos.'
    WHEN 'mara.vela' THEN 'Diseño de ciudades posibles y espacios colectivos.'
    WHEN 'nico.vega' THEN 'Modelado espacial, motion y diseño procedimental.'
    WHEN 'alma.solis' THEN 'Dirección visual para historias independientes.'
    WHEN 'leo.tan' THEN 'Secuencias visuales, color y narrativa gráfica.'
    WHEN 'valeria.ruiz' THEN 'Paisajes humanos y memorias urbanas.'
    WHEN 'sofia.quintero' THEN 'Noticias independientes sobre arte y comunidad.'
    WHEN 'camilo.rios' THEN 'Personajes, criaturas y mundos fantásticos.'
    ELSE biografia
  END,
  ubicacion = CASE username
    WHEN 'ines.rivera' THEN 'Bogotá, Colombia'
    WHEN 'mara.vela' THEN 'Medellín, Colombia'
    WHEN 'lucia.moreno' THEN 'Ibagué, Colombia'
    ELSE ubicacion
  END,
  estado_texto = CASE username
    WHEN 'ines.rivera' THEN 'En línea'
    WHEN 'mara.vela' THEN 'Creando'
    WHEN 'nico.vega' THEN 'Explorando mundos'
    WHEN 'alma.solis' THEN 'En línea'
    WHEN 'leo.tan' THEN 'Creando'
    WHEN 'valeria.ruiz' THEN 'En línea'
    WHEN 'tomas.luna' THEN 'Explorando mundos'
    WHEN 'sofia.quintero' THEN 'En línea'
    WHEN 'camilo.rios' THEN 'Creando'
    WHEN 'lucia.moreno' THEN 'En línea'
    ELSE estado_texto
  END
WHERE username IN (
  'ines.rivera','mara.vela','nico.vega','alma.solis','leo.tan',
  'valeria.ruiz','tomas.luna','sofia.quintero','camilo.rios','lucia.moreno'
);

UPDATE publicaciones p
JOIN usuarios u ON u.id_usuario = p.id_usuario
SET
  p.titulo = CASE u.username
    WHEN 'ines.rivera' THEN 'Dónde nacen las auroras quietas'
    WHEN 'nico.vega' THEN 'Bitácora de una estación orbital'
    WHEN 'leo.tan' THEN 'De la viñeta al mundo'
    WHEN 'lucia.moreno' THEN 'Archivo de días comunes'
    ELSE p.titulo
  END,
  p.contenido = CASE u.username
    WHEN 'ines.rivera' THEN 'Estudio de luz para el mapa de Lúmina. Esta versión busca transmitir calma después de la tormenta.'
    WHEN 'mara.vela' THEN 'Abrimos una invitación para imaginar barrios más humanos, accesibles y llenos de vida cotidiana.'
    WHEN 'nico.vega' THEN 'Día 08: las rutas están trazadas y cada módulo encontró una órbita estable.'
    WHEN 'sofia.quintero' THEN 'Una reunión de creadores locales mostró cómo las plataformas comunitarias pueden ampliar el alcance cultural.'
    WHEN 'leo.tan' THEN 'Comparto el proceso de construir una escena como si fuera una pequeña puesta en escena cómica.'
    WHEN 'valeria.ruiz' THEN 'Diez fotografías sobre cómo cambia una calle antes del amanecer.'
    WHEN 'alma.solis' THEN 'Cómo el color puede acompañar una escena sin distraer de su emoción.'
    WHEN 'camilo.rios' THEN 'Primeros bocetos para una serie de personajes inspirados en ecosistemas locales.'
    ELSE p.contenido
  END
WHERE
  (u.username = 'ines.rivera' AND p.titulo LIKE 'Donde nacen las auroras%')
  OR (u.username = 'mara.vela' AND p.titulo LIKE 'Convocatoria: ciudades posibles%')
  OR (u.username = 'nico.vega' AND p.titulo LIKE 'Bit%')
  OR (u.username = 'sofia.quintero' AND p.titulo LIKE 'El arte independiente abre%')
  OR (u.username = 'leo.tan' AND p.titulo LIKE 'De la vi%')
  OR (u.username = 'valeria.ruiz' AND p.titulo LIKE 'Memorias de la madrugada%')
  OR (u.username = 'alma.solis' AND p.titulo LIKE 'Paleta de luz para historias%')
  OR (u.username = 'camilo.rios' AND p.titulo LIKE 'Criaturas del bosque digital%')
  OR (u.username = 'lucia.moreno' AND p.titulo LIKE 'Archivo de d%');

UPDATE comentarios c
JOIN usuarios autor ON autor.id_usuario = c.id_usuario
JOIN publicaciones p ON p.id_publicacion = c.id_publicacion
JOIN usuarios creador ON creador.id_usuario = p.id_usuario
SET c.contenido = 'Me gustaría ver cómo resolviste las rutas internas.'
WHERE autor.username = 'mara.vela'
  AND creador.username = 'nico.vega'
  AND c.contenido LIKE 'Me gustar%';

UPDATE comentarios c
JOIN usuarios autor ON autor.id_usuario = c.id_usuario
JOIN publicaciones p ON p.id_publicacion = c.id_publicacion
JOIN usuarios creador ON creador.id_usuario = p.id_usuario
SET c.contenido = 'Ese archivo visual puede convertirse en una gran colección.'
WHERE autor.username = 'lucia.moreno'
  AND creador.username = 'lucia.moreno'
  AND c.contenido LIKE 'Ese archivo visual puede convertirse%';

UPDATE mensajes m
JOIN usuarios emisor ON emisor.id_usuario = m.id_emisor
JOIN usuarios receptor ON receptor.id_usuario = m.id_receptor
SET m.contenido = 'Hola, me encantó tu trabajo. ¿Podemos conversar sobre una posible colaboración?'
WHERE emisor.username = 'ines.rivera'
  AND receptor.username = 'mara.vela'
  AND m.contenido LIKE 'Hola, me encant%';

INSERT IGNORE INTO configuracion_usuario
(id_usuario, notificar_reacciones, notificar_comentarios, notificar_seguidores, reducir_animaciones, mostrar_estado_linea, tema)
SELECT id_usuario,
       CASE WHEN username IN ('lucia.moreno','camilo.rios') THEN 0 ELSE 1 END,
       1,
       CASE WHEN username IN ('tomas.luna','valeria.ruiz') THEN 0 ELSE 1 END,
       CASE WHEN username = 'alma.solis' THEN 1 ELSE 0 END,
       CASE WHEN username = 'lucia.moreno' THEN 0 ELSE 1 END,
       CASE MOD(id_usuario, 3)
         WHEN 0 THEN 'claro'
         WHEN 1 THEN 'oscuro'
         ELSE 'sistema'
       END
FROM usuarios
WHERE username IN (
  'ines.rivera','mara.vela','nico.vega','alma.solis','leo.tan',
  'valeria.ruiz','tomas.luna','sofia.quintero','camilo.rios','lucia.moreno'
);

INSERT INTO publicaciones (id_usuario, titulo, contenido, categoria, es_fijada)
SELECT u.id_usuario, p.titulo, p.contenido, p.categoria, p.es_fijada
FROM (
  SELECT 'ines.rivera' username, 'Donde nacen las auroras quietas' titulo, 'Estudio de luz para el mapa de Lúmina. Esta versión busca transmitir calma después de la tormenta.' contenido, 'arte' categoria, 1 es_fijada
  UNION ALL SELECT 'mara.vela','Convocatoria: ciudades posibles','Abrimos una invitación para imaginar barrios más humanos, accesibles y llenos de vida cotidiana.','proyecto',0
  UNION ALL SELECT 'nico.vega','Bitácora de una estación orbital','Día 08: las rutas están trazadas y cada módulo encontró una órbita estable.','devlog',0
  UNION ALL SELECT 'sofia.quintero','El arte independiente abre nuevos espacios','Una reunión de creadores locales mostró cómo las plataformas comunitarias pueden ampliar el alcance cultural.','noticia',0
  UNION ALL SELECT 'leo.tan','De la viñeta al mundo','Comparto el proceso de construir una escena como si fuera una pequeña puesta en escena cómica.','arte',0
  UNION ALL SELECT 'valeria.ruiz','Memorias de la madrugada','Diez fotografías sobre cómo cambia una calle antes del amanecer.','arte',0
  UNION ALL SELECT 'tomas.luna','Pruebas de arte generativo','Las primeras pruebas con patrones adaptativos ya responden al movimiento del cursor.','devlog',0
  UNION ALL SELECT 'alma.solis','Paleta de luz para historias sencillas','Cómo el color puede acompañar una escena sin distraer de su emoción.','arte',0
  UNION ALL SELECT 'camilo.rios','Criaturas del bosque digital','Primeros bocetos para una serie de personajes inspirados en ecosistemas locales.','proyecto',0
  UNION ALL SELECT 'lucia.moreno','Archivo de días comunes','Un collage sobre objetos cotidianos y recuerdos fragmentados.','arte',0
) p
JOIN usuarios u ON u.username = p.username
WHERE NOT EXISTS (
  SELECT 1 FROM publicaciones existente
  WHERE existente.id_usuario = u.id_usuario AND existente.titulo = p.titulo
);

INSERT IGNORE INTO etiquetas (nombre) VALUES
('ArteDigital'),('Worldbuilding'),('Comunidad'),('Noticias'),('3D'),('Cómic'),('Fotografía'),('DevLog'),('Procesos'),('Ilustración');

INSERT IGNORE INTO publicacion_etiquetas (id_publicacion, id_etiqueta)
SELECT relacion.id_publicacion, correcta.id_etiqueta
FROM publicacion_etiquetas relacion
JOIN etiquetas danada ON danada.id_etiqueta = relacion.id_etiqueta
JOIN etiquetas correcta
  ON correcta.nombre = CASE HEX(danada.nombre)
    WHEN '496C75737472616369E2949CE294826E' THEN 'Ilustración'
    WHEN '43E2949CE294826D6963' THEN 'Cómic'
    WHEN '466F746F67726166E2949CC2A161' THEN 'Fotografía'
  END
WHERE HEX(danada.nombre) IN (
  '496C75737472616369E2949CE294826E',
  '43E2949CE294826D6963',
  '466F746F67726166E2949CC2A161'
);

DELETE relacion
FROM publicacion_etiquetas relacion
JOIN etiquetas danada ON danada.id_etiqueta = relacion.id_etiqueta
WHERE HEX(danada.nombre) IN (
  '496C75737472616369E2949CE294826E',
  '43E2949CE294826D6963',
  '466F746F67726166E2949CC2A161'
);

DELETE FROM etiquetas
WHERE HEX(nombre) IN (
  '496C75737472616369E2949CE294826E',
  '43E2949CE294826D6963',
  '466F746F67726166E2949CC2A161'
);

INSERT IGNORE INTO publicacion_etiquetas (id_publicacion, id_etiqueta)
SELECT p.id_publicacion, e.id_etiqueta
FROM publicaciones p
JOIN usuarios u ON u.id_usuario = p.id_usuario
JOIN etiquetas e ON
  (p.categoria = 'arte' AND e.nombre IN ('ArteDigital','Procesos','Ilustración'))
  OR (p.categoria = 'devlog' AND e.nombre IN ('DevLog','3D','Procesos'))
  OR (p.categoria = 'proyecto' AND e.nombre IN ('Worldbuilding','Comunidad'))
  OR (p.categoria = 'noticia' AND e.nombre IN ('Noticias','Comunidad'))
WHERE u.username IN (
  'ines.rivera','mara.vela','nico.vega','sofia.quintero','leo.tan',
  'valeria.ruiz','tomas.luna','alma.solis','camilo.rios','lucia.moreno'
);

INSERT IGNORE INTO seguidores (id_seguidor, id_seguido)
SELECT a.id_usuario, b.id_usuario
FROM usuarios a
JOIN usuarios b ON a.id_usuario <> b.id_usuario
WHERE a.username IN ('ines.rivera','mara.vela','nico.vega','leo.tan','alma.solis','sofia.quintero')
  AND b.username IN ('ines.rivera','mara.vela','nico.vega','leo.tan','alma.solis','valeria.ruiz','lucia.moreno');

INSERT IGNORE INTO reacciones (id_usuario, id_publicacion, tipo)
SELECT u.id_usuario, p.id_publicacion,
       CASE MOD(u.id_usuario + p.id_publicacion, 3)
         WHEN 0 THEN 'like'
         WHEN 1 THEN 'inspiracion'
         ELSE 'aplauso'
       END
FROM usuarios u
JOIN publicaciones p ON p.id_usuario <> u.id_usuario
WHERE u.username IN (
  'ines.rivera','mara.vela','nico.vega','leo.tan','alma.solis','valeria.ruiz','lucia.moreno'
)
AND p.id_publicacion <= (SELECT MIN(id_publicacion) + 9 FROM publicaciones);

INSERT INTO comentarios (id_publicacion, id_usuario, contenido)
SELECT p.id_publicacion, u.id_usuario, c.contenido
FROM publicaciones p
JOIN (
  SELECT 'ines.rivera' autor, 'Donde nacen las auroras quietas' titulo, 'La paleta transmite mucha calma.' contenido
  UNION ALL SELECT 'mara.vela','Bitácora de una estación orbital','Me gustaría ver cómo resolviste las rutas internas.'
  UNION ALL SELECT 'leo.tan','Convocatoria: ciudades posibles','Voy a preparar un boceto para participar.'
  UNION ALL SELECT 'alma.solis','Paleta de luz para historias sencillas','El contraste funciona bien sin saturar la escena.'
  UNION ALL SELECT 'lucia.moreno','Archivo de días comunes','Ese archivo visual puede convertirse en una gran colección.'
) c ON c.titulo = p.titulo
JOIN usuarios u ON u.username = c.autor
WHERE NOT EXISTS (
  SELECT 1 FROM comentarios existente
  WHERE existente.id_publicacion = p.id_publicacion
    AND existente.id_usuario = u.id_usuario
    AND existente.contenido = c.contenido
);

INSERT IGNORE INTO guardados (id_usuario, id_publicacion, coleccion)
SELECT u.id_usuario, p.id_publicacion, 'Inspiración'
FROM usuarios u
JOIN publicaciones p ON p.id_usuario <> u.id_usuario
WHERE u.username = 'ines.rivera'
  AND p.titulo IN ('Convocatoria: ciudades posibles','Bitácora de una estación orbital','Paleta de luz para historias sencillas');

INSERT INTO mensajes (id_emisor, id_receptor, contenido)
SELECT e.id_usuario, r.id_usuario, 'Hola, me encantó tu trabajo. ¿Podemos conversar sobre una posible colaboración?'
FROM usuarios e
JOIN usuarios r ON r.username = 'mara.vela'
WHERE e.username = 'ines.rivera'
AND NOT EXISTS (
  SELECT 1 FROM mensajes m
  WHERE m.id_emisor = e.id_usuario
    AND m.id_receptor = r.id_usuario
);

INSERT INTO notificaciones (id_usuario_destino, id_usuario_origen, tipo, mensaje)
SELECT u.id_usuario, origen.id_usuario, 'sistema',
       'Bienvenida a NewsArs. Explora publicaciones y comparte tus ideas.'
FROM usuarios u
JOIN usuarios origen ON origen.username = 'ines.rivera'
WHERE u.username IN ('mara.vela','nico.vega','leo.tan','lucia.moreno')
AND NOT EXISTS (
  SELECT 1 FROM notificaciones n
  WHERE n.id_usuario_destino = u.id_usuario
    AND n.tipo = 'sistema'
    AND n.mensaje LIKE 'Bienvenida a NewsArs%'
);
