// Genera ejemplo/dia-01..30 con contenido de relleno, para revisar el diseño
// con todos los tipos de bloque. No es el contenido real (ese va en contenido/).
'use strict';

const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..', 'ejemplo');
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio',
  'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

function foto(titulo, tono, ancho = 800, alto = 600) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${tono} 55% 78%)"/>` +
    `<stop offset="1" stop-color="hsl(${tono + 25} 50% 52%)"/></linearGradient></defs>` +
    `<rect width="${ancho}" height="${alto}" fill="url(#g)"/>` +
    `<text x="50%" y="50%" dominant-baseline="middle" font-family="Georgia, serif" font-size="46" text-anchor="middle" fill="#2c1a1c">${titulo}</text></svg>`;
}

const texto = t => ({ tipo: 'texto', texto: t });
const cupon = t => ({ tipo: 'cupon', texto: t });
const enlace = (t, url) => ({ tipo: 'enlace', texto: t, url });
const imagen = (archivo, pie) => ({ tipo: 'foto', archivo, pie });

const dias = {};

// 1 a 12: un mes del primer año por puerta.
MESES.forEach((mes, i) => {
  dias[i + 1] = {
    titulo: mes,
    bloques: [
      texto(`[Ejemplo] Un recuerdo de ${mes.toLowerCase()}: lo que hicimos, dónde estábamos, algo que dijiste y no me olvido.`),
      imagen('foto.svg', `${mes} de 2026`)
    ],
    fotos: { 'foto.svg': foto(`Foto de ${mes.toLowerCase()}`, (i * 29) % 360) }
  };
});

dias[13] = { titulo: 'Lo que me gusta de vos', bloques: [texto('[Ejemplo] Una lista corta:\n— cómo te reís\n— que me mandes audios largos\n— tu cara cuando algo te encanta')] };
dias[14] = { titulo: 'Un vale', bloques: [texto('[Ejemplo] Canjeable cuando quieras.'), cupon('Un desayuno en la cama')] };
dias[15] = { titulo: 'Nuestra canción', bloques: [texto('[Ejemplo] La que sonaba aquella noche.'), enlace('Escucharla', 'https://open.spotify.com/')] };
dias[16] = { titulo: 'Una carta', bloques: [texto('[Ejemplo] Una carta más larga, para ver cómo se lee un texto de varios párrafos en el celular.\n\nSegundo párrafo: acá va algo más personal, con tiempo para leerlo tranquila. La tarjeta hace scroll adentro sin mover el fondo.\n\nTercer párrafo, para el cierre de la carta.')] };
dias[17] = { titulo: 'Otro vale', bloques: [cupon('Una noche de película: elegís vos, sin quejas')] };
dias[18] = { titulo: 'Una pregunta', bloques: [texto('[Ejemplo] ¿Te acordás qué fue lo primero que te dije?\nRespuesta mañana.')] };
dias[19] = { titulo: 'Para escuchar juntos', bloques: [texto('[Ejemplo] Armé una lista con canciones de este año.'), enlace('Abrir la lista', 'https://open.spotify.com/')] };
dias[20] = { titulo: 'La foto favorita', bloques: [imagen('foto.svg', '[Ejemplo] La mejor foto del año'), texto('[Ejemplo] Por qué es mi favorita.')], fotos: { 'foto.svg': foto('Foto vertical', 330, 600, 800) } };
dias[21] = { titulo: 'Un plan', bloques: [texto('[Ejemplo] Este finde: picnic en el parque.'), cupon('Picnic con todo lo que te gusta')] };
dias[22] = { titulo: 'Un mensaje', bloques: [texto('[Ejemplo] Una nota corta.')] };
dias[23] = { titulo: 'Un vale más', bloques: [cupon('Masajes, 30 minutos')] };
dias[24] = { titulo: 'Nochebuena', bloques: [texto('[Ejemplo] Nuestra primera Navidad juntos.'), imagen('foto.svg', 'Navidad')], fotos: { 'foto.svg': foto('Navidad', 0) } };
dias[25] = { titulo: 'Lo que viene', bloques: [texto('[Ejemplo] Desde acá miramos para adelante.')] };
dias[26] = { titulo: 'Un lugar', bloques: [texto('[Ejemplo] Un lugar al que quiero ir con vos.'), imagen('foto.svg', 'El lugar')], fotos: { 'foto.svg': foto('Un lugar', 190) } };
dias[27] = { titulo: 'Lista de cosas por hacer', bloques: [texto('[Ejemplo]\n1. Viajar a…\n2. Aprender…\n3. Cocinar…')] };
dias[28] = { titulo: 'Un vale para el año que viene', bloques: [cupon('Una escapada de fin de semana')] };
dias[29] = { titulo: 'Mañana', bloques: [texto('[Ejemplo] Falta una sola puerta.')] };
dias[30] = {
  titulo: 'Un año',
  bloques: [
    texto('[Ejemplo] La última puerta, la del aniversario. Un texto más largo, para ver cómo se comporta cuando hay varias líneas y el contenido no entra de una en la pantalla del celular.'),
    imagen('foto.svg', 'Nosotros'),
    cupon('Una cena donde vos elijas')
  ],
  fotos: { 'foto.svg': foto('Nosotros', 40) }
};

fs.rmSync(RAIZ, { recursive: true, force: true });
for (const [n, d] of Object.entries(dias)) {
  const dir = path.join(RAIZ, 'dia-' + String(n).padStart(2, '0'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'dia.json'), JSON.stringify({ titulo: d.titulo, bloques: d.bloques }, null, 2) + '\n');
  for (const [nombre, svg] of Object.entries(d.fotos || {})) fs.writeFileSync(path.join(dir, nombre), svg);
}
console.log('Ejemplo generado: ' + Object.keys(dias).length + ' días.');
