-- Amplía las categorías de publicaciones manteniendo intactos los valores existentes.
ALTER TABLE publicaciones
    MODIFY categoria ENUM('noticia', 'arte', 'proyecto', 'devlog', 'texto', 'historia', 'comic')
    NOT NULL DEFAULT 'noticia';
