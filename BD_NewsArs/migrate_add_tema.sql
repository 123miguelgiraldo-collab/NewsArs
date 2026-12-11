-- Migración segura para bases NewsArs creadas antes de la preferencia de tema.
-- Puede ejecutarse varias veces.

SET @newsars_tema_exists = (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'configuracion_usuario'
      AND COLUMN_NAME = 'tema'
);

SET @newsars_tema_sql = IF(
    @newsars_tema_exists = 0,
    "ALTER TABLE configuracion_usuario ADD COLUMN tema ENUM('sistema', 'claro', 'oscuro') NOT NULL DEFAULT 'sistema' AFTER mostrar_estado_linea",
    'SELECT 1'
);

PREPARE newsars_tema_stmt FROM @newsars_tema_sql;
EXECUTE newsars_tema_stmt;
DEALLOCATE PREPARE newsars_tema_stmt;
