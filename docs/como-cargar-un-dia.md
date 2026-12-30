# Cómo cargar el contenido de un día

1. Crear la carpeta `contenido/dia-NN/` (por ejemplo `contenido/dia-07/`). Esa
   carpeta **no se sube nunca** al repo (está en `.gitignore`).
2. Adentro, un `dia.json` y los archivos que use (fotos, audio, video). Nombres
   sin espacios ni tildes: `foto1.jpg`, `nota-de-voz.m4a`.
3. Ver cómo queda: `npm run vista` y abrir http://localhost:8190.
4. Cifrar: `npm run cifrar`. Valida todo y deja `cifrado/dia-NN.bin`.
5. Commit y push de `cifrado/`. La medianoche de ese día (hora de Argentina),
   la Action publica la puerta sola.

## Formato de `dia.json`

```json
{
  "titulo": "Título de la puerta",
  "bloques": [
    { "tipo": "texto",  "texto": "Una nota. Los saltos de línea\nse respetan." },
    { "tipo": "foto",   "archivo": "foto1.jpg", "pie": "Opcional" },
    { "tipo": "pila",   "fotos": [{ "archivo": "a.jpg" }, { "archivo": "b.jpg", "pie": "Opcional" }] },
    { "tipo": "dibujo", "archivo": "adorno.svg", "pie": "Opcional (sin marco de foto)" },
    { "tipo": "cupon",  "texto": "Un desayuno en la cama" },
    { "tipo": "enlace", "texto": "Escuchala", "url": "https://open.spotify.com/..." },
    { "tipo": "audio",  "archivo": "nota.m4a", "pie": "Opcional" },
    { "tipo": "video",  "archivo": "video.mp4", "marco": "telon", "pie": "Opcional" }
  ]
}
```

En un bloque de texto, lo que va entre asteriscos brilla (dorado, con destellos):
`"un hermoso *sí*"`. Lo que va entre virgulillas late como un corazón y suelta
corazoncitos: `"un ~hermoso corazón~"`.

`"etiqueta"` (opcional, junto a `"titulo"`) se muestra en letra manuscrita bajo
el título: `"etiqueta": "Nuestro primer mes"`.

Un texto con `"estilo": "misterio"` sale en un recuadro nocturno: las letras
emergen de la niebla y los `...` finales laten.

Un texto puede llevar `"estilo": "navidad"`: panel verde con borde de bastón de
caramelo, guirnalda de luces y nieve que cae (las palabras con `*...*` brillan
en rojo y blanco).

Un texto con `"estilo": "velas"` sale en un panel cálido con velas a los costados
de los renglones y una fila abajo; ahí lo marcado con `~...~` además lo cruza una
flecha de enamorado.

Los videos tienen reproductor propio (se tocan para play y pausa). Van en una
polaroid, salvo que lleven `"marco": "telon"`: un escenario con telón bordó que
se abre al darle play. Usar MP4 en H.264 para que ande en cualquier celu.

Un texto con `"estilo": "vikingo"` sale en un tablón de madera con remaches,
una fila de escudos, hachas cruzadas y un casco con cuernos arriba, y una cuerda
trenzada abajo.

Un texto con `"estilo": "lofi"` sale con una escena de estudio de noche arriba:
dos personas de espaldas con auriculares que cabecean al ritmo y cada tanto se
inclinan una hacia la otra, ventana con lluvia, lámpara, compu, mate con termo y
notas que flotan; abajo, una barrita de "sonando" con ecualizador y el texto.
Puede llevar `"foto": "foto1.jpg"`: la foto va adentro del recuadro, arriba de la
escena, con tinte de noche y un fundido hacia la escena.

Un texto con `"estilo": "patrio"` sale con franjas celestes arriba y abajo como
la bandera, el sol de mayo girando entre dos escarapelas y papelitos celestes y
dorados que caen. Una pila con `"marco": "patrio"` lleva arriba una guirnalda de
banderines que se mecen y dos escarapelas prendidas en las esquinas.

Un día entero puede llevar `"tema": "deltarune"` (junto a `"titulo"`): su estrella
del cielo pasa a ser un punto de guardado pixelado, la ceremonia sale en el mundo
oscuro (cuadrícula, emblema alado, una línea que se escribe sola, "Abrir" con el
corazón de cursor, sonido de 8 bits y el cartel "Guardaste este recuerdo.") y la
carta va negra con bordes rectos y letra pixelada. El tema viaja en el índice
publicado, solo para los días que ya tocan.

Un texto con `"estilo": "deltarune"` sale como en el juego: la foto (opcional,
`"foto"`) como pantalla con la corona y la copa de Queen en la esquina, la barra
del equipo (Kris, Susie y Ralsei con su arma y su vida) y la caja de diálogo, donde
cada renglón (separado con `
`) lleva su `*` y se escribe letra por letra con un
bip. La palabra DELTARUNE sale con letra de logo. Una pila con
`"marco": "deltarune"` lleva detrás una ciudad cibernética de noche y pasa de foto
a saltos, con un destello.

Un día con `"tema": "mundial"` sale como una noche de estadio: estrella con la
bandera, ceremonia con canción y tablero, y confeti celeste y blanco al abrir.
Necesita la canción en un archivo que se llame `ceremonia.mp3` (a 128 kbps, sin
metadatos): suena en loop desde que toca la estrella hasta "Abrir". Junto al
título pueden ir `"cancion": "Nombre"` (hasta 40 letras) y `"tablero": ["…", "…"]`
(1 a 20 frases de hasta 60 letras; lo que va entre `*...*` sale en celeste).

Un texto con `"estilo": "mundial"` sale en una camiseta. Una pila con
`"marco": "mundial"` muestra las fotos como figuritas (el `pie` es el nombre de la
figurita). El bloque `formacion` para a los que estaban en una cancha:
`{ "tipo": "formacion", "titulo": "…", "capitan": "Ana", "lineas": [["Ana", "Beto"], ["Caro"]], "texto": "Opcional" }`
(hasta 5 filas de 5 nombres, de hasta 14 letras).

Un día con `"tema": "lujan"` sale con la basílica de noche: estrella con una
cruz, ceremonia con la basílica iluminada, velas, palomas y campanas, y carta
azul y dorada. Necesita su canción en `ceremonia.mp3` y acepta `"cancion"`, igual
que el mundial (el tablero no).

Un texto con `"estilo": "lujan"` sale sobre el manto azul de la Virgen. Con
`"foto"` (mejor vertical, 3:4) lleva abajo un portal gótico cuyas puertas se abren
solas al llegar. Una pila con `"marco": "lujan"` lleva marcos de vitral. Un texto con
`"estilo": "taller"` muestra un auto roto al costado de la ruta, a él arreglándolo
y a ella mirando preocupada; acepta `"foto"` (sale cuadrada).

Un día con `"tema": "amor"` sale en una noche rosada: la estrella es un corazón que
late, en la ceremonia suben corazones y la carta es rosada. No lleva canción. Sus
piezas (sirven también sin el tema):
- Texto `"estilo": "sushi"` con `"foto"` (obligatoria, sale en 4:3): la foto arranca
  tapada por seis piezas que se comen al tocarlas; al terminar aparece como cartel
  lo que va entre `*...*`.
- Pila `"marco": "calculadora"`: la foto sale en la pantalla (4:3) y se cambia con las
  teclas de su número o con el igual.
- Texto `"estilo": "apunte"`: hoja cuadriculada; `*...*` se resalta con fibrón y
  `~...~` cae como un sello.
- Pila `"marco": "hilo"`: fotos cosidas una abajo de la otra, unidas por un hilo rojo
  que se dibuja al bajar. El hilo termina en el bloque que sigue.
- Texto `"estilo": "amor"`: las palabras llegan de a una (las repetidas, cada vez más
  grandes) y lo que va entre `~...~` (una palabra corta) aparece adentro de un
  corazón que se llena y estalla.

Una pila puede llevar `"sonido": "paso.mp3"`: un audio del día que suena cada vez
que se pasa de foto (solo en esa pila; reemplaza el sonidito de 8 bits del marco
deltarune). Recortarle el silencio del principio, o se siente tarde.

Varias fotos de un mismo momento van en un bloque `pila` (de 2 a 8): se ven
apiladas como polaroids y al tocar pasa la siguiente. Así se mantiene el esquema
de "fotos y después su texto".
Se pueden mezclar fotos horizontales y verticales: cada una queda centrada en la
pila con su propio tamaño.

Los bloques se muestran en el orden en que están. Hay ejemplos en `ejemplo/`.

## Cargar un día desde una máquina sin la clave

En la nube no están `contenido/` ni `.clave`. Se arma `contenido/dia-NN/` ahí y se
cierra con `node scripts/sellar.js NN`, que usa la clave pública de
`cifrado/clave-publica.txt` (la muestra el paso "Clave pública" de la Action). Lo
sellado lo abren solo la Action y la PC de Franco. Después hay que copiar la carpeta
del día a `contenido/` en la PC, que es la copia en claro.

## Cuidados

- **Una foto sola se armoniza:** si va junto a un recuadro con estilo, no se
  carga como bloque `foto` suelto sino adentro del recuadro (`"foto"` en el
  texto) o con un marco del mismo tema. Si el estilo no acepta foto, pedir que
  se le sume.
- **Fotos livianas:** las del celular pesan 3 a 5 MB. Achicarlas a ~1600 px de
  lado (300 a 500 KB) antes de cargarlas, o la puerta tarda en abrir con datos
  móviles.
- **La clave** (`.clave`) es la única forma de abrir lo cifrado. Guardala
  también en tu gestor de contraseñas. Si se pierde, hay que volver a cifrar todo
  desde `contenido/` con una clave nueva y actualizar el secreto en GitHub.
- **Cambiar un día ya publicado:** se edita, se cifra y se hace push. La Action
  vuelve a publicar en un par de minutos.
