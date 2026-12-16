# Portadas · Manu

Hacedor de portadas de reels (1080×1920): sube una foto, escribe el titular y descarga la portada con el texto detrás de la persona.

- Línea pequeña opcional encima del titular, con su propio tamaño (como en Voltereta).
- Símbolo de la marca: el óvalo, en `marca/marca.js` (`MARCA.simbolo`).
- Titular detrás de la persona, en **Antonio** (Bold 700 o SemiBold 600), con interletrado -10.
- Texto extra opcional en **Rethink Sans**, por delante.
- Color del texto a un clic: verde claro `#6FBF84`, verde oscuro `#142116` o blanco `#FFFFFF`.
- Encuadre de la foto (zoom y posición) y guía del recorte 3:4 que se ve en la cuadrícula del perfil.

Todo corre en el navegador. No hay servidor ni servicios de pago: el recorte lo hace el modelo MODNet (licencia Apache 2.0) descargado desde Hugging Face la primera vez y guardado en caché.

## Abrir

Doble clic en `index.html`. Funciona directamente desde la carpeta en Chrome, Safari o Firefox actuales. Hace falta conexión a internet la primera vez para descargar el modelo de recorte.

Alternativa: doble clic en `Abrir portadas.command`, que arranca un servidor local y abre http://localhost:8080.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo (por ejemplo `portadas-manu`) y sube el contenido de esta carpeta.
2. En el repositorio: Settings → Pages → Source: *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
3. En un minuto estará en `https://<tu-usuario>.github.io/portadas-manu/`.

## Archivos

- `index.html`, `style.css`: interfaz.
- `app.js`: carga de fotos, recorte, controles y descarga.
- `compose.js`: composición (foto encuadrada, titular, persona recortada, texto extra). Expone `PortadaCompose`.
- `fonts/`: Antonio y Rethink Sans (licencia SIL Open Font License, uso comercial libre).

Al cambiar `style.css`, `compose.js` o `app.js`, sube el número `?v=` en `index.html` para que los navegadores no sigan usando la versión guardada en caché.

## Entrenos (`entrenos.html`)

Dos formatos, a elegir en «Formato»:

- **Por días:** calentamiento común y una tabla por día. Cada día lleva su vídeo (QR + botón «Ver vídeo» junto al título) y cada ejercicio puede llevar el suyo. Las tablas largas pasan solas a la hoja siguiente y repiten la cabecera. «Pegar tabla» añade ejercicios copiados de Word, Pages o Excel.
- **Fichas:** un ejercicio por hoja, con texto y vídeo grande con QR.
