# Sistema de diseño — Calendario de Adviento

Lo mantiene Jay. Concepto en DEC-003: constelación con forma de corazón en un
cielo nocturno. Lo que este archivo no cubre lo decide `hjay-identidad-visual`.

## Colores (`sitio/estilos.css`, `:root`)

| Nombre | Valor | Uso |
|---|---|---|
| noche / noche-media / ciruela | `#070920` / `#14123a` / `#2b1540` | degradé del cielo, de arriba hacia abajo |
| oro | `#ffd77a` | estrella lista para abrir, "Noelita", pista, foco |
| crema | `#fff1d6` | estrella ya abierta, texto sobre el cielo |
| lavanda | `#cfc8f0` | textos secundarios sobre el cielo |
| papel | `#fbf4e6` | carta del día |
| tinta | `#2c1a1c` | texto en la carta |
| vino | `#8e1b2c` | sello de la carta, botón de enlace, "Vale por" |

## Tipografía

- Títulos y textos de la carta: Cormorant Garamond (Google Fonts), con Georgia como respaldo.
- "Noelita": Parisienne, con degradé dorado.
- Etiquetas chicas (fecha de la carta, pista): sans del sistema, en mayúsculas y con espaciado.
- Tema DELTARUNE: Pixelify Sans para todo el texto (sin ligaduras: su "fi" se dibuja mal), Silkscreen para el `*` de cada renglón y Cinzel 700 solo para la palabra DELTARUNE (Metamorphous se descartó: su "U" se lee como "V").

## Estados de una estrella

| Estado | Cómo se ve |
|---|---|
| Bloqueada | estrella lavanda de 13px que titila; número tenue |
| En camino (ya toca, todavía no se publicó) | estrella dorada tenue de 15px que titila rápido |
| Lista para abrir | estrella dorada de 34px que gira despacio, con halo que respira; la de hoy mide 40px y suelta ondas |
| Abierta | estrella crema de 22px que centellea suave; se une a sus vecinas abiertas |
| La 30 | en el centro; bloqueada lleva un anillo que respira, lista mide 62px con ondas, y abierta enciende el relleno del corazón |

## Uniones y corazón

- Cada unión entre dos estrellas abiertas tiene tres capas: un halo dorado ancho y difuso, un hilo crema brillante y un brillo blanco que se enciende y apaga cada tanto, sin moverse. Franco descartó cualquier punto que recorra la línea ("la bolita girando").
- El corazón se marca con guías tenues de estrella a estrella, que aparecen con cada estrella al entrar. No hay una curva dibujada aparte: a Franco le parecía "muy bruto". El resplandor interior aparece cuando ya se encendieron todas y se enciende entero al abrir la 30.
- En la punta de abajo hay un destello decorativo (no es un día): la 29 baja hasta él y de ahí sube la 1, así el corazón cierra en punta. Se ilumina cuando la 1 y la 29 están abiertas.
- La 30 late pero no gira, para que se vea siempre derecha.

## Al abrir la página

"Noelita" se escribe de izquierda a derecha. Después las estrellas se encienden en orden, de la 1 a la 30 (90ms entre una y otra, con un destello cada una). Cada unión se dibuja detrás de su estrella.

## Primera apertura de una estrella (ceremonia)

La primera vez que se toca una estrella lista para abrir, no se abre directo:
1. El cielo se oscurece, y la estrella viaja desde su lugar al centro y crece a 156px (184px la 30). Tiene rayos que giran, un halo que respira y tres puntitos en órbita.
2. Arriba dice "Estrella N · fecha" y abajo aparece el botón "Abrir", con un anillo que late. Arriba a la derecha hay una × para volver sin abrir (también Escape).
3. Al tocar "Abrir" (o la estrella), la estrella se carga: crece, gira y se comprime. A los 480ms estalla: un destello que cubre toda la pantalla, dos ondas (dorada y lavanda), una nebulosa violeta, rosa y dorada, fugaces que salen del centro y otras que cruzan el cielo, y chispas doradas, lavanda, rosas y blancas.
4. La carta sale del brillo y la ceremonia se apaga detrás.

Las que ya se abrieron vuelven a abrir directo. Con movimiento reducido no hay ceremonia.

## La carta del día

- Fecha en una cinta dorada con dos estrellitas que titilan y un reflejo; debajo del título, una etiqueta opcional en Parisienne bordó.
- Efectos de texto: dorado con destellos (`*...*`), corazón que late lento y suelta corazoncitos (`~...~`), recuadro navideño (verde con borde de bastón, guirnalda y nieve) y recuadro misterioso (noche violeta, letras que salen de la niebla, estrellitas, fugaz y brillo que respira).
- Recuadro de velas: panel marrón cálido, dos columnas de velas a los costados del texto y una fila abajo; cada llama titila a su ritmo con un halo que respira. Lo marcado con `~...~` sale rosa y una flecha dorada de enamorado lo cruza cada tanto.
- Videos con reproductor propio: se tocan para play y pausa, con un botón dorado que late y una línea dorada finita que avanza (nada de la barra gris del navegador). Marco polaroid por defecto ("Tocá para verlo" en Parisienne) o telón de teatro (`"marco": "telon"`): escenario bordó con cenefa, dos telones que se abren al darle play y lucecitas abajo. Franco eligió el telón entre polaroid, telón, video dentro de la pila y rollo de película.
- Recuadro vikingo: tablón de madera con remaches en las esquinas; arriba, escudos redondos de tablas con un remolino bordó pintado, borde de cuero con remaches y umbo de acero, que se mecen; dos pares de hachas barbudas cruzadas (mango de madera con empuñadura, hoja de acero con filo brillante) que dan hachazos; y un casco de acero liso con banda remachada, nasal y cuernos, que cabecea; abajo, una cuerda trenzada. El brillo `*...*` va en dorado claro para que se lea sobre la madera.
- Recuadro lofi: panel violeta noche; si lleva `foto`, va primero, con bordes redondeados, un tinte violeta suave, viñeta y un fundido hacia abajo que la une con la escena; después, una escena de estudio (escena original, no el personaje de Lofi Girl): ventana con cielo de atardecer, luna, ciudad y lluvia que cae; lámpara de brazo con luz cálida que respira; compu con renglones que suben; libros, un mate con la yerba en montañita de un lado y la bombilla clavada del otro (metida adentro, el borde de la virola la tapa), con vapor, y un termo negro; dos personas de espaldas (ella pelo largo y auriculares vincha blancos, él pelo corto y auriculares tipo AirPods) que cabecean a destiempo y cada 10 s se inclinan una hacia la otra; notas que salen de los auriculares. Abajo, barrita "The Strokes para estudiar con ganas" con ecualizador y una barra de avance corta (24 px, para que el texto entre entero en el celu). El brillo `*...*` va en durazno y rosa.
- Recuadro patrio: panel blanco con franjas celestes (#74acdf) arriba y abajo; en la franja de arriba, el sol de mayo (16 rayos rectos y 16 flamígeros alternados que giran despacio, cara aparte que late y no gira) entre dos escarapelas hechas con CSS (pliegues celestes, anillo blanco, centro celeste, dos cintas con punta en V) que se balancean; papelitos celestes y dorados caen detrás del texto, que va en azul oscuro. El brillo `*...*` va en celeste con un reflejo dorado.
- Pila con marco patrio: guirnalda de banderines celestes y blancos arriba, que se mecen a destiempo, y dos escarapelas prendidas en las esquinas de las fotos (sin bloquear el toque).
- **Regla: una foto sola se armoniza.** Si un momento tiene una sola foto junto a un recuadro con estilo, no va como polaroid blanca suelta: se integra al recuadro (como `"foto"` en el lofi) o lleva un marco del mismo tema. Si el estilo todavía no acepta foto, se le suma (DEC-007).
- Dibujos sueltos (bloque `dibujo`) sin marco de polaroid.
- Varias fotos juntas van en una pila (bloque `pila`): polaroids apiladas y torcidas (hasta tres a la vista). Al tocar, la de arriba sale volando hacia la derecha y vuelve abajo de todo, con un "Tocá para ver la siguiente · 1 / 3" debajo. Franco la eligió entre cuatro opciones (carrusel, abanico, mosaico y pila) porque mantiene el estilo de polaroids y el juego de ir descubriendo.
- En la ceremonia, "Estrella N" grande en cursiva dorada y la fecha en la misma cinta dorada.

## Sonido

Campanitas de cristal sintetizadas con Web Audio y reverberación larga: dos notas al llamar a la estrella, una varita que sube y un acorde con lluvia de campanitas al abrir, y una campanita doble al reabrir.

## Fondo

Estrellas que titilan, una fugaz cada 3,5 a 9,5 segundos y luciérnagas doradas que flotan y parpadean.

## Movimiento

- Todo lo decorativo se apaga con `prefers-reduced-motion`.
- Las transiciones de interfaz duran entre 180 y 220ms. Las animaciones mágicas (la carta que sale de la estrella, las chispas, la línea que se traza) duran entre 400ms y 1,3s.
- Solo se anima `transform` y `opacity`, salvo el tamaño de la estrella cuando cambia de estado.

## Disposición

- La forma del corazón está en `MITAD` (`sitio/app.js`): tres curvas Bézier para la mitad izquierda (costado, lóbulo y hueco) y la derecha como espejo. Lóbulos casi circulares, costados que se abren antes de bajar a la punta y un hueco suave arriba. Reemplazó a la fórmula paramétrica clásica, que dejaba los lóbulos achatados, el hueco muy hondo y los costados rectos.
- Las 29 estrellas van sobre el contorno a igual distancia (30px entre vecinas en un celu de 375px). La punta de abajo queda libre, con su destello, y la 15 cae en el hueco de arriba. La 30 va en el centro.
- La constelación ocupa hasta 560px de ancho y se achica según la altura de la pantalla, para que en escritorio entre todo sin scroll.

## Tema de un día: DELTARUNE (día 6)

Homenaje al juego con dibujos propios (no son sprites del juego), activado con `"tema": "deltarune"` en el día.
- Colores: negro, cuadrícula violeta (`#7c4ad6` con transparencia), borde crema `#ece0b4`, amarillo `#ffd23a` para lo elegido y la fecha, sombra violeta `#3b2a8c`. Equipo: Kris celeste `#6fd8f5`, Susie magenta `#e04bb0`, Ralsei verde `#4fd36b`. Punto de guardado: blanco `#f4f4fa` con contorno gris azulado `#8d9ac6` (de ahí salen también el brillo, las ondas y los píxeles del estallido).
- Bordes rectos (radio 0) y movimiento a saltos (`steps()`), como un juego de 8 bits.
- Estrella del cielo: punto de guardado pixelado en dos cuadros que se alternan (`i-guardado`, estrella de cuatro puntas, y `i-guardado-b`, destello en X), con tres destellos cuadrados y ondas cuadradas si es la del día. Los cuadros los eligió Franco con dos imágenes de referencia.
- Ceremonia: fondo negro con cuadrícula que se desplaza; arriba de todo, el emblema en blanco (círculo entre dos alas de cuatro plumas en gota, con una línea negra fina entre pluma y pluma, y abajo dos triángulos hacia arriba y uno hacia abajo), que se achica con el alto de la pantalla y no se muestra por debajo de 560 px; "ESTRELLA N" pixelada; una línea "(Una estrella brilla en la oscuridad. Te llena de DETERMINACIÓN.)" que se escribe sola; "ABRIR" amarillo con el corazón-alma de cursor. Al abrir: brillo a saltos, destello blanco cuadrado, ondas cuadradas, píxeles amarillos, blancos y naranjas, y el cartel "Guardaste este recuerdo." antes de la carta. Sonido de onda cuadrada (llamada de dos notas, arpegio de guardado, bip por letra).
- Carta: negra con cuadrícula tenue, borde crema y contorno violeta, sello con el corazón-alma, título pixelado.
- Recuadro de texto: pantalla (la foto) con corona y copa de líquido verde que brinda; barra del equipo (espada rosada de hoja ancha con empuñadura bordó, hacha gris de cabeza en abanico con filo curvo turquesa, anteojos redondos verdes de Ralsei) con vida que se llena; caja de diálogo con borde doble y adornos en las esquinas. Tocar la caja completa el texto.
- Pila: ciudad cibernética de noche con ventanas que titilan y una línea turquesa; fotos con marco negro; al pasar, la de arriba sale a la izquierda a saltos con un destello blanco y suena el sonido que eligió Franco (`"sonido"` de la pila del día 6).
- Un texto sin estilo dentro de la carta DELTARUNE va en la letra normal de la carta (Cormorant), en blanco.

## Tema de un día: mundial (día 7)

Noche de estadio, activado con `"tema": "mundial"`.
- Colores: celeste `#74acdf`, celeste claro `#a9d1f2`, blanco, azul `#1f3f73` (textos y borde de la camiseta), sol `#f6b40e`, noche `#143057` a `#040815`. Letra: Bebas Neue en el botón, el tablero, las figuritas y la formación; "Estrella N" y el texto siguen en Cormorant.
- Estrella del cielo: cinco puntas con la bandera, borde dorado y el sol de mayo; halo y ondas celestes. Mismos tamaños que las demás (34 px, 40 px la de hoy); Franco pidió que no fuera más grande.
- Ceremonia: dos reflectores que barren, tribuna con flashes, banderas (se ocultan por debajo de 700 px de alto), papelitos y una pelota que orbita la estrella. Arriba, tres estrellas doradas y una cuarta punteada que se llena con la bandera al abrir. Abajo, el tablero de luces con las frases del día y "Sonando: …" con botón de silencio.
- Al abrir: la canción baja en medio segundo, destello celeste y confeti celeste, blanco y dorado en un lienzo que pasa a la carta y sigue cayendo por delante.
- Carta: papel de siempre, título azul, fecha en cinta celeste y blanca, sello con la pelota.
- Recuadro de texto: camiseta (bastones, cuello, tres estrellas, el 10 tenue). Pila: figuritas con número y banda celeste y blanca con "ARG". Formación: cancha con un círculo a bastones por persona; la capitana lleva un aro dorado.

## Tema de un día: lujan (día 8)

La basílica de noche, activado con `"tema": "lujan"`.

- Colores: manto `#1c4c9a` y hondo `#0e2350`, oro `#e8b33a`, claro `#ffe08a`; los
  vitrales suman rojo, verde, violeta y naranja. Títulos en Cinzel 700.
- La cruz de la estrella nunca gira ni se inclina: solo late.
- Ceremonia: la basílica ocupa el 61% de abajo (hasta 640 px) y la estrella queda
  entre las torres. Al abrir, campanas graves y una bandada de palomas.
- Piezas: texto `lujan` (manto, con portal que se abre si lleva foto o la Virgen si
  no), pila `lujan` (vitral con rosetón detrás) y texto `taller` (escena del auto).
- Dibujos propios en `sitio/index.html`.

## Tema de un día: amor (día 9)

Noche rosada, activado con `"tema": "amor"`. Franco pidió que nada fuera reciclado de
otros días y que la frase final fuera lo que más destaca.

- Colores: rosa `#ff9dbb`, frutilla `#ee3f6f`, bordó `#a90f3d`, hilo `#cf1f45`, título
  `#97183c`, noche `#7a2148` a `#12061a`, papel `#fdf1ef` a `#f8dfe0`.
- La estrella es un corazón con un destello adentro: late, nunca gira. En la
  ceremonia suben corazones por detrás del título y del botón.
- Sushi: panel petróleo con olas japonesas (seigaiha), tabla de pizarra con borde de
  madera y seis piezas dibujadas; al final, cartel rojo entre dos faroles.
- Calculadora: cuerpo claro, pantalla verde de LCD con la foto, tecla elegida en
  frutilla y el igual en azul. Teclas de 48 px de alto.
- Apunte: hoja cuadriculada con margen rojo, letra Caveat, fibrón amarillo y sello.
- Hilo rojo: fotos con costura punteada, alternadas a izquierda y derecha, y un hilo
  con un rulo entre una y otra que se dibuja al bajar.
- Frase final: corazón que se llena con dos olas en 2,3 s, la palabra adentro en
  Parisienne y un estallido de corazoncitos. Tocarlo lo repite.
