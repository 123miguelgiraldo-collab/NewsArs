-- ============================================================================
-- BASE DE DATOS: NewsArs ("Construyendo realidades, dibujando mundos")
-- Motor: MariaDB / MySQL (InnoDB + utf8mb4)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS newsars_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE newsars_db;

-- ----------------------------------------------------------------------------
-- 1. USUARIOS Y PERFIL
-- Soporta: Registro, Inicio de sesión, Cabecera de perfil, Estado y Tema
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    correo VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    rol_creativo VARCHAR(80) DEFAULT 'Creador',
    biografia VARCHAR(300) DEFAULT NULL,
    estado_texto VARCHAR(60) DEFAULT 'En línea',
    ubicacion VARCHAR(100) DEFAULT NULL,
    sitio_web VARCHAR(200) DEFAULT NULL,
    avatar_url VARCHAR(255) DEFAULT 'assets/img/default-avatar.svg',
    banner_url VARCHAR(255) DEFAULT 'assets/img/default-banner.svg',
    color_acento ENUM('morado', 'azul', 'naranja') DEFAULT 'morado',
    perfil_privado TINYINT(1) DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. SEGUIDORES (Relación N:M entre usuarios)
-- Soporta: Seguir / Dejar de seguir y modal de Seguidores / Siguiendo
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS seguidores (
    id_seguidor INT NOT NULL,
    id_seguido INT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_seguidor, id_seguido),
    CONSTRAINT fk_seguidor_usuario FOREIGN KEY (id_seguidor)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_seguido_usuario FOREIGN KEY (id_seguido)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. PUBLICACIONES (Muro, Noticias, Arte / Ilustración, Proyectos / DevLogs)
-- Soporta: Feed principal, Portafolio de perfil y Publicación fijada
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS publicaciones (
    id_publicacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    contenido TEXT NOT NULL,
    categoria ENUM('noticia', 'arte', 'proyecto', 'devlog') NOT NULL DEFAULT 'noticia',
    imagen_url VARCHAR(255) DEFAULT NULL,
    es_fijada TINYINT(1) DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_publicacion_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. ETIQUETAS (Hashtags para Explorar y Filtros)
-- Soporta: #ArteDigital, #3D, #Noticias, #DevLog, etc.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS etiquetas (
    id_etiqueta INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS publicacion_etiquetas (
    id_publicacion INT NOT NULL,
    id_etiqueta INT NOT NULL,
    PRIMARY KEY (id_publicacion, id_etiqueta),
    CONSTRAINT fk_pe_publicacion FOREIGN KEY (id_publicacion)
        REFERENCES publicaciones(id_publicacion) ON DELETE CASCADE,
    CONSTRAINT fk_pe_etiqueta FOREIGN KEY (id_etiqueta)
        REFERENCES etiquetas(id_etiqueta) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. REACCIONES (Me gusta en publicaciones)
-- Soporta: Contadores de reacciones sin duplicar votos del mismo usuario
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reacciones (
    id_usuario INT NOT NULL,
    id_publicacion INT NOT NULL,
    tipo ENUM('like', 'inspiracion', 'aplauso') DEFAULT 'like',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario, id_publicacion),
    CONSTRAINT fk_reaccion_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_reaccion_publicacion FOREIGN KEY (id_publicacion)
        REFERENCES publicaciones(id_publicacion) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. COMENTARIOS
-- Soporta: Comentarios desplegables en tarjetas del muro y perfil
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS comentarios (
    id_comentario INT AUTO_INCREMENT PRIMARY KEY,
    id_publicacion INT NOT NULL,
    id_usuario INT NOT NULL,
    contenido VARCHAR(500) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comentario_publicacion FOREIGN KEY (id_publicacion)
        REFERENCES publicaciones(id_publicacion) ON DELETE CASCADE,
    CONSTRAINT fk_comentario_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. GUARDADOS / COLECCIONES
-- Soporta: Pestaña "Guardados y Colecciones" del perfil
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS guardados (
    id_usuario INT NOT NULL,
    id_publicacion INT NOT NULL,
    coleccion VARCHAR(60) DEFAULT 'General',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario, id_publicacion),
    CONSTRAINT fk_guardado_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_guardado_publicacion FOREIGN KEY (id_publicacion)
        REFERENCES publicaciones(id_publicacion) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. MENSAJERÍA DIRECTA (Conversaciones y Mensajes)
-- Soporta: pages/mensajes.html
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mensajes (
    id_mensaje INT AUTO_INCREMENT PRIMARY KEY,
    id_emisor INT NOT NULL,
    id_receptor INT NOT NULL,
    contenido TEXT NOT NULL,
    leido TINYINT(1) DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mensaje_emisor FOREIGN KEY (id_emisor)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_mensaje_receptor FOREIGN KEY (id_receptor)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. NOTIFICACIONES
-- Soporta: pages/notificaciones.html (reacciones, comentarios, seguidores, sistema)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notificaciones (
    id_notificacion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario_destino INT NOT NULL,
    id_usuario_origen INT DEFAULT NULL,
    tipo ENUM('reaccion', 'comentario', 'seguidor', 'sistema') NOT NULL,
    referencia_id INT DEFAULT NULL,
    mensaje VARCHAR(255) NOT NULL,
    leida TINYINT(1) DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_destino FOREIGN KEY (id_usuario_destino)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_notif_origen FOREIGN KEY (id_usuario_origen)
        REFERENCES usuarios(id_usuario) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. CONFIGURACIÓN DE USUARIO
-- Soporta: pages/configuracion.html
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS configuracion_usuario (
    id_usuario INT PRIMARY KEY,
    notificar_reacciones TINYINT(1) DEFAULT 1,
    notificar_comentarios TINYINT(1) DEFAULT 1,
    notificar_seguidores TINYINT(1) DEFAULT 1,
    reducir_animaciones TINYINT(1) DEFAULT 0,
    mostrar_estado_linea TINYINT(1) DEFAULT 1,
    tema ENUM('sistema', 'claro', 'oscuro') NOT NULL DEFAULT 'sistema',
    CONSTRAINT fk_config_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. PROYECTOS DE ESTUDIO
-- Persiste las páginas, capas, trazos y recursos de NewsArs Studio por usuario.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS proyectos_estudio (
    id_proyecto_estudio INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    nombre VARCHAR(60) NOT NULL,
    contenido_json LONGTEXT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_proyecto_estudio_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_proyecto_estudio_usuario_fecha (id_usuario, actualizado_en)
) ENGINE=InnoDB;

-- Índices adicionales para acelerar consultas de feed, mensajes y notificaciones
CREATE INDEX idx_publicaciones_fecha ON publicaciones(creado_en DESC);
CREATE INDEX idx_publicaciones_categoria ON publicaciones(categoria);
CREATE INDEX idx_publicaciones_usuario_fecha_categoria ON publicaciones(id_usuario, creado_en, categoria);
CREATE INDEX idx_reacciones_publicacion_fecha ON reacciones(id_publicacion, creado_en);
CREATE INDEX idx_comentarios_publicacion_fecha ON comentarios(id_publicacion, creado_en);
CREATE INDEX idx_guardados_publicacion_fecha ON guardados(id_publicacion, creado_en);
CREATE INDEX idx_seguidores_seguido_fecha ON seguidores(id_seguido, creado_en);
CREATE INDEX idx_mensajes_chat ON mensajes(id_emisor, id_receptor, creado_en);
CREATE INDEX idx_notificaciones_usuario ON notificaciones(id_usuario_destino, leida, creado_en DESC);