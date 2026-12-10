# Der Die Das Trainer

Entrenador personal A1 para sesiones de cinco minutos. HTML, CSS y JavaScript puro: sin framework, backend, cuenta ni compilación. Contenido propio sobre los temas de clase, sin copiar Pluspunkt Deutsch de Cornelsen.

## En la web

**https://renzovilla-uni-es.github.io/der-die-das-trainer/**

Publicada con GitHub Pages desde la rama main (carpeta raíz, con `.nojekyll`). Cada `git push` a main la actualiza en uno o dos minutos; recuerda subir VERSION en sw.js para que el teléfono descargue los cambios. En el móvil: abre la URL, espera a «Lista sin conexión» y añádela a la pantalla de inicio.

GitHub Pages no lee `_headers` (es de Cloudflare); la política de seguridad va también en una etiqueta meta de index.html.

## Probar en este ordenador

Necesitas Node.js 22 o posterior. En PowerShell:

```powershell
cd ruta\a\der-die-das-trainer
node scripts/serve.mjs
```

Abre **http://localhost:8765**. No hace falta instalar paquetes para usar la app. No abras index.html con doble clic: módulos, JSON y service worker necesitan HTTP/HTTPS. Detén el servidor con Ctrl+C. Si el puerto está ocupado, usa `$env:PORT='8766'` antes del comando.

El servidor también escucha en la red local. HTTP por LAN sirve para ver el diseño en el teléfono, pero la instalación y el service worker necesitan **HTTPS** en el celular. Usa el despliegue de abajo para probar offline en el teléfono.

## Qué incluye

- 115 sustantivos, de los que 80 son de casa y aula, con imágenes generadas de estilo fotográfico en JPEG de 512 × 512. SVG originales y emojis como respaldo. Paquetes adicionales de trabajo, ciudad, comida y tiempo.
- 21 lecciones y 531 ejercicios propios (incluye abreviaturas de anuncios de vivienda), además de las tarjetas dinámicas de nombre/artículo y plural. 19 verbos con las seis formas del presente.
- Cuatro fases, con seis escalones dentro de la tercera. Cada puerta se abre con al menos 8/10 en el mini-examen anterior. Un examen incompleto no desbloquea nada. El examen mezclado utiliza lo desbloqueado.
- Sustantivos: identificar el objeto con cuatro opciones o escritura, elegir artículo, ver siempre la corrección con plural, traducción, ejemplo y regla. Pistas progresivas al escribir. Plurales en tarjetas separadas.
- Verbos: significado antes de conjugación, comenzando por sein/haben; selector dentro de su lección. Frases para ordenar, preguntas, negación, acusativo introductorio, formularios ficticios y mensajes con huecos.
- Voz alemana con speechSynthesis, velocidades 0.7/0.8/0.85/1.0, efectos con Web Audio, modo escuchar y mini-diálogos de caja. Primera interacción para desbloquear audio; preferencia por voz de-DE local.
- Leitner: cinco cajas, acierto promueve, fallo vuelve a la primera y queda pendiente a los dos minutos. Cajas 2–5 esperan 1, 3, 7 y 14 días. Primero se ofrecen las tarjetas vencidas, después las nuevas. En práctica, una tarjeta fallada vuelve una vez al final de la sesión; ese reintento no cambia cajas, errores ni resumen. «Ya me la sé» promueve sin contarlo como acierto ni respuesta de examen.
- Inicio con repasos pendientes de hoy y actividad de los últimos 7 días. Camino con tarjetas vistas y dominadas (caja 3 o más) por fase. Los plurales dominados se piden por escrito en la práctica; en examen siguen siendo de opción.
- Progreso, meta de 15 tarjetas y racha por día local en localStorage (la racha vuelve a 0 si pasa un día sin practicar); errores de nombre, artículo, plural, verbo y frase. Resumen con aciertos, errores, reglas y hasta cinco cosas para repasar.
- Palabras propias opcionales, pegar listas, fotos en IndexedDB e importación/exportación JSON. La copia completa incluye progreso y fotos. Exporta antes de borrar datos o cambiar de dispositivo/dominio.
- Solo alemán y español. Colores y formas fijos por artículo (▲ der azul, ■ das verde, ● die rojo, ◆ plural) en toda la app. Modo oscuro automático según el sistema. Con teclado: 1–9 eligen opción o palabra, Enter comprueba o sigue, Retroceso quita la última palabra.
- Al publicar una versión nueva, la app avisa con un botón «Actualizar» (fuera de las sesiones).
- Sin analítica ni recursos de terceros. La síntesis de voz es del sistema y su implementación puede utilizar servicios de voz del dispositivo.

La fase 4 usa modelos y respuestas delimitadas, no evalúa redacción libre. **A2/B1 y simulacros DTZ aún no están incluidos**. [TEMARIO.md](TEMARIO.md) detalla lo cubierto y [VERIFICAR.md](VERIFICAR.md) separa las fuentes de las dudas.

## Instalar y usar offline

1. Abre la URL HTTPS con conexión y espera a **«Lista sin conexión»**. Solo aparece después de guardar aplicación, JSON e imágenes.
2. Android: usa Instalar aplicación si el navegador lo ofrece. iPhone: Safari → Compartir → Añadir a pantalla de inicio.
3. Abre la app instalada, activa modo avión y vuelve a cargarla.

Las tarjetas y efectos funcionan offline. La voz depende de una voz alemana utilizable sin conexión; puede requerir descargarla en los ajustes del sistema. Sin voz alemana, el modo escuchar explica qué falta. Los navegadores pueden liberar datos de sitios que no se usan: conserva una copia JSON.

## Comprobar datos y probar

```powershell
node scripts/check.mjs
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd test
```

Las dependencias son solo para desarrollo/pruebas. Chromium usa tamaño móvil; no equivale a un iPhone físico. Las pruebas silencian la voz nativa para no depender del audio instalado. El servidor se inicia automáticamente si no está abierto.

Check valida JSON, campos, artículos, plurales, duplicados, imágenes, opciones/respuestas, claves de interfaz y tamaño suficiente de los exámenes. El navegador comprueba los tres pasos, pistas, errores persistentes, puertas de las cuatro fases, conjugación, fotos/JSON y una recarga con la red realmente desconectada. `node scripts/preview.mjs` guarda capturas móviles en test-results/previews si el servidor está abierto.

## Cloudflare Pages desde GitHub

Ya existe un repositorio Git propio en rama main. Su identidad local es `Der Die Das Trainer <trainer@local.invalid>`: el equipo no tenía identidad Git configurada. Puedes definir la tuya para próximos commits con `git config user.name "Tu nombre"` y `git config user.email "Tu correo"`, sin cambiar la configuración global.

1. Crea en GitHub un repositorio **vacío**, por ejemplo der-die-das-trainer, sin README generado.
2. Desde esta carpeta, sustituyendo TU_USUARIO:

```powershell
git remote add origin https://github.com/TU_USUARIO/der-die-das-trainer.git
git push -u origin main
```

3. Cloudflare → **Workers & Pages → Create application → Continue to Pages / Get started → Import an existing Git repository**. Elige GitHub y autoriza ese repositorio.
4. Configura:

| Campo | Valor |
| --- | --- |
| Framework preset | None |
| Production branch | main |
| Build command | `node scripts/prepare-pages.mjs` |
| Build output directory | public |
| Root directory | dejar vacío |

El comando solo copia los archivos estáticos públicos: **no compila** ni necesita paquetes. Evita publicar herramientas y node_modules. Puedes usar el plan gratuito y el subdominio pages.dev sin comprar dominio; consulta los [límites del plan gratuito](https://developers.cloudflare.com/pages/platform/limits/).

5. Pulsa **Save and Deploy**, abre la URL HTTPS y espera a «Lista sin conexión». Los siguientes git push a main actualizan el despliegue.

Guías consultadas el 10-12-2026: [Static HTML en Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) y [conexión con GitHub](https://developers.cloudflare.com/pages/get-started/git-integration/). Cloudflare también ofrece Workers; selecciona expresamente Pages para seguir estos pasos.

No se ha creado un repositorio remoto ni publicado desde este equipo: la entrega está preparada para esos pasos en tus cuentas.

## Ampliar sin saber alemán

Usa el prompt de una línea de [AGREGAR-CONTENIDO.md](AGREGAR-CONTENIDO.md) junto con una foto del índice o una lista de temas. La IA debe crear todo el contenido, revisarlo y actualizar el temario; no tienes que redactarlo tú.

El contenido está en data/, separado por módulo/lección y registrado en data/catalog.json. La interfaz está en i18n.json, preparada para añadir idiomas. Al publicar una actualización, cambia VERSION en sw.js; una caché anterior solo se sustituye cuando la nueva se descarga correctamente. El progreso es independiente de la caché: no borres los datos del navegador para actualizar.

## Imágenes de las tarjetas

Las imágenes de aspecto fotográfico se crearon con la herramienta integrada de generación de imágenes; no son fotografías tomadas con cámara ni proceden del libro. Están guardadas en `images/photos/`, comprimidas localmente para que la colección completa pueda descargarse y funcionar offline. Los prompts exactos están en `scripts/photo-prompts.json`, y las descripciones por objeto en `scripts/photo-subjects.json`.

La foto principal usa fondo despejado, encuadre completo y tonos naturales. Si no carga, se intenta el SVG original y después el emoji. Las fotos personales de IndexedDB siguen teniendo prioridad. Algunos conceptos que una fotografía no identifica de forma inequívoca muestran una breve aclaración en español: por ejemplo cita, precio, médico o cliente/clienta. Son asociaciones visuales, sin personas ni datos personales reales.

`scripts/optimize-photo.ps1` solo reduce y codifica las imágenes generadas como JPEG; no se ejecuta en el navegador ni en Cloudflare. `scripts/install-photos.mjs` comprueba que exista todo el conjunto antes de cambiar las referencias del vocabulario.

Los scripts Python create-*.py son herramientas opcionales utilizadas para crear los archivos iniciales. **No los ejecutes para añadir lecciones**, porque regeneran el material inicial; edita o añade JSON. No se ejecutan en el navegador ni al desplegar. verify-sources.py vuelve a consultar diccionarios y puede dejar una entrada pendiente si una fuente no responde.

## Validación de esta entrega

El 10-12-2026: check correcto para 115 sustantivos, 498 ejercicios y 19 verbos; **8 pruebas de navegador aprobadas** en 22,3 segundos. Se comprobó el umbral 8/10, el bloqueo con 7/10 o examen incompleto, las cuatro fases, repaso de errores, fotos/JSON y recarga offline. Las pruebas detectan excepciones y mensajes de error en la consola. Los colores de artículos/plural y texto secundario superan 4,5:1 sobre el fondo principal. La revisión docente y el iPhone físico siguen pendientes según VERIFICAR.md.
