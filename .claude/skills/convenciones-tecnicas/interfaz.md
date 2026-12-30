# Interfaz: carta, efectos y verificación visual

## Bloques con `overflow: hidden` dentro del cuerpo de la carta

- **Qué cuidar:** `.carta-cuerpo` es un flex en columna con scroll. Un bloque
  con `overflow: hidden` (los recuadros navideño y misterioso) se encoge hasta
  casi desaparecer si no lleva `flex-shrink: 0`.
- **Por qué:** el recuadro navideño del día 1 apareció con 50px de alto y el
  texto cortado (2026-11-30).
- **Dónde está bien:** `.b-navidad` y `.b-misterio` en `sitio/estilos.css`.

## Marcas de texto del contenido: armar con nodos, nunca con innerHTML

- **Qué cuidar:** `*...*` (brillo) y `~...~` (corazón) se parten con una
  expresión regular y se arman con `createTextNode` y `el()`. Una marca nueva
  sigue el mismo camino: el texto de `dia.json` nunca pasa por `innerHTML`.
- **Por qué:** el contenido sale de archivos que se descifran en la Action; si
  algún día se arma HTML con él, un texto con `<` rompe la carta o corre código.
- **Dónde está bien:** `textoConBrillo` y `textoMisterioso` en `sitio/app.js`.

## Animaciones dentro de un SVG que se muestra con `<img>`

- **Qué cuidar:** un dibujo animado va con su `<style>` y `@keyframes` adentro
  del SVG y con su propio `prefers-reduced-motion`: el CSS de la página no
  llega adentro de un `<img>`. Los scripts dentro del SVG no corren (y está
  bien que no corran).
- **Por qué:** el oso del día 1 (pestañeo y boca) se animó así (2026-11-30).
- **Dónde está bien:** `contenido/dia-01/noche-de-cine.svg` (cifrado en el repo).

## Verificar animaciones en el panel del navegador

- **Qué cuidar:** las capturas del panel muchas veces muestran un cuadro a
  mitad de animación (la carta chiquita, el texto transparente) o uno viejo.
  Antes de concluir que algo se ve mal, medir con JS
  (`getBoundingClientRect`, clases puestas) y sacar una segunda captura.
- **Por qué:** varias falsas alarmas el 2026-11-30 (carta "vacía", estrella
  "sin viajar") que eran cuadros intermedios.
- **Dónde está bien:** no aplica al código; es un cuidado de la verificación.

## Mockups con fotos reales: servirlos desde `_site/`, nunca abrirlos como archivo

- **Qué cuidar:** el panel del navegador muestra un `file://` como captura
  fija, sin imágenes relativas ni scripts. Un mockup con fotos reales va en
  `contenido/mockups/` (no se sube) y se copia con sus archivos a
  `_site/mockup-…/` para verlo en `localhost:8190`. Las dos carpetas están en
  `.gitignore`.
- **Por qué:** el primer mockup de la pila salió sin imágenes y sin
  interacción (2026-12-03).
- **Dónde está bien:** `contenido/mockups/mockup-fotos.html` y
  `mockup-video.html`, servidos desde `_site/mockup/` y `_site/mockup-video/`.

## Toques que tienen dos destinos (pila con un video adentro)

- **Qué cuidar:** si un elemento tocable queda adentro de otro (un video en
  una pila), decidir el destino en el handler del hijo (si no está arriba, no
  frenar la propagación) en vez de un listener en captura que vuelva a
  disparar el click del padre: eso pasaba dos fotos por toque.
- **Por qué:** opción C del mockup de video (2026-12-03).
- **Dónde está bien:** `pilaDeFotos` y `videoConMarco` en `sitio/app.js` no se
  anidan; si algún día se anidan, seguir este cuidado.

## Un video en la carta compite con todo lo que se anima

- **Qué cuidar:** con una carta abierta, la página de atrás no se ve pero
  sigue animándose (canvas a 60 fps, estrellas). Además, `backdrop-filter`
  sobre un fondo que cambia se recalcula en cada cuadro. Cualquier animación
  nueva de la página o de la carta tiene que quedar cubierta por las pausas de
  `.con-dialogo` y `.dia--reproduciendo`.
- **Por qué:** el video del día 2 se trababa en el celu (2026-12-03).
- **Dónde está bien:** `marcarDialogos` y `ciclo` (cielo) y los eventos
  `play`/`pause` de `videoConMarco` en `sitio/app.js`. Las reglas están antes del
  bloque de `prefers-reduced-motion` en `sitio/estilos.css`.

## Íconos y dibujos SVG: revisarlos en grande antes de mostrarlos

- **Qué cuidar:** un símbolo dibujado a mano se revisa también en grande
  (150 px o más sobre el fondo donde va), no solo en la fila chica de la
  carta. A 40 px no se nota que un hacha parece una azada ni que dos colores
  se encimen. Para mirarlo, inyectar con JS un `<svg><use href="#i-…"/></svg>`
  grande en la página del simulador y después recargar.
- **Por qué:** la primera versión de las hachas, el casco y los escudos del
  día 3 hubo que rehacerla (2026-12-03).
- **Dónde está bien:** `i-escudo`, `i-hacha` e `i-casco` en `sitio/index.html`.

## Escenas con íconos: el tamaño genérico de `svg` no puede pisar al ícono

- **Qué cuidar:** en una escena armada con piezas sueltas, un `icono()` puesto
  directo en la escena es el `<svg>` con su clase. Una regla como
  `.escena svg { width: 100% }` le gana en especificidad a `.pieza { width: 38px }`
  y lo agranda a toda la escena. La regla genérica va solo para el `svg` que
  está dentro de un envoltorio (`.escena span > svg`).
- **Por qué:** en el recuadro lofi del día 5 los libros y la lámpara salieron
  del tamaño de la escena (2026-12-05).
- **Dónde está bien:** `.lofi-escena span > svg` en `sitio/estilos.css`.
- **Para mirarlas en grande:** la carta es un `<dialog>` en la capa superior;
  un `div` fijo agregado al `body` queda detrás. Agregarlo adentro de
  `dialog[open]`.

## Al editar atributos con reemplazo de texto, no comerse el espacio

- **Qué cuidar:** si el texto que se reemplaza termina en un espacio
  (`<symbol id="x" `), el texto nuevo también tiene que terminar en uno. Si
  no, queda `id="x"viewBox=…`: el navegador lo tolera, pero es HTML inválido.
- **Por qué:** pasó con `i-play` e `i-flecha` y se corrigió el 2026-12-03.

## Videos del celu: convertir a 720p y sacarles los metadatos

- **Qué cuidar:** un .MOV del iPhone trae la ubicación GPS exacta, el modelo
  y la fecha en los metadatos. Convertirlo con ffmpeg sacando todo:
  `-map 0:v:0 -map 0:a:0 -map_metadata -1 -vf scale=720:-2 -c:v libx264
  -crf 24 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags
  +faststart`. Las fotos, con `-map_metadata -1`. Después revisar con
  ffprobe que no quede ningún tag de ubicación.
- **Por qué:** el video del día 4 traía `com.apple.quicktime.location`
  (2026-12-04). En 720p pasó de 19,8 MB a 2,9 MB.
- **Dónde está bien:** ffmpeg está instalado con winget (Gyan.FFmpeg); si la
  shell no lo encuentra, está en
  `%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin`.

## La captura del panel en tamaño celu puede salir en blanco

- **Qué cuidar:** con `resize_window` en mobile, la captura puede mostrar
  polaroids vacías o la carta cortada aunque las fotos estén cargadas. Antes
  de tocar código, medir en el DOM (`complete`, `naturalWidth`, rectángulos)
  y comparar con una captura en escritorio.
- **Por qué:** falsa alarma con la pila del día 4 (2026-12-04).
- **Dónde está bien:** no aplica al código; es un cuidado de la verificación.

## Letras sueltas en spans: el navegador igual arma ligaduras

- **Qué cuidar:** partir un texto en un span por letra (máquina de escribir,
  letras que emergen) no impide que Chrome arme ligaduras entre spans vecinos.
  En Pixelify Sans la "fi" se dibuja mal ("fin" se leía "An"). Apagarlas con
  `font-variant-ligatures: none` en cada elemento, no solo en el contenedor:
  un atajo `font:` en un hijo las vuelve a `normal`.
- **Por qué:** caja de diálogo del día 6 (2026-12-08). La primera versión puso
  la regla en el contenedor y `.dr-texto { font: … }` la pisaba.
- **Dónde está bien:** regla con `!important` al final de la sección
  DELTARUNE en `sitio/estilos.css`.

## Símbolos SVG: un id repetido muestra el dibujo equivocado

- **Qué cuidar:** todos los `<symbol>` viven en el mismo `index.html`. Si un
  id nuevo ya existe (`i-hacha` del día vikingo), `<use>` muestra el primero
  sin ningún error. Antes de sumar símbolos:
  `grep -o 'id="[^"]*"' sitio/index.html | sort | uniq -d` tiene que salir vacío.
- **Por qué:** el hacha pixelada de Susie salía como el hacha vikinga
  (2026-12-08). Se vio recién al revisar los dibujos en grande.
- **Dónde está bien:** `i-hacha-dr` en `sitio/index.html`.

## Con el panel del navegador oculto, las animaciones no avanzan

- **Qué cuidar:** si `tabs_context` dice que el panel está oculto, las
  animaciones CSS quedan en su primer cuadro (`currentTime` 0) y las imágenes
  `loading="lazy"` no cargan: la carta mide 35 px y la foto 2 px. No es un
  bug. Mostrar el panel, o para medir el diseño final terminar las
  animaciones finitas con `document.getAnimations()` y `a.finish()`.
- **Por qué:** falsa alarma en la verificación del día 6 (2026-12-08).
- **Dónde está bien:** no aplica al código; es un cuidado de la verificación.

## Muchos elementos animados con `filter`: se repintan en cada cuadro

- **Qué cuidar:** una sombra `filter: drop-shadow` en un elemento que anima
  `transform` u `opacity` obliga a repintarlo en cada cuadro. Con las 25 o
  más estrellas que titilan a la vez, eso tiraba la página principal a
  ~65 cuadros por segundo en 1920x1080. Para muchos elementos chicos que
  laten: sin `filter` y con `will-change: transform, opacity`. Lo mismo en
  el lienzo del cielo: nada de armar textos de color, caminos o degradés por
  elemento y por cuadro.
- **Por qué:** "se laguea mucho en la pc" (2026-12-08). Medido con un bucle
  de `requestAnimationFrame` en 1920x1080, pausando una cosa por vez: el día 6
  iba a 120; el cielo y las estrellas, a 61-67. Después: 101-116.
- **Dónde está bien:** `.estrella--bloqueada .estrella-forma` en
  `sitio/estilos.css` y `pintar` en `cielo()` de `sitio/app.js`.

## Un audio que suena al tocar: el `play()` va en el mismo toque

- **Qué cuidar:** el celu (sobre todo el iPhone) bloquea un `play()` que se
  llama después de una descarga (`fetch(...).then(...)`). El archivo tiene que
  tener una dirección conocida antes del toque. Además, en el iPhone el
  volumen no se puede bajar desde la página: siempre terminar con `pause()`. Si
  el audio es largo, pausarlo cuando la página queda oculta.
- **Por qué:** se diseñó así la canción del día 7 (2026-12-30, DEC-009).
- **Dónde está bien:** `empezarMusica` y `cortarMusica` en `sitio/app.js`.

## Textos personales: en `dia.json`, nunca en `app.js` ni en los tests

- **Qué cuidar:** el repo es público. Nombres, frases y fechas de Franco y Noe
  van en el contenido cifrado; el código y los tests usan ejemplos inventados.
- **Por qué:** el tablero y la formación del día 7 llevan nombres de la familia
  (2026-12-30).
- **Dónde está bien:** `decorarEstadio` y `formacion` en `sitio/app.js`.

## Una estrella con un símbolo derecho (cruz, letra) no puede girar

- **Qué cuidar:** la estrella lista para abrir gira (`girar`), la abierta se
  inclina (`centellear`) y la de la ceremonia rota al cargarse (`cer-carga`). Si el
  tema dibuja algo que tiene un arriba, hay que cambiar las tres animaciones.
- **Por qué:** la cruz del día 8 salía acostada en el cielo (2026-12-30).
- **Dónde está bien:** `.estrella--lujan .estrella-forma` y `luj-carga` en
  `sitio/estilos.css`.

## Un dibujo que gira ensancha la carta

- **Qué cuidar:** un `svg` cuadrado que gira ocupa hasta 1,41 veces su lado, y
  la carta pasa a desplazarse de costado. Va adentro de un envoltorio con
  `overflow: hidden`. Medir `scrollWidth` contra `clientWidth` de `.carta-cuerpo`.
- **Por qué:** el rosetón del día 8 daba 440 px en 360 (2026-12-30).
- **Dónde está bien:** `.luj-roseton` en `sitio/estilos.css`.

## Lo que entra de costado ensancha la carta aunque no se vea

- **Qué cuidar:** un elemento con `opacity: 0` corrido con `translateX` hacia la
  derecha igual suma al ancho y la carta se desplaza de costado hasta que
  aparece. Que entre desde abajo (`translateY`). Medir `scrollWidth` contra
  `clientWidth` recién abierta la carta, antes de bajar: después ya no se nota.
- **Por qué:** las fotos del hilo del día 9 daban 368 px en 345 (2026-12-30).
- **Dónde está bien:** `.hil-foto` en `sitio/estilos.css`.

## Una grilla con alto fijo y dibujos adentro: filas `minmax(0, 1fr)`

- **Qué cuidar:** con `1fr` solo, el alto del SVG estira la primera fila y la
  segunda queda cortada por el `overflow: hidden`.
- **Por qué:** las piezas de sushi del día 9 (2026-12-30).
- **Dónde está bien:** `.sus-tabla` en `sitio/estilos.css`.

## Mostrarle un día a Franco cuando está en el celu

- **Qué cuidar:** desde el celu no llega a `localhost`. Mandarle un HTML único: el
  CSS y los scripts adentro, `fetch` reemplazado por los JSON del día y las fotos
  como `data:` (achicadas a 1000 px). Guardarlo en `contenido/vistas/`, que no se
  sube, y probarlo abierto como `file://`.
- **Por qué:** así revisó la estrella 9 (2026-12-30).
