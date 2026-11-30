// Cifrado de cada día: AES-256-GCM con una clave de 32 bytes.
// El número de día va como dato autenticado, así un archivo cifrado no se
// puede hacer pasar por otro día.
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const MARCA = Buffer.from('CAL1');
const RAIZ = path.resolve(__dirname, '..', '..');
const ARCHIVO_CLAVE = path.join(RAIZ, '.clave');

function leerClave() {
  let texto = process.env.CALENDARIO_CLAVE;
  if (!texto && fs.existsSync(ARCHIVO_CLAVE)) texto = fs.readFileSync(ARCHIVO_CLAVE, 'utf8');
  if (!texto) {
    throw new Error('Falta la clave: corré "node scripts/nueva-clave.js" o definí CALENDARIO_CLAVE.');
  }
  const clave = Buffer.from(texto.trim(), 'base64');
  if (clave.length !== 32) throw new Error('La clave tiene que ser de 32 bytes en base64.');
  return clave;
}

function cifrar(datos, clave, dia) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', clave, iv);
  c.setAAD(Buffer.from('dia-' + dia));
  const cuerpo = Buffer.concat([c.update(datos), c.final()]);
  return Buffer.concat([MARCA, iv, c.getAuthTag(), cuerpo]);
}

function descifrar(buf, clave, dia) {
  if (!buf.subarray(0, 4).equals(MARCA)) throw new Error('Archivo cifrado con formato desconocido');
  const iv = buf.subarray(4, 16);
  const etiqueta = buf.subarray(16, 32);
  const d = crypto.createDecipheriv('aes-256-gcm', clave, iv);
  d.setAAD(Buffer.from('dia-' + dia));
  d.setAuthTag(etiqueta);
  return Buffer.concat([d.update(buf.subarray(32)), d.final()]);
}

// Junta los archivos de un día (Map nombre -> Buffer) en un solo Buffer.
function empaquetar(archivos) {
  const obj = {};
  for (const nombre of [...archivos.keys()].sort()) obj[nombre] = archivos.get(nombre).toString('base64');
  return Buffer.from(JSON.stringify({ v: 1, archivos: obj }));
}

function desempaquetar(buf) {
  const obj = JSON.parse(buf.toString('utf8'));
  const archivos = new Map();
  for (const [nombre, b64] of Object.entries(obj.archivos)) archivos.set(nombre, Buffer.from(b64, 'base64'));
  return archivos;
}

module.exports = { leerClave, cifrar, descifrar, empaquetar, desempaquetar, ARCHIVO_CLAVE };
