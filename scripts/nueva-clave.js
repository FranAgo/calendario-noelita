// Genera la clave de cifrado en .clave (no se sube al repo).
// La misma clave va como secreto CALENDARIO_CLAVE en GitHub.
// Si se pierde, el contenido cifrado no se puede recuperar: guardala también
// en tu gestor de contraseñas.
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const { ARCHIVO_CLAVE } = require('./lib/cifrado');

if (fs.existsSync(ARCHIVO_CLAVE)) {
  console.error('Ya existe .clave. No la piso: si la cambiás, lo ya cifrado deja de abrirse.');
  process.exit(1);
}
fs.writeFileSync(ARCHIVO_CLAVE, crypto.randomBytes(32).toString('base64') + '\n');
console.log('Clave creada en .clave. No la pegues en ningún chat.');
