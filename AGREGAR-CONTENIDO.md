# Añadir contenido con una IA

No necesitas escribir tarjetas tú. Entrega la foto del índice o la lista de temas y este proyecto a una IA que pueda editar sus archivos. La IA debe crear contenido original A1, comprobarlo y registrar dudas; no transcribir páginas del libro.

Prompt de una sola línea para copiar:

> Añade a Der Die Das Trainer el contenido completo de los temas de la foto o lista adjunta: lee AGREGAR-CONTENIDO.md, TEMARIO.md, VERIFICAR.md y data/catalog.json; crea tú todas las tarjetas, explicaciones en español, ejemplos A1 y un banco de al menos 10 ejercicios evaluables por escalón usando exactamente los esquemas JSON existentes, sin copiar el libro ni pedirme redactar contenido; comprueba artículos, plurales, conjugaciones y traducciones con fuentes, registra dudas y evidencia sin dar nada no comprobado por seguro, conserva progreso e identificadores existentes, registra los archivos en el catálogo, actualiza el temario y VERIFICAR.md, cambia VERSION del service worker, ejecuta check y las pruebas pertinentes y entrega commits claros con un resumen en español.

## Catálogo y archivos

data/catalog.json es la lista que cargan la app y el service worker. Mantén schemaVersion 1 y registra cada archivo nuevo en nounFiles, verbFiles o lessonFiles.

- `data/nouns/<tema-leccion>.json`: lista de sustantivos.
- `data/verbs/<tema-leccion>.json`: tablas verbales.
- `data/lessons/<numero>-<tema>.json`: una lección con notas y ejercicios.
- `data/sources.json`: evidencia breve: URL, fecha, formas contrastadas y estado real. No páginas completas.
- `i18n.json`: interfaz; los enunciados y explicaciones del contenido van en su lección.

Para otro idioma añade un objeto raíz en i18n.json, por ejemplo en, ru o uk, con las mismas claves que es. El selector de Ajustes aparece automáticamente cuando hay más de un idioma. También admite `?lang=en`; las claves no traducidas usan español como respaldo. Esto traduce la interfaz: las explicaciones siguen en español hasta crear sus variantes de contenido.

Stages válidos iniciales: p1, p2, p3a, p3b, p3c, p3d, p3e, p3f y p4. Una lección nueva participa automáticamente en práctica, repaso y examen de su stage. Puedes añadir una fase al final de stages con id, title y description; necesita al menos diez tarjetas y se abre al aprobar la anterior. No reordenes ni reutilices ids antiguos: el progreso depende de ellos.

## Sustantivo

```json
{
  "id": "tisch",
  "word": "Tisch",
  "articles": ["der"],
  "plural": "Tische",
  "pluralForms": ["Tische"],
  "singularOnly": false,
  "translation": "mesa",
  "category": "casa",
  "lesson": "1",
  "photoId": null,
  "example": "Der Tisch ist groß.",
  "rule": "Sin regla: hay que memorizarla. Repite der Tisch e imagina la mesa.",
  "ruleId": "memoria",
  "exception": false,
  "image": "images/tisch.svg",
  "emoji": "🪑",
  "aliases": [],
  "illustration": "table",
  "source": "https://de.wiktionary.org/wiki/Tisch",
  "verification": {"grammar":"pending", "translation":"editorial", "curriculum":"custom"}
}
```

Artículos: der, das o die. Laptop usa `["der", "das"]`. Las variantes de plural van por separado en pluralForms; plural debe ser una de ellas. Para una acepción sin plural habitual: singularOnly true, plural "—", pluralForms [], y explicar el alcance en rule y VERIFICAR.md. Eso no significa que ningún uso de la palabra tenga plural.

Categorías iniciales: casa, aula, trabajo, ciudad, comida, tiempo; las personales usan personal. Una categoría nueva necesita etiqueta en i18n.json → es.categories. Lesson es una etiqueta propia, no un capítulo oficial. Aliases solo admite sinónimos legítimos. Las respuestas de nombre ignoran mayúsculas, pero conservan Umlaut.

Cada sustantivo distribuido necesita un SVG existente: minúsculas, ä→ae, ö→oe, ü→ue, ß→ss. Lienzo 240×240, objeto centrado con margen, líneas neutras; sin texto, números, personas, logos ni colores que revelen género. Registra imágenes ambiguas. Las fotos personales se guardan por id en IndexedDB, no en el repositorio.

## Lección y ejercicios

```json
{
  "id": "21-ejemplo",
  "title": "Una lección nueva",
  "stage": "p3a",
  "notes": "Explicación en español con ejemplos propios y límites de la regla.",
  "cards": [
    {
      "id": "21-ejemplo-001",
      "type": "choice",
      "prompt": "du ___ (sein)",
      "answers": ["bist"],
      "options": ["bin", "bist", "ist"],
      "explanation": "Con du, sein se conjuga bist: du bist.",
      "speech": "Du bist.",
      "errorType": "verbo"
    }
  ]
}
```

El ejemplo muestra una tarjeta; entrega normalmente diez o más con variedad real. Todas participan en el examen del stage. No dupliques las preguntas en otro archivo: el examen muestrea diez distintas. Fase 1 tiene una distribución especial de nombres/plurales/bases.

| Campo | Regla |
| --- | --- |
| id | Único y estable en todo el proyecto |
| type | choice, text u order |
| prompt | Enunciado completo, sin revelar respuesta |
| answers | Lista de respuestas aceptadas; incluir variantes realmente válidas |
| options | 3–4 opciones únicas para choice; [] para otros tipos |
| explanation | Siempre en español; explicar el porqué |
| speech | Alemán correcto para leer en la corrección |
| errorType | nombre, articulo, plural, verbo o frase |
| caseSensitive | Opcional: true para distinguir sie de Sie |
| inputMode | Opcional: numeric para respuestas en cifras |
| tokens | Para order: lista ordenada de palabras, con mayúsculas/puntuación |

Text admite las entradas de answers, ignorando espacios repetidos, mayúsculas salvo caseSensitive y puntuación final. Los Umlaut no se sustituyen por vocales simples. Para order, tokens.join(" ") debe ser una respuesta aceptada; la app baraja las fichas y deja retirarlas pulsándolas.

No crees distractores también correctos si solo una opción está en answers. No generalices que todos los irregulares cambian solo con du y er: eso describe ciertos cambios de vocal; sein y haben se aprenden completos. Sein es la excepción principal a wir/sie/Sie = infinitivo.

## Tabla verbal

```json
{"id":"sein", "translation":"ser; estar", "forms":["bin","bist","ist","sind","seid","sind"], "ruleId":"irregular"}
```

Orden fijo: ich, du, er/sie/es, wir, ihr, sie/Sie. Comprueba las seis formas. Una tabla sola no genera ejercicios: entrega tarjetas de significado y conjugación. En p2 deben usar verb (id de tabla) y task: meaning o conjugation; la app coloca significado primero. Para un verbo nuevo añade su explicación específica en las tarjetas. Los tres tipos de interacción existentes no requieren cambiar código; un tipo nuevo sí.

## Antes de entregar

Consulta fuentes y registra qué se comprobó y qué no. Actualiza TEMARIO.md y VERIFICAR.md, aumenta VERSION en sw.js, ejecuta `node scripts/check.mjs` y las pruebas del flujo afectado (`npm.cmd test`). Comprueba que lo nuevo aparece tras actualizar y con red desconectada. Conserva ids existentes y crea commits descriptivos. No ejecutes create-*.py para ampliar: regeneran los archivos iniciales. Edita o crea los JSON correspondientes.
