// Cifra contenido/dia-NN/ en cifrado/dia-NN.bin, que es lo único que se
// sube al repo. Valida cada día antes, para enterarse ahora y no la
// medianoche en que toca publicarlo. Un día sin cambios no se reescribe
// (el cifrado usa un IV al azar y si no cada corrida ensuciaría el git).
'use strict';

const fs = require('fs');
const path = require('path');
const F = require('../sitio/fechas');
const { leerClave, cifrar, descifrar, empaquetar } = require('./lib/cifrado');
const { carpetaDeDia, leerDiaEnClaro, validarDia } = require('./lib/contenido');

const RAIZ = path.resolve(__dirname, '..');
const ORIGEN = path.join(RAIZ, 'contenido');
const DESTINO = path.join(RAIZ, 'cifrado');

function main() {
  if (!fs.existsSync(ORIGEN)) throw new Error('No existe la carpeta contenido/.');
  const clave = leerClave();
  fs.mkdirSync(DESTINO, { recursive: true });
  let huboErrores = false;
  const resumen = { nuevos: [], iguales: [], faltan: [] };

  for (let n = 1; n <= F.TOTAL; n++) {
    const archivos = leerDiaEnClaro(ORIGEN, n);
    if (!archivos) { resumen.faltan.push(n); continue; }
    const errores = validarDia(n, archivos);
    if (errores.length) { huboErrores = true; errores.forEach(e => console.error('Error: ' + e)); continue; }

    const paquete = empaquetar(archivos);
    const destino = path.join(DESTINO, carpetaDeDia(n) + '.bin');
    if (fs.existsSync(destino)) {
      try {
        if (descifrar(fs.readFileSync(destino), clave, n).equals(paquete)) { resumen.iguales.push(n); continue; }
      } catch (e) { /* otra clave o archivo dañado: se vuelve a cifrar */ }
    }
    fs.writeFileSync(destino, cifrar(paquete, clave, n));
    resumen.nuevos.push(n);
  }

  console.log('Cifrados de nuevo: ' + (resumen.nuevos.join(', ') || 'ninguno'));
  console.log('Sin cambios: ' + (resumen.iguales.join(', ') || 'ninguno'));
  console.log('Sin contenido todavía: ' + (resumen.faltan.join(', ') || 'ninguno'));
  if (huboErrores) process.exit(1);
}

try { main(); } catch (e) { console.error('Error: ' + e.message); process.exit(1); }
