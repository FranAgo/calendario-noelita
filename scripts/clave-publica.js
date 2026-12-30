// Muestra la clave pública del calendario (sale de la clave). Sirve para
// cerrar un día desde una máquina que no tiene la clave (scripts/sellar.js),
// no para abrirlo: se puede ver en el registro de la Action, que es público.
'use strict';

const { leerClave, clavePublica } = require('./lib/cifrado');

try { console.log('Clave pública: ' + clavePublica(leerClave())); } catch (e) { console.error('Error: ' + e.message); process.exit(1); }
