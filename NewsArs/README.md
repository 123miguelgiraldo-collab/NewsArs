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
  reacciones, guardados y comentarios; conectado a API en modo API.
- **Perfil** (`pages/perfil.html`): perfil propio o visitante, publicaciones,
  portafolio, colecciones, ficha de creador, edición, seguidores y obras.
- **Explorar** (`pages/explorar.html`): categorías, búsqueda, etiquetas y
  creadores destacados.
- **Mensajes** (`pages/mensajes.html`): conversaciones y envío de mensajes;
  conectado a API en modo API.
- **Notificaciones** (`pages/notificaciones.html`): actividad filtrable y
  estado de lectura; conectado a API en modo API.
- **Configuración** (`pages/configuracion.html`): preferencias de notificación,
  privacidad, acentos visuales y accesibilidad.
- **Estudio creativo** (`pages/estudio.html`): editor multipágina unificado con
  formatos, miniaturas, reordenación, duplicado, capas, dibujo, paletas,
  filtros y exportación PNG. El proyecto vive solo en memoria de la página.
- **Estadísticas** (`pages/estadisticas.html`): métricas simuladas de alcance,
  impresiones, interacción y publicaciones, filtrables por periodo y categoría.

## Datos y límites de esta etapa

Los datos de muestra compartidos están en `assets/js/mock-data.js`; el perfil
completa su sección `profile` desde `assets/js/perfil.js`.
`assets/js/session.js` mantiene el modo `api` activo por defecto. Para abrir la
demostración sin PHP/MariaDB, cambia `AUTH_MODE` de `"api"` a `"mock"`. El estado
de prueba viaja únicamente en memoria de la pestaña para sobrevivir la navegación
entre archivos HTML; no usa `localStorage` ni `sessionStorage`. Al cerrar la
pestaña termina la sesión simulada. En modo `api`, las páginas públicas del
muro, explorar y perfiles consultables son de solo lectura para visitantes;
las acciones privadas requieren iniciar sesión.
El estudio conserva páginas, capas, trazos y ajustes en memoria mientras se
edita; este proyecto temporal se reinicia al recargar o salir del documento.
En modo mock, los cambios de otras vistas también son temporales. El inspector
conserva hasta 40 eventos de prueba mientras la pestaña está abierta. Las
imágenes usan `URL.createObjectURL` para vista previa local y no se suben.

El inspector de prueba es plegable y muestra registros sin contraseñas; también
se envían resúmenes de prueba a la consola del navegador.

## Ejecutar local con XAMPP (Windows)

El modo de demostración continúa siendo el predeterminado. Para probar PHP y
MariaDB/MySQL localmente:

1. Abre **XAMPP Control Panel** y enciende **Apache** y **MySQL**.
2. Abre `http://localhost/phpmyadmin`, selecciona **Importar** y carga
   `BD_NewsArs/newsars.sql` desde la carpeta del proyecto. El script crea la
   base de datos `newsars_db` y sus tablas.
3. Sirve la carpeta `NewsArs/` con Apache. Puedes copiarla a
   `C:\xampp\htdocs\NewsArs` y abrir `http://localhost/NewsArs/`, o configurar
   un alias Apache para usar directamente la carpeta del workspace. Por
   ejemplo, en `C:\xampp\apache\conf\httpd.conf`:

   ```apache
   Alias /NewsArs "C:/Proyecto Newsars/NewsArs"
   <Directory "C:/Proyecto Newsars/NewsArs">
       Options Indexes FollowSymLinks
       AllowOverride All
       Require all granted
   </Directory>
   ```

   Guarda el cambio y reinicia Apache. También puedes iniciar el servidor PHP
   integrado desde PowerShell:

   ```powershell
   & "C:\xampp\php\php.exe" -S 127.0.0.1:8000 -t "C:\Proyecto Newsars\NewsArs"
   ```

   En ese caso abre `http://127.0.0.1:8000/`. Usa una dirección `http://` o
   `https://`; `file://` y Live Server no ejecutan los endpoints PHP.
4. Para usar datos reales, conserva `AUTH_MODE = "api"` en
   `assets/js/session.js`. Cambia temporalmente a `"mock"` solo si no tienes PHP
   o MariaDB/MySQL activos; así el frontend continúa funcionando sin ellos.

   Si la base ya existía antes de incorporar el tema, importa primero
   `BD_NewsArs/migrate_add_tema.sql`. Las instalaciones nuevas ya crean la
   columna `tema` al importar `newsars.sql`.

   Para habilitar las categorías de texto, historias y mini cómics en una base
   existente, importa también `BD_NewsArs/migrate_tipos_publicacion.sql`.

`NewsArs/config/conexion.php` lee `NEWSARS_DB_HOST`, `NEWSARS_DB_NAME`,
`NEWSARS_DB_USER` y `NEWSARS_DB_PASSWORD` cuando están definidos. Por defecto
usa `127.0.0.1` y `newsars_db`; al acceder localmente por `localhost` o
`127.0.0.1`, si no defines credenciales, usa `root` sin contraseña, que es la
configuración habitual de XAMPP. Ese fallback solo se permite para una
conexión a una base local en desarrollo. Si configuraste contraseña para `root`
o creaste otro usuario, define `NEWSARS_DB_USER` y `NEWSARS_DB_PASSWORD` en el
entorno de PHP/Apache. Como alternativa, crea un usuario local en phpMyAdmin y
concédele permisos sobre `newsars_db`. No guardes credenciales en el repositorio.

Los endpoints de autenticación son `api/registro.php`, `api/login.php`,
`api/logout.php` y `api/sesion_estado.php`. El registro crea la fila
correspondiente en `configuracion_usuario`; el usuario se deriva del nombre y
se hace único. Las operaciones sociales usan también `api/perfil.php`,
`api/publicaciones.php`, `api/interacciones.php`, `api/mensajes.php`,
`api/notificaciones.php`, `api/configuracion.php` y `api/subir_imagen.php`. Las
solicitudes usan JSON, PDO con preparaciones nativas y `utf8mb4`,
`password_hash` / `password_verify`, sesión PHP con cookie `HttpOnly` y token
CSRF. Las respuestas no exponen hashes ni detalles internos de la conexión.
En modo API, avatares, banners e imágenes de publicaciones se suben a
`assets/uploads/`; se validan por MIME real y se aceptan JPEG, PNG, WebP y GIF
de hasta 5 MB. En modo mock, las imágenes solo usan una vista previa local y
no se suben.

En modo API, la autenticación depende de la sesión PHP del servidor. El modo API
está activo por defecto; el modo mock no necesita PHP ni MariaDB y puede usarse
como demostración local.
