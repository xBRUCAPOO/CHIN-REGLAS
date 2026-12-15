# CHIN-REGLAS

Reglamento de **CHIN**, un juego de cartas para dos jugadores creado por xBRUCAPOO, en PDF y en versión web.

## Reglas de trabajo

- Preguntar ante cualquier duda.
- Entregar enteramente solo el archivo modificado a no ser que se pida expresamente un .ZIP.
- Utiliza y lee solo los archivos necesarios.
- Siempre que hagas un cambio, deja un comentario en el codigo de que hace y para q sirve.
- TODOS los colores deben de ser variables predefinidas en el root del CSS.
- TODAS las tipografias deben de ser sacadas de https://fonts.google.com y deben de ser variables predefinidas en el root del CSS.
- TODOS los iconos utilizados deben de ser sacados de https://fonts.google.com/icons.
- Cada vez que modifiques el Indes.html cambiale la verion y la fecha en el footer
  (la misma versión web va en el footer de `marcador.html`).

Además, los cambios muy grandes o arriesgados se consultan antes de hacerlos.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Contenido, dibujos SVG de las cartas y etiquetas para compartir |
| `styles.css` | Todos los estilos; las variables de color y tipografía están en `:root` |
| `script.js` | Animaciones e interfaz del reglamento |
| `marcador.html`, `marcador.js` | El marcador, en su propia página: tipo de partida, apuestas, festejos e historial |
| `comun.js` | Lo que comparten las dos páginas (dibujo, `chipStack()`, tema, campos de números, sin internet). Se carga antes que los otros dos |
| `compartir.png` | Imagen de 1200×630 que aparece al compartir el enlace. Se dibujó con las funciones de `script.js`; si se rehace, subir el `?v=` de `og:image` |
| `sw.js` | Guarda la web en el dispositivo para usarla sin internet |
| `manifest.webmanifest` | La web es una app instalable (PWA). Sus colores son copias de `--c-bg` oscuro (excepción aprobada: ahí no hay variables CSS) |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | Íconos de la app: `Icon.png` ampliado por números enteros (es pixel art) y centrado en un cuadrado. Si cambia `Icon.png`, rehacerlos |
| `CHIN-Reglamento-Oficial.pdf` | El PDF original (V.2.7, 23 páginas). Lo usan los botones Descargar e Imprimir |
| `Icon.png` | Ícono del juego (dorso de carta): favicon, header y base de los íconos de la app. Usar siempre este, no dibujar otro |
| `README.md` | Título del repositorio |

No hay build, dependencias ni tests. Se abre `index.html` en el navegador; para probar descargar e imprimir como en producción, servir la carpeta por HTTP (`python -m http.server`). Las fuentes e íconos necesitan internet.

## Relación entre el PDF y la web

- El PDF es la fuente del texto de las reglas. Si cambia una regla, hay que actualizar ambos y la versión.
- La web reproduce las páginas 1 a 22. La **página 23 (contratapa) queda fuera de la web a propósito**, pero se mantiene en el PDF.
- El PDF del proyecto es una copia: al exportar una versión nueva, reemplazarlo con el mismo nombre.
- El footer tiene dos versiones: la del reglamento (la del PDF) y la de la web (`Web V.x.y`), que es la que se sube con cada cambio de `index.html`.

## Cómo está armado `index.html`

En orden: etiquetas para compartir → `<defs>` SVG (cartas, palos, figuras, mano; trazos extraídos del PDF) → header → índice y secciones. `script.js` se carga con `defer`; en el HTML solo queda el script que aplica el tema antes de pintar.

- **Secciones:** `<section id="sNN" data-icon="nombre">` con `<h2><span class="num">NN</span><span>Título</span></h2>`. El índice lateral, el índice del contenido y el ícono del título se generan solos a partir de eso.
- **Temas:** cada color se define una sola vez con `light-dark(claro, oscuro)`; el switch solo cambia `data-theme` en `<html>` y se guarda en `localStorage` (`chin-tema`). Las cartas se mantienen claras en ambos temas.
- **Animaciones:** cada `<figure class="scene" data-scene="x" data-note="pie">` se monta con `SCENES.x`, que devuelve `{ size: [ancho, alto], reset(), steps: [[ms, explicación, acción]] }`. El motor (`mount`) recorre los pasos, funde a transparente, llama a `reset()` sin transiciones y repite. Solo avanzan las escenas visibles.
- **Ayudas propias de la web** (no están en el PDF): calculadora de MITI, buscador general (barra fija bajo el header) y de situaciones, escalera que se puede tocar, animación del pago de un CHIN, partida de ejemplo con pilas de fichas, marcador para partidas reales, enlaces en las palabras clave, impresión de la chuleta y botón «Instalar app».
- **Lo fijo de arriba** mide `--top-h` (header + barra del buscador): usar esa variable, no `--bar-h`, para lo que tenga que quedar debajo.
- **Fichas apiladas:** `chipStack()` las dibuja planas (rectángulos redondeados con marcas verticales) para la partida de ejemplo y el marcador; con ritmo 0 no anima.
- **Marcador** (`marcador.js`): `renderGame(from)` anima desde las fichas anteriores. El festejo es `celebrate()` (la copa solo en el de la partida; las fichas caen al cerrarlo). Cada jugador lleva su clase `p-blue/p-red/p-green`: `--pc` es su color de ficha y `--pt` el de texto; los datos suyos usan esas variables. All in naranja; con apuesta 0, rojo. Cada ronda del historial guarda las fichas de los dos (`chips`) y lo que ganó el ganador (`gain`, que se dibuja con fichas en miniatura). El que pierde se ve todo gris (`p-gray`, `--c-chip-gray`): en el historial y al terminar la partida. Los datos llevan su ícono; las fichas en miniatura (`mini()`, `.mchip`) reemplazan a los círculos de color.
- **Palabras clave:** se enlazan solas a partir de la lista `TERMS` de `script.js`. Cuando «CHIN» es el nombre del juego (no la jugada), envolverlo en `<span class="no-term">`.
- **Controles:** nada con aspecto del navegador. Menús con `dropdown()`, números con `.stepper` + `.num-in`, ayudas con `data-tip` (no `title`).

## Publicación y rendimiento

- Dirección (confirmada): https://xbrucapoo.github.io/CHIN-REGLAS/ (GitHub Pages). `og:url`, `og:image` y `canonical` la llevan completa: si cambia, actualizarlas.
- Al modificar `styles.css` o un `.js`, subir el `?v=` de sus enlaces en `index.html` y en `marcador.html`.
- Las escenas se montan de a una y las mueve un reloj (`setInterval`), no `requestAnimationFrame`: redibujar en cada fotograma gastaba mucha CPU.
- La velocidad base de las escenas es `SPEED` en `script.js` (hoy 1,25); las transiciones de `styles.css` ya están divididas por ese número. La que elige el lector llega al CSS como `--vel`: las transiciones y retardos nuevos de una escena deben dividirse por ella.
- Los botones Anterior y Siguiente saltan a un paso rehaciendo los anteriores desde `reset()`: un paso no puede depender de nada que `reset()` no restablezca. No hay barra de avance (se quitó a pedido).
- La explicación y los textos del dibujo que aparecen o cambian en un paso entran animados solos (`appear()` en el motor); no hace falta hacerlo en cada escena.
- La portada tiene su alto reservado (`.hero .scene:empty`) para que el contenido no salte al cargar.
- No hay pantalla de carga: el primer contenido aparece en ~1 s en 4G lenta y una pantalla solo lo demoraría.

## Celular (responsive)

- Hasta 640 px de ancho, cada escena usa **otra disposición**, en vertical y con lienzo de ~330 de ancho: `SCENES.x(svg, ctl, narrow)`. No alcanza con achicar el dibujo de escritorio (el texto quedaba en 6 px).
- Al agregar o mover algo en una escena, revisar las dos disposiciones (`at(escritorio, celular)`).
- Si un texto habla de "izquierda/derecha" y en celular queda arriba/abajo, usar `data-note-narrow` en la figura y otra explicación en el paso.
- Las manos se dibujan con `hand(..., left)`: dos manos de un mismo jugador van con los pulgares hacia adentro (distinto del PDF, a propósito).
- Al cambiar de ancho (girar el celular) las escenas se vuelven a montar, con 250 ms de espera. Las fichas también tienen dos disposiciones (`drawChips`).
- Tamaños a probar: 320, 360, 414, 768 y 844×390 (acostado), sin desplazamiento horizontal.

## Cosas a tener en cuenta

- **Ícono nuevo:** agregarlo a `icon_names` en el enlace de Google Fonts, **en orden alfabético**; si no, se ve el nombre escrito.
- Un ícono dentro de un texto con `font-variant: small-caps` se rompe: ponerle `font-variant: normal`.
- En las escenas, mover con `put()` (no con atributos `transform`) para que la transición sea fluida, y dejar en `reset()` todo lo que los pasos cambien.
- Las animaciones se reproducen aunque el sistema pida "reducir movimiento" (el Windows donde se desarrolla las tiene apagadas); ahí solo se quita el desplazamiento de los párrafos.
- Abierta como archivo local (`file://`), el navegador puede abrir el PDF en vez de descargarlo, e Imprimir lo abre en otra pestaña.

## Pendiente de definir

En un MITI con **los dos** culpables y total impar, el reglamento no dice a dónde va la carta descontada. La calculadora solo informa que se descuenta.
