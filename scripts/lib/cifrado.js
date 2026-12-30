// Cifrado de cada día: AES-256-GCM con una clave de 32 bytes.
// El número de día va como dato autenticado, así un archivo cifrado no se
// puede hacer pasar por otro día.
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const MARCA = Buffer.from('CAL1');
// Día sellado: cifrado desde una máquina que no tiene la clave (ver sellar).
const MARCA_SELLADO = Buffer.from('CAL2');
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

// ---------- Sellado: cifrar sin tener la clave ----------
// De la clave sale un par X25519. Con la mitad pública cualquiera puede cerrar
// un día, pero solo quien tiene la clave (la Action, la PC de Franco) lo abre.
// Formato: CAL2 | pública de un solo uso (32) | IV (12) | etiqueta (16) | cuerpo.
const PKCS8_X25519 = Buffer.from('302e020100300506032b656e04220420', 'hex');
const SPKI_X25519 = Buffer.from('302a300506032b656e032100', 'hex');

function privadaDe(clave) {
  const semilla = Buffer.from(crypto.hkdfSync('sha256', clave, '', 'calendario-sellado', 32));
  return crypto.createPrivateKey({ key: Buffer.concat([PKCS8_X25519, semilla]), format: 'der', type: 'pkcs8' });
}
function bytesPublicos(k) { return k.export({ format: 'der', type: 'spki' }).subarray(-32); }
function publicaDesde(bytes) {
  return crypto.createPublicKey({ key: Buffer.concat([SPKI_X25519, bytes]), format: 'der', type: 'spki' });
}
function claveDeSobre(privada, publica, efimera, destino, dia) {
  const comun = crypto.diffieHellman({ privateKey: privada, publicKey: publica });
  return Buffer.from(crypto.hkdfSync('sha256', comun, Buffer.concat([efimera, destino]), 'dia-' + dia, 32));
}

// Se puede mostrar: sirve para cerrar, no para abrir.
function clavePublica(clave) { return bytesPublicos(crypto.createPublicKey(privadaDe(clave))).toString('base64'); }

function sellar(datos, publica, dia) {
  const destino = Buffer.from(String(publica).trim(), 'base64');
  if (destino.length !== 32) throw new Error('La clave pública tiene que ser de 32 bytes en base64.');
  const par = crypto.generateKeyPairSync('x25519');
  const efimera = bytesPublicos(par.publicKey);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', claveDeSobre(par.privateKey, publicaDesde(destino), efimera, destino, dia), iv);
  c.setAAD(Buffer.from('dia-' + dia));
  const cuerpo = Buffer.concat([c.update(datos), c.final()]);
  return Buffer.concat([MARCA_SELLADO, efimera, iv, c.getAuthTag(), cuerpo]);
}

function abrirSellado(buf, clave, dia) {
  const efimera = buf.subarray(4, 36);
  const privada = privadaDe(clave);
  const destino = bytesPublicos(crypto.createPublicKey(privada));
  const d = crypto.createDecipheriv('aes-256-gcm', claveDeSobre(privada, publicaDesde(efimera), efimera, destino, dia), buf.subarray(36, 48));
  d.setAAD(Buffer.from('dia-' + dia));
  d.setAuthTag(buf.subarray(48, 64));
  return Buffer.concat([d.update(buf.subarray(64)), d.final()]);
}

// Abre los dos formatos: cifrado con la clave (CAL1) y sellado (CAL2).
function descifrar(buf, clave, dia) {
  if (buf.subarray(0, 4).equals(MARCA_SELLADO)) return abrirSellado(buf, clave, dia);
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

module.exports = { leerClave, cifrar, descifrar, clavePublica, sellar, empaquetar, desempaquetar, ARCHIVO_CLAVE };
