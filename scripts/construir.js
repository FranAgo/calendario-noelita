// Arma la carpeta publicable (_site) con la página y SOLO los días que ya
// tocan según la fecha en Argentina. Lo de días futuros nunca se escribe.
//
// Uso:
//   node scripts/construir.js                       origen contenido/ (o cifrado/ si no existe), fecha de hoy
//   node scripts/construir.js --origen ejemplo --todos   vista previa con el contenido de ejemplo
//   node scripts/construir.js --fecha 2026-12-15    simular otra fecha
'use strict';

const fs = require('fs');
const path = require('path');
const F = require('../sitio/fechas');
const { leerClave } = require('./lib/cifrado');
const { carpetaDeDia, leerDiaEnClaro, leerDiaCifrado, validarDia, temaDeDia } = require('./lib/contenido');

const RAIZ = path.resolve(__dirname, '..');

function argumentos(argv) {
  const a = { origen: null, fecha: null, todos: false, salida: path.join(RAIZ, '_site') };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--origen') a.origen = argv[++i];
    else if (argv[i] === '--fecha') a.fecha = argv[++i];
    else if (argv[i] === '--todos') a.todos = true;
    else if (argv[i] === '--salida') a.salida = path.resolve(argv[++i]);
    else throw new Error('Argumento desconocido: ' + argv[i]);
  }
  return a;
}

function construir(opciones) {
  const o = Object.assign({ origen: null, fecha: null, todos: false, salida: path.join(RAIZ, '_site'), raiz: RAIZ, clave: null }, opciones);
  // Defensa: en la Action nunca se publica todo de una.
  if (o.todos && process.env.CI) throw new Error('--todos no se permite en CI: publicaría días futuros.');

  if (!o.origen) o.origen = fs.existsSync(path.join(o.raiz, 'contenido')) ? 'contenido' : 'cifrado';
  const fecha = o.fecha || F.fechaEnArgentina(new Date());
  const hasta = o.todos ? F.TOTAL : F.puertasHasta(fecha);
  const base = path.join(o.raiz, o.origen);
  const clave = o.origen === 'cifrado' ? (o.clave || leerClave()) : null;

  fs.rmSync(o.salida, { recursive: true, force: true });
  fs.mkdirSync(path.join(o.salida, 'dias'), { recursive: true });
  for (const nombre of fs.readdirSync(path.join(o.raiz, 'sitio'))) {
    fs.copyFileSync(path.join(o.raiz, 'sitio', nombre), path.join(o.salida, nombre));
  }

  const publicados = [];
  // Tema de cada día publicado (solo los que tienen): la página lo necesita
  // antes de abrir la estrella. Un día que no toca nunca llega acá.
  const temas = {};
  const avisos = [];
  for (let n = 1; n <= hasta; n++) {
    const archivos = o.origen === 'cifrado' ? leerDiaCifrado(base, n, clave) : leerDiaEnClaro(base, n);
    if (!archivos) { avisos.push(`${carpetaDeDia(n)}: no hay contenido, la puerta queda "en camino"`); continue; }
    const errores = validarDia(n, archivos);
    if (errores.length) { avisos.push(...errores, `${carpetaDeDia(n)}: no se publica hasta corregirlo`); continue; }
    const dir = path.join(o.salida, 'dias', String(n).padStart(2, '0'));
    fs.mkdirSync(dir, { recursive: true });
    for (const [nombre, datos] of archivos) fs.writeFileSync(path.join(dir, nombre), datos);
    publicados.push(n);
    const tema = temaDeDia(archivos);
    if (tema) temas[n] = tema;
  }

  fs.writeFileSync(path.join(o.salida, 'dias', 'indice.json'),
    JSON.stringify({ dias: publicados, temas, generado: new Date().toISOString() }));
  fs.writeFileSync(path.join(o.salida, '.nojekyll'), '');
  return { fecha, hasta, publicados, avisos, origen: o.origen };
}

if (require.main === module) {
  try {
    const r = construir(argumentos(process.argv.slice(2)));
    for (const a of r.avisos) console.warn('Aviso: ' + a);
    console.log(`Origen: ${r.origen}. Fecha: ${r.fecha}. Puertas que tocan: ${r.hasta}. Publicadas: ${r.publicados.join(', ') || 'ninguna'}.`);
  } catch (e) {
    console.error('Error: ' + e.message);
    process.exit(1);
  }
}

module.exports = { construir };
