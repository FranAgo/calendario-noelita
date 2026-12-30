// Lectura y validación del contenido de cada día.
// Origen en claro: <carpeta>/dia-NN/dia.json + archivos (fotos, audio...).
// Origen cifrado: cifrado/dia-NN.bin.
'use strict';

const fs = require('fs');
const path = require('path');
const { descifrar, desempaquetar } = require('./cifrado');

const TIPOS = ['texto', 'foto', 'pila', 'dibujo', 'cupon', 'enlace', 'audio', 'video', 'formacion'];
const EXTENSIONES = {
  foto: ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'],
  // Dibujo: una ilustración suelta, sin marco de foto. Se muestra con <img>,
  // así que un SVG no puede correr scripts.
  dibujo: ['.svg', '.png', '.webp'],
  audio: ['.mp3', '.m4a', '.ogg', '.wav'],
  video: ['.mp4', '.webm', '.mov']
};
// Estilos especiales de un bloque de texto (fondo y letras temáticos).
const ESTILOS_DE_TEXTO = ['navidad', 'misterio', 'velas', 'vikingo', 'lofi', 'patrio', 'deltarune', 'mundial', 'lujan', 'taller', 'amor', 'sushi', 'apunte'];
// Estilos de texto que aceptan una foto adentro del recuadro.
const ESTILOS_CON_FOTO = ['lofi', 'deltarune', 'lujan', 'taller', 'sushi'];
const MARCOS_DE_VIDEO = ['polaroid', 'telon', 'tabla'];
const MARCOS_DE_PILA = ['patrio', 'deltarune', 'mundial', 'lujan', 'calculadora', 'hilo'];
// Tema de todo el día: cambia la estrella del cielo, la ceremonia y la carta.
// Va al índice publicado (que la página lee antes de abrir), así que solo se
// aceptan valores de esta lista: la página los usa como nombre de clase.
const TEMAS = ['deltarune', 'mundial', 'lujan', 'amor'];
// Temas con canción en la ceremonia. El nombre es fijo porque tiene que
// arrancar en el mismo toque: si la página esperara a leer el nombre en
// dia.json, el celu ya no la dejaría sonar.
const TEMAS_CON_MUSICA = ['mundial', 'lujan'];
const MUSICA_DE_CEREMONIA = 'ceremonia.mp3';
const NOMBRE_VALIDO =/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;

function carpetaDeDia(n) { return 'dia-' + String(n).padStart(2, '0'); }

function leerDiaEnClaro(base, n) {
  const dir = path.join(base, carpetaDeDia(n));
  if (!fs.existsSync(dir)) return null;
  const archivos = new Map();
  for (const nombre of fs.readdirSync(dir)) {
    const ruta = path.join(dir, nombre);
    if (fs.statSync(ruta).isFile() && !nombre.startsWith('.')) archivos.set(nombre, fs.readFileSync(ruta));
  }
  return archivos;
}

function leerDiaCifrado(base, n, clave) {
  const ruta = path.join(base, carpetaDeDia(n) + '.bin');
  if (!fs.existsSync(ruta)) return null;
  return desempaquetar(descifrar(fs.readFileSync(ruta), clave, n));
}

function textoCorto(t, max) { return typeof t === 'string' && t.trim() !== '' && t.length <= max; }
function listaDe(l, max, ok) { return Array.isArray(l) && l.length >= 1 && l.length <= max && l.every(ok); }

// Devuelve la lista de errores del día (vacía si está bien).
function validarDia(n, archivos) {
  const errores = [];
  const donde = carpetaDeDia(n);
  for (const nombre of archivos.keys()) {
    if (!NOMBRE_VALIDO.test(nombre)) errores.push(`${donde}: nombre de archivo no permitido "${nombre}" (sin espacios ni tildes)`);
  }
  if (!archivos.has('dia.json')) return errores.concat(`${donde}: falta dia.json`);
  let dia;
  try { dia = JSON.parse(archivos.get('dia.json').toString('utf8')); } catch (e) {
    return errores.concat(`${donde}/dia.json no es JSON válido: ${e.message}`);
  }
  if (typeof dia.titulo !== 'string' || !dia.titulo.trim()) errores.push(`${donde}: falta "titulo"`);
  if (dia.etiqueta !== undefined && (typeof dia.etiqueta !== 'string' || !dia.etiqueta.trim() || dia.etiqueta.length > 60)) {
    errores.push(`${donde}: "etiqueta" tiene que ser un texto corto (hasta 60 letras)`);
  }
  if (dia.tema !== undefined && !TEMAS.includes(dia.tema)) errores.push(`${donde}: "tema" vale: ${TEMAS.join(', ')}`);
  const conMusica = TEMAS_CON_MUSICA.includes(dia.tema);
  if (conMusica && !archivos.has(MUSICA_DE_CEREMONIA)) {
    errores.push(`${donde}: el tema ${dia.tema} necesita la canción "${MUSICA_DE_CEREMONIA}"`);
  }
  // Lo que se ve en la ceremonia: el nombre de la canción y, en el tema
  // mundial, las frases que pasan por el tablero.
  if (dia.cancion !== undefined && !(conMusica && textoCorto(dia.cancion, 40))) {
    errores.push(`${donde}: "cancion" solo va con "tema": ${TEMAS_CON_MUSICA.join(' o ')} y es un texto corto (hasta 40 letras)`);
  }
  if (dia.tablero !== undefined && !(dia.tema === 'mundial' && listaDe(dia.tablero, 20, t => textoCorto(t, 60)))) {
    errores.push(`${donde}: "tablero" solo va con "tema": mundial y es una lista de 1 a 20 textos (hasta 60 letras)`);
  }
  if (!Array.isArray(dia.bloques) || dia.bloques.length === 0) {
    errores.push(`${donde}: "bloques" tiene que ser una lista con al menos un bloque`);
    return errores;
  }
  dia.bloques.forEach((b, i) => {
    const q = `${donde} bloque ${i + 1}`;
    if (!b || !TIPOS.includes(b.tipo)) { errores.push(`${q}: tipo desconocido "${b && b.tipo}" (vale: ${TIPOS.join(', ')})`); return; }
    if (b.tipo === 'texto' || b.tipo === 'cupon') {
      if (typeof b.texto !== 'string' || !b.texto.trim()) errores.push(`${q}: falta "texto"`);
    }
    if (b.estilo !== undefined && !(b.tipo === 'texto' && ESTILOS_DE_TEXTO.includes(b.estilo))) {
      errores.push(`${q}: "estilo" solo va en un texto y vale: ${ESTILOS_DE_TEXTO.join(', ')}`);
    }
    // Foto adentro del recuadro (texto lofi, arriba de la escena; texto
    // deltarune, como pantalla arriba de la caja de diálogo).
    if (b.foto !== undefined) {
      if (!(b.tipo === 'texto' && ESTILOS_CON_FOTO.includes(b.estilo))) errores.push(`${q}: "foto" solo va en un texto con "estilo": ${ESTILOS_CON_FOTO.join(' o ')}`);
      else if (typeof b.foto !== 'string' || !archivos.has(b.foto)) errores.push(`${q}: no existe el archivo "${b.foto}" en ${donde}`);
      else if (!EXTENSIONES.foto.includes(path.extname(b.foto).toLowerCase())) errores.push(`${q}: "${b.foto}" no es una foto (vale: ${EXTENSIONES.foto.join(' ')})`);
    }
    if (b.tipo === 'enlace') {
      if (typeof b.texto !== 'string' || !b.texto.trim()) errores.push(`${q}: falta "texto"`);
      // Solo http(s): un "javascript:" en un enlace correría código en la página.
      if (typeof b.url !== 'string' || !/^https?:\/\//i.test(b.url)) errores.push(`${q}: "url" tiene que empezar con https://`);
    }
    // Las piezas de sushi tapan una foto: sin foto no hay nada que descubrir.
    if (b.estilo === 'sushi' && b.foto === undefined) errores.push(`${q}: el estilo sushi necesita "foto"`);
    // Marco del video (polaroid si no se dice nada) o de la pila (patrio).
    const marcoOk = (b.tipo === 'video' && MARCOS_DE_VIDEO.includes(b.marco)) || (b.tipo === 'pila' && MARCOS_DE_PILA.includes(b.marco));
    if (b.marco !== undefined && !marcoOk) {
      errores.push(`${q}: "marco" solo va en un video (vale: ${MARCOS_DE_VIDEO.join(', ')}) o en una pila (vale: ${MARCOS_DE_PILA.join(', ')})`);
    }
    // Sonido propio al pasar de foto (solo en una pila; lo usa solo ese día).
    if (b.sonido !== undefined) {
      if (b.tipo !== 'pila') errores.push(`${q}: "sonido" solo va en una pila`);
      else if (typeof b.sonido !== 'string' || !archivos.has(b.sonido)) errores.push(`${q}: no existe el archivo "${b.sonido}" en ${donde}`);
      else if (!EXTENSIONES.audio.includes(path.extname(b.sonido).toLowerCase())) errores.push(`${q}: "${b.sonido}" no es un audio (vale: ${EXTENSIONES.audio.join(' ')})`);
    }
    // Pila: varias fotos apiladas que se pasan al tocar.
    if (b.tipo === 'pila') {
      if (!Array.isArray(b.fotos) || b.fotos.length < 2 || b.fotos.length > 8) {
        errores.push(`${q}: "fotos" tiene que ser una lista de 2 a 8 fotos`);
        return;
      }
      b.fotos.forEach((f, k) => {
        const qf = `${q} foto ${k + 1}`;
        if (!f || typeof f.archivo !== 'string') { errores.push(`${qf}: falta "archivo"`); return; }
        if (!archivos.has(f.archivo)) errores.push(`${qf}: no existe el archivo "${f.archivo}" en ${donde}`);
        const ext = path.extname(f.archivo).toLowerCase();
        if (!EXTENSIONES.foto.includes(ext)) errores.push(`${qf}: "${f.archivo}" no es una foto (vale: ${EXTENSIONES.foto.join(' ')})`);
        if (f.pie !== undefined && typeof f.pie !== 'string') errores.push(`${qf}: "pie" tiene que ser texto`);
      });
    }
    // Formación: los nombres de los que estaban, parados en una cancha.
    if (b.tipo === 'formacion') {
      if (!textoCorto(b.titulo, 40)) errores.push(`${q}: falta "titulo" (hasta 40 letras)`);
      const lineasOk = listaDe(b.lineas, 5, l => listaDe(l, 5, t => textoCorto(t, 14)));
      if (!lineasOk) errores.push(`${q}: "lineas" es una lista de 1 a 5 filas, cada una con 1 a 5 nombres (hasta 14 letras)`);
      if (b.capitan !== undefined && !(lineasOk && b.lineas.some(l => l.includes(b.capitan)))) {
        errores.push(`${q}: "capitan" tiene que ser uno de los nombres de "lineas"`);
      }
      if (b.texto !== undefined && typeof b.texto !== 'string') errores.push(`${q}: "texto" tiene que ser texto`);
    }
    if (EXTENSIONES[b.tipo]) {
      if (typeof b.archivo !== 'string') { errores.push(`${q}: falta "archivo"`); return; }
      if (!archivos.has(b.archivo)) errores.push(`${q}: no existe el archivo "${b.archivo}" en ${donde}`);
      const ext = path.extname(b.archivo).toLowerCase();
      if (!EXTENSIONES[b.tipo].includes(ext)) errores.push(`${q}: "${b.archivo}" no es un ${b.tipo} (vale: ${EXTENSIONES[b.tipo].join(' ')})`);
    }
  });
  return errores;
}

// Tema del día ya validado, o null. Se lee para armar el índice publicado.
function temaDeDia(archivos) {
  try {
    const tema = JSON.parse(archivos.get('dia.json').toString('utf8')).tema;
    return TEMAS.includes(tema) ? tema : null;
  } catch (e) { return null; }
}

module.exports = { carpetaDeDia, leerDiaEnClaro, leerDiaCifrado, validarDia, temaDeDia, TIPOS, TEMAS };
