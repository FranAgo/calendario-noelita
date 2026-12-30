// Cierra un día sin tener la clave: node scripts/sellar.js 8
// Lee contenido/dia-08/, lo valida y deja cifrado/dia-08.bin. Usa la clave
// pública de cifrado/clave-publica.txt. En la PC de Franco no hace falta:
// ahí está la clave y alcanza con "npm run cifrar".
'use strict';

const fs = require('fs');
const path = require('path');
const F = require('../sitio/fechas');
const { sellar, empaquetar } = require('./lib/cifrado');
const { carpetaDeDia, leerDiaEnClaro, validarDia } = require('./lib/contenido');

const RAIZ = path.resolve(__dirname, '..');

function main() {
  const n = Number(process.argv[2]);
  if (!Number.isInteger(n) || n < 1 || n > F.TOTAL) throw new Error('Decí qué día: node scripts/sellar.js 8');
  const archivos = leerDiaEnClaro(path.join(RAIZ, 'contenido'), n);
  if (!archivos) throw new Error('No existe contenido/' + carpetaDeDia(n) + '/.');
  const errores = validarDia(n, archivos);
  if (errores.length) throw new Error(errores.join('\n'));
  const publica = fs.readFileSync(path.join(RAIZ, 'cifrado', 'clave-publica.txt'), 'utf8');
  fs.writeFileSync(path.join(RAIZ, 'cifrado', carpetaDeDia(n) + '.bin'), sellar(empaquetar(archivos), publica, n));
  console.log('Sellado: ' + carpetaDeDia(n) + ' (' + archivos.size + ' archivos).');
}

try { main(); } catch (e) { console.error('Error: ' + e.message); process.exit(1); }
