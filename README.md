# NewsArs

Maqueta frontend de una comunidad creativa para descubrir noticias, compartir
arte y construir mundos: **«Construyendo realidades, dibujando mundos»**.

## Abrir en VS Code

1. Abre esta carpeta con **Archivo → Abrir carpeta** en VS Code.
2. Abre `index.html` en un navegador o usa Live Server para recargar cambios.
3. No se necesitan dependencias, compilación, extensiones obligatorias ni
   configuración de base de datos.

## Mapa del proyecto

```text
index.html
pages/
  feed.html
  perfil.html
  explorar.html
  mensajes.html
  notificaciones.html
  configuracion.html
assets/
  css/
    styles.css
    social.css
    perfil.css
  js/
    mock-data.js
    common.js
    app.js
    feed.js
    perfil.js
    explorar.js
    mensajes.js
    notificaciones.js
    configuracion.js
README.md
```

`index.html` es la portada con acceso de prueba, destacados y enlaces al resto
de la red. Las páginas secundarias están en `pages/` y comparten la navegación
de la comunidad.

## Páginas

- **Muro** (`pages/feed.html`): publicaciones, filtros, búsqueda, tendencias,
  reacciones, guardados, comentarios y creación con vista previa local.
- **Perfil** (`pages/perfil.html`): perfil propio o visitante, publicaciones,
  portafolio, colecciones, ficha de creador, edición, seguidores y obras.
- **Explorar** (`pages/explorar.html`): categorías, búsqueda, etiquetas y
  creadores destacados.
- **Mensajes** (`pages/mensajes.html`): conversaciones de ejemplo y envío
  temporal de mensajes.
- **Notificaciones** (`pages/notificaciones.html`): actividad filtrable y
  estado de lectura de prueba.
- **Configuración** (`pages/configuracion.html`): cuenta, privacidad,
  notificaciones, acentos visuales y accesibilidad.

## Datos y límites de esta etapa

Los datos de muestra compartidos están en `assets/js/mock-data.js`; el perfil
completa su sección `profile` desde `assets/js/perfil.js`. La interfaz solo
modifica esos objetos en memoria. No utiliza `localStorage`, `sessionStorage`,
cookies ni solicitudes `fetch` para enviar información. Al recargar una página,
los cambios de prueba se reinician. Las imágenes seleccionadas usan
`URL.createObjectURL` para una vista previa local y no se suben.

Los comentarios `TODO [BACKEND]` indican dónde conectar más adelante los
endpoints PHP y MariaDB. Quedará pendiente implementar autenticación,
autorización, validación en servidor, persistencia y protección de datos para
usuarios, publicaciones, seguidores, mensajes, notificaciones y preferencias.
