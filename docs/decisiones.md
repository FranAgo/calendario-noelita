# Registro de decisiones

Por qué se decidió lo que se decidió, una decisión por entrada (formato
ADR). Datos del proyecto que mantiene la skill `hpaul-decision-log` (ahí
están el formato y cuándo consultar o agregar).

Una decisión aceptada no se edita: si cambia, se agrega una nueva que la
reemplaza y la vieja pasa a `Reemplazada por DEC-XXX`.

---

## DEC-001 — Contenido cifrado en el repo y publicación diaria por GitHub Actions
- Fecha: 2026-11-30
- Estado: Aceptada
- Contexto: Franco eligió GitHub Pages para publicar. En la cuenta gratis Pages necesita un repo público, así que todo lo que se suba se puede leer, y una página estática que traiga el contenido de los 30 días deja ver los días futuros mirando el código.
- Opciones consideradas: (1) contenido en claro y trabar las puertas solo en la página (se puede espiar); (2) subir cada día a mano a la medianoche (depende de que Franco esté despierto y con la PC); (3) contenido cifrado en el repo (`cifrado/`), con la clave como secreto de GitHub, y una Action que a la medianoche de Argentina descifra y publica solo los días que ya tocan.
- Decisión: opción 3. Además, en el sitio publicado no existe ningún archivo de un día futuro (no solo está escondido).
- Motivo: es la única que impide espiar sin depender de una tarea manual cada noche. El test `construir.test.js` comprueba que nada de un día futuro llega a `_site`.
- Reabrir si: el repo pasa a privado con un plan que permita Pages privado, o la Action programada demora tanto que la puerta del día no aparece a tiempo.

## DEC-002 — Puertas en orden mezclado, la 30 al final
- Fecha: 2026-11-30
- Estado: Reemplazada por DEC-003
- Contexto: en los calendarios de adviento tradicionales las puertas están desordenadas, y encontrar la del día es parte del juego.
- Opciones consideradas: (1) orden 1 a 30; (2) orden mezclado fijo.
- Decisión: opción 2, con la puerta del día resaltada ("hoy", con un latido suave) y la 30 en la última posición, dorada.
- Motivo: más parecido a un calendario de verdad, y resaltar la de hoy evita que buscarla sea molesto en el celu.
- Reabrir si: a Noelia le cuesta encontrar la puerta del día. Se cambia con la constante `ORDEN` de `sitio/app.js`.

## DEC-003 — Rediseño: constelación con forma de corazón en un cielo nocturno
- Fecha: 2026-11-30
- Estado: Aceptada
- Contexto: Franco vio la primera versión (grilla de puertas color crema y bordó) y pidió un rediseño total "más mágico, más hermoso, con animaciones y efectos". Le parecían feas las puertas abiertas con un corazón y el número.
- Opciones consideradas: (1) mantener la grilla y sumarle efectos; (2) sobres con sello de lacre; (3) una constelación: cada día es una estrella sobre el contorno de un corazón, con la 30 en el centro.
- Decisión: opción 3. Las estrellas van en orden (la 1 sube por la izquierda, la 15 queda en el hueco de arriba y la 29 baja por la derecha). Las abiertas quedan color crema y se unen con líneas. Al abrir la 30, el corazón se enciende. Fondo: cielo con estrellas que titilan y alguna fugaz. Cada día se muestra en una carta de papel crema que sale de la estrella.
- Motivo: la constelación cuenta el mes entero en un solo dibujo que se completa de a poco, y el corazón recién se ve terminado el día del aniversario. Reemplaza el orden mezclado de DEC-002: acá el orden es lo que dibuja la forma.
- Detalle: las tipografías (Cormorant Garamond y Parisienne) se cargan desde Google Fonts, así que el navegador de quien abre la página le pide archivos a Google. Si no cargan, se usan Georgia y una cursiva del sistema.
- Reabrir si: en un celular real cuesta tocar la estrella justa (las vecinas quedan a ~30px y el área táctil es de 32px).

## DEC-004 — Sonido sintetizado en el navegador, no un archivo de audio
- Fecha: 2026-11-30
- Estado: Aceptada
- Contexto: Franco pidió un sonido "no genérico, lindo" al abrir una estrella.
- Opciones consideradas: (1) un efecto de sonido bajado de un banco de sonidos (licencia a revisar, archivo de un tercero en un repo público); (2) un archivo propio grabado (no había); (3) campanitas armadas en el momento con Web Audio (osciladores con parciales de campana y reverberación generada).
- Decisión: opción 3. Suenan dos notas al llamar a la estrella, una varita y un acorde con lluvia de campanitas al abrir, y una campanita doble al reabrir.
- Motivo: no depende de archivos de terceros ni de licencias, no suma peso a la página y se puede afinar desde el código.
- Reabrir si: en el celu real suena pobre o metálico, o si Franco consigue un sonido propio que prefiera.

## DEC-005 — Varias fotos en pila y videos con reproductor propio (telón o polaroid)
- Fecha: 2026-12-03
- Estado: Aceptada
- Contexto: a Franco no le gustaba ver varias fotos una debajo de la otra ("rompe el esquema" de fotos y después su texto), ni el video con los controles del navegador ("puesto de manera bruta").
- Opciones consideradas (mockups locales): para fotos, carrusel, abanico, mosaico o pila; para el video, polaroid, telón de teatro, video dentro de la pila o rollo de película.
- Decisión: fotos en pila (bloque `pila`) y videos con reproductor propio: polaroid por defecto y telón (`"marco": "telon"`) cuando el momento lo pide, como el concierto del día 2.
- Motivo: la pila mantiene el estilo de polaroids y el juego de ir descubriendo; el telón le da al video un momento de entrada en vez de una barra gris.
- Reabrir si: en el celu real la pila confunde (no se entiende que se toca) o el video con telón tarda en arrancar con datos móviles.

## DEC-006 — Marco "tabla" para videos que no son un show
- Fecha: 2026-12-04
- Estado: Aceptada
- Contexto: para el video del sushi (día 4) Franco no quería cortinas: "no es un show", es una cena.
- Opciones consideradas (mockup local): tabla de pizarra con palitos y makis, caja de delivery con tapa que se levanta, polaroid con makis que se asoman, cinta de sushi que pasa abajo del video.
- Decisión: tabla de pizarra (`"marco": "tabla"`). Nada se abre ni se anima: se toca y arranca.
- Motivo: es la más tranquila, se parece a la tabla real de la foto y no compite con el video en el celu.
- Reabrir si: otro video de comida pide algo distinto, o en el celu la tabla queda angosta para un video horizontal.

## DEC-007 — Una foto sola se armoniza con su recuadro
- Fecha: 2026-12-05
- Estado: Aceptada
- Contexto: en el día 5, la foto de Noe estudiando iba como polaroid blanca suelta antes del recuadro lofi y Franco sintió que estaba "puesta de forma bruta".
- Opciones consideradas: dejar la polaroid; darle a la foto suelta un marco del color del recuadro; meter la foto adentro del recuadro, arriba de la escena.
- Decisión: meterla adentro del recuadro (`"foto"` en el texto lofi) y, como regla, que toda foto sola que acompaña a un recuadro con estilo se integre a él o lleve un marco de su mismo tema. Las fotos de varias van en pila, que ya tiene su propio marco.
- Motivo: a Franco le gustó cómo quedó; la foto, la escena y el texto se leen como un solo momento.
- Reabrir si: una foto sola pide verse grande y limpia (por ejemplo, la del aniversario) y el recuadro la achica o la tapa.

## DEC-008 — Un tema para todo el día, publicado en el índice
- Fecha: 2026-12-08
- Estado: Aceptada
- Contexto: para el día 6, Franco pidió el estilo de DELTARUNE en toda la experiencia: la estrella en el cielo, la ceremonia, la carta y las fotos. Hasta ahora cada estilo vivía en un bloque de la carta, y la página no sabe nada de un día hasta que lo abre.
- Opciones consideradas: tematizar solo la carta (lo que ya se podía, con estilos de bloque); pedir el `dia.json` antes de dibujar el cielo (una descarga por día publicado en cada visita); sumar un campo `"tema"` al día y que la Action lo copie en `indice.json`, solo para los días que ya tocan.
- Decisión: `"tema"` en el día, validado contra una lista (`TEMAS` en `scripts/lib/contenido.js` y en `sitio/app.js`), copiado a `indice.json` como `temas: { "6": "deltarune" }`.
- Motivo: la estrella y la ceremonia se pueden tematizar antes de abrir, sin descargas de más. Lo que se publica es solo el nombre del tema de un día que ya se publicó, así que no adelanta nada. La lista cerrada evita que un valor raro termine en un nombre de clase.
- Reabrir si: un tema necesita más datos antes de abrir que un nombre (por ejemplo, colores propios por día).

## DEC-009 — La canción de la ceremonia va con nombre fijo y los textos, en el día
- Fecha: 2026-12-30
- Estado: Aceptada
- Contexto: en el día 7 una canción suena desde que se toca la estrella hasta "Abrir", y un tablero muestra frases y nombres propios. El celu solo deja arrancar un audio en el mismo toque, y el repo es público.
- Opciones consideradas: leer el nombre del mp3 de `dia.json` (llega después del toque y el celu puede bloquearlo); publicarlo en `indice.json`; usar un nombre fijo. Para las frases: escribirlas en `app.js` o en `dia.json`.
- Decisión: nombre fijo, `ceremonia.mp3`, exigido por el validador en el tema mundial. Las frases, el nombre de la canción y los nombres de la familia van en `dia.json`.
- Motivo: la canción arranca siempre en el toque, y nada personal queda en claro en el repo antes de publicarse.
- Reabrir si: otro tema quiere su propia canción (el mecanismo sirve igual) o más de una.

## DEC-011 — Un día se puede cerrar sin la clave, con una clave pública
- Fecha: 2026-12-30
- Estado: Propuesta (falta el OK de Franco para publicarla)
- Contexto: Franco estaba fuera de su casa y quería cargar días desde una sesión en la nube. La clave está solo en su PC y como secreto de la Action, y el repo es público.
- Opciones consideradas: esperar a la PC; cargar la clave en el entorno de la nube (queda en texto plano fuera de la PC); hacer que la Action muestre una clave pública derivada de la clave, con la que se cierra pero no se abre.
- Decisión: clave pública (X25519 derivada con HKDF, AES-256-GCM por día). Formato `CAL2`, que convive con `CAL1`: lo ya cifrado no cambia.
- Motivo: la clave no sale de donde está, y no hace falta volver a cifrar nada. Quien puede escribir en el repo podría cerrar un día falso, pero también podría cambiar la página: no abre un riesgo nuevo.
- Reabrir si: se cambia la clave (hay que actualizar `cifrado/clave-publica.txt`).
