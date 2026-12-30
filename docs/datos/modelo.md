# Modelo de datos — Calendario de Adviento

Diccionario chico: solo lo que no se deduce leyendo un dato guardado. Lo
mantiene Gary y se contrasta contra el código en cada cambio de datos
(`hgary-cambio-datos`).

## Dónde vive cada cosa

| Dato | Dónde | Quién lo escribe | Quién lo lee |
|---|---|---|---|
| Contenido en claro de cada día | `contenido/dia-NN/` (solo en la PC de Franco, fuera del repo) | Franco | `scripts/cifrar.js`, `npm run vista` |
| Contenido cifrado | `cifrado/dia-NN.bin` (en el repo). Dos formatos, según los primeros 4 bytes: `CAL1` (con la clave) y `CAL2` (sellado con la clave pública, DEC-011) | `scripts/cifrar.js` (`CAL1`), `scripts/sellar.js` (`CAL2`) | `scripts/construir.js` en la Action y `scripts/cifrar.js` al comparar; los dos pasan por `descifrar`, que acepta ambos |
| Clave pública | `cifrado/clave-publica.txt` (sale de la clave; solo cierra) | A mano, desde el registro de la Action | `scripts/sellar.js` |
| Clave | `.clave` (PC de Franco) y secreto `CALENDARIO_CLAVE` en GitHub | `scripts/nueva-clave.js` | los dos scripts de arriba |
| Índice publicado (`dias`, `temas`) | `_site/dias/indice.json` (generado, solo en Pages) | `scripts/construir.js` | `sitio/app.js` al cargar: `dias` para las estrellas y `temas` para dibujar la del día con su tema antes de abrir (DEC-008). Sin `temas` (índice viejo), todo sale sin tema. |
| Canción, tablero y nombre de la canción de la ceremonia (temas mundial y lujan; el tablero, solo mundial) | `ceremonia.mp3` y los campos `cancion` y `tablero` de `dia.json` | Franco | `sitio/app.js` en la ceremonia. Son opcionales salvo el mp3; los días sin ese tema no los tienen (DEC-009). |
| Puertas ya abiertas | `localStorage` del navegador de Noelia (`calendario-noelita-abiertas`) | `sitio/app.js` | `sitio/app.js` |

## Recuperación

- La única copia en claro es `contenido/` en la PC de Franco. Sin ella, se
  recupera descifrando `cifrado/` con la clave.
- Sin la clave, lo cifrado no se puede abrir. Guardarla también en el gestor de
  contraseñas.
- Si se borra el `localStorage` (otro celu, modo incógnito), las puertas vuelven a
  verse cerradas pero se pueden abrir igual: no se pierde contenido.
