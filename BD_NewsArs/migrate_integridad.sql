USE newsars_db;

-- Reparaciones idempotentes de integridad e índices.
SET @tema_exists = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = 'newsars_db'
    AND TABLE_NAME = 'configuracion_usuario'
    AND COLUMN_NAME = 'tema'
);
SET @tema_sql = IF(@tema_exists = 0,
  "ALTER TABLE configuracion_usuario ADD COLUMN tema ENUM('sistema','claro','oscuro') NOT NULL DEFAULT 'sistema'",
  'SELECT 1');
PREPARE tema_stmt FROM @tema_sql;
EXECUTE tema_stmt;
DEALLOCATE PREPARE tema_stmt;

-- Evitar que los índices base se dupliquen al reimportar el esquema.
DROP PROCEDURE IF EXISTS newsars_add_index;
DELIMITER //
CREATE PROCEDURE newsars_add_index(
  IN p_table VARCHAR(64),
  IN p_index VARCHAR(64),
  IN p_definition VARCHAR(255)
)
BEGIN
  SET @index_exists = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
      AND INDEX_NAME = p_index
  );
  IF @index_exists = 0 THEN
    SET @sql = CONCAT('ALTER TABLE `', p_table, '` ADD INDEX `', p_index, '` ', p_definition);
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END //
DELIMITER ;

CALL newsars_add_index('publicaciones', 'idx_publicaciones_fecha', '(creado_en DESC)');
CALL newsars_add_index('publicaciones', 'idx_publicaciones_categoria', '(categoria)');
CALL newsars_add_index('publicaciones', 'idx_publicaciones_usuario_fecha_categoria', '(id_usuario, creado_en, categoria)');
CALL newsars_add_index('reacciones', 'idx_reacciones_publicacion_fecha', '(id_publicacion, creado_en)');
CALL newsars_add_index('comentarios', 'idx_comentarios_publicacion_fecha', '(id_publicacion, creado_en)');
CALL newsars_add_index('guardados', 'idx_guardados_publicacion_fecha', '(id_publicacion, creado_en)');
CALL newsars_add_index('seguidores', 'idx_seguidores_seguido_fecha', '(id_seguido, creado_en)');
CALL newsars_add_index('mensajes', 'idx_mensajes_chat', '(id_emisor, id_receptor, creado_en)');
CALL newsars_add_index('notificaciones', 'idx_notificaciones_usuario', '(id_usuario_destino, leida, creado_en DESC)');

DROP PROCEDURE IF EXISTS newsars_add_index;
