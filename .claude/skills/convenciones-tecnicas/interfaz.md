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
