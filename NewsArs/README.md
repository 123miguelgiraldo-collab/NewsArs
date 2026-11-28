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
  estudio.html
  estadisticas.html
assets/
  css/
    styles.css
    social.css
    perfil.css
    estudio.css
    estadisticas.css
  js/
    mock-data.js
    session.js
    common.js
    app.js
    feed.js
    perfil.js
    explorar.js
    mensajes.js
    notificaciones.js
    configuracion.js
    estudio.js
    estadisticas.js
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
- **Estudio creativo** (`pages/estudio.html`): editor multipágina unificado con
  formatos, miniaturas, reordenación, duplicado, capas, dibujo, paletas,
  filtros y exportación PNG. El proyecto vive solo en memoria de la página.
- **Estadísticas** (`pages/estadisticas.html`): métricas simuladas de alcance,
  impresiones, interacción y publicaciones, filtrables por periodo y categoría.

## Datos y límites de esta etapa

Los datos de muestra compartidos están en `assets/js/mock-data.js`; el perfil
completa su sección `profile` desde `assets/js/perfil.js`.
`assets/js/session.js` simula acceso y permisos por pestaña: el estado de
usuario viaja únicamente en memoria de la pestaña para sobrevivir la navegación
entre archivos HTML. No usa `localStorage`, `sessionStorage`, cookies, base de
datos ni solicitudes `fetch`. Al cerrar la pestaña termina la sesión simulada.
El estudio conserva páginas, capas, trazos y ajustes en memoria mientras se
edita; este proyecto temporal se reinicia al recargar o salir del documento.
Los cambios de otras vistas también son temporales. El inspector conserva hasta
40 eventos de prueba mientras la pestaña está abierta. Las imágenes usan
`URL.createObjectURL` para vista previa local y no se suben.

El inspector de prueba es plegable y muestra registros sin contraseñas; también
se envían resúmenes de prueba a la consola del navegador. Los comentarios
`TODO [BACKEND/BD]` señalan la persistencia y los permisos de las funciones
sociales y del estudio que aún no tienen endpoints.

## Autenticación PHP + MariaDB

La demo continúa siendo el modo predeterminado. Para conectar el acceso real:

1. Desde la raíz `Proyecto Newsars/`, importa `BD_NewsArs/newsars.sql` en
   MariaDB/MySQL.
2. Define `NEWSARS_DB_HOST`, `NEWSARS_DB_NAME`, `NEWSARS_DB_USER` y
   `NEWSARS_DB_PASSWORD` en el entorno del servidor PHP. El nombre de base de
   datos predeterminado es `newsars_db`; las credenciales no se guardan en el
   repositorio.
3. Sirve `NewsArs/` desde la raíz de un servidor PHP; por ejemplo:
   `php -S 127.0.0.1:8000 -t NewsArs`.
4. Cambia `AUTH_MODE` de `"mock"` a `"api"` en
   `assets/js/session.js`. El modo API necesita HTTP(S); fuera del entorno
   local usa HTTPS.

Los endpoints son `api/registro.php`, `api/login.php`, `api/logout.php` y
`api/sesion_estado.php`. El registro crea la fila correspondiente en
`configuracion_usuario`; el usuario se deriva del nombre y se hace único. Las
solicitudes usan JSON, PDO con preparaciones nativas, `password_hash` /
`password_verify`, sesión PHP con cookie `HttpOnly` y token CSRF. Las
respuestas no exponen hashes ni detalles internos de la conexión.

En modo mock, la sesión temporal de la pestaña se transporta por navegación
HTML usando `window.name`; no se emplean `localStorage`, `sessionStorage` ni
cookies. En modo API, la autenticación depende de la sesión PHP del servidor.
El resto del contenido (muro, estudio, analítica y acciones sociales) continúa
siendo de prueba y no se persiste en la base de datos.
