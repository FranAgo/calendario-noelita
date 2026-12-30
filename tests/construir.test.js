'use strict';
// Lo más importante del proyecto: que lo publicado nunca contenga un día
// que todavía no toca, ni en claro ni de ninguna forma.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { construir } = require('../scripts/construir');
const { cifrar, descifrar, empaquetar, desempaquetar, clavePublica, sellar } = require('../scripts/lib/cifrado');
const { validarDia } = require('../scripts/lib/contenido');

const RAIZ = path.resolve(__dirname, '..');

// Arma un proyecto temporal con la página real y un día por cada número dado.
function proyectoDePrueba(dias, { cifrado = false, clave, temas = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'calendario-'));
  fs.cpSync(path.join(RAIZ, 'sitio'), path.join(dir, 'sitio'), { recursive: true });
  for (const n of dias) {
    const dia = { titulo: 'SECRETO-DIA-' + n, bloques: [{ tipo: 'texto', texto: 'texto ' + n }] };
    if (temas[n]) dia.tema = temas[n];
    const archivos = new Map([['dia.json', Buffer.from(JSON.stringify(dia))]]);
    const nombre = 'dia-' + String(n).padStart(2, '0');
    if (cifrado) {
      fs.mkdirSync(path.join(dir, 'cifrado'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'cifrado', nombre + '.bin'), cifrar(empaquetar(archivos), clave, n));
    } else {
      fs.mkdirSync(path.join(dir, 'contenido', nombre), { recursive: true });
      fs.writeFileSync(path.join(dir, 'contenido', nombre, 'dia.json'), archivos.get('dia.json'));
    }
  }
  return dir;
}

function todoElTexto(dir) {
  let texto = '';
  for (const e of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (e.isFile()) texto += fs.readFileSync(path.join(e.parentPath || e.path, e.name), 'utf8');
  }
  return texto;
}

test('el 15 de diciembre se publican los días 1 a 15 y nada del 16 en adelante', () => {
  const clave = crypto.randomBytes(32);
  const todos = Array.from({ length: 30 }, (_, i) => i + 1);
  const dir = proyectoDePrueba(todos, { cifrado: true, clave });
  const salida = path.join(dir, '_site');
  const r = construir({ raiz: dir, origen: 'cifrado', fecha: '2026-12-15', salida, clave });

  assert.deepStrictEqual(r.publicados, Array.from({ length: 15 }, (_, i) => i + 1));
  const texto = todoElTexto(salida);
  assert.ok(texto.includes('SECRETO-DIA-15'));
  for (let n = 16; n <= 30; n++) assert.ok(!texto.includes('SECRETO-DIA-' + n + '"'), 'se filtró el día ' + n);
  assert.ok(!fs.existsSync(path.join(salida, 'dias', '16')));
  const indice = JSON.parse(fs.readFileSync(path.join(salida, 'dias', 'indice.json'), 'utf8'));
  assert.strictEqual(Math.max(...indice.dias), 15);
});

test('el 30 de noviembre no se publica ninguna puerta', () => {
  const dir = proyectoDePrueba([1, 2]);
  const salida = path.join(dir, '_site');
  const r = construir({ raiz: dir, origen: 'contenido', fecha: '2026-11-30', salida });
  assert.deepStrictEqual(r.publicados, []);
  assert.ok(!todoElTexto(salida).includes('SECRETO-DIA'));
});

test('un día que toca pero no tiene contenido queda afuera sin frenar a los demás', () => {
  const dir = proyectoDePrueba([1, 3]);
  const r = construir({ raiz: dir, origen: 'contenido', fecha: '2026-12-03', salida: path.join(dir, '_site') });
  assert.deepStrictEqual(r.publicados, [1, 3]);
  assert.ok(r.avisos.some(a => a.includes('dia-02')));
});

test('--todos no se permite en CI', () => {
  const dir = proyectoDePrueba([1]);
  const antes = process.env.CI;
  process.env.CI = 'true';
  try {
    assert.throws(() => construir({ raiz: dir, origen: 'contenido', todos: true, salida: path.join(dir, '_site') }), /CI/);
  } finally {
    if (antes === undefined) delete process.env.CI; else process.env.CI = antes;
  }
});

test('el cifrado vuelve igual y no abre con otra clave ni como otro día', () => {
  const clave = crypto.randomBytes(32);
  const archivos = new Map([['dia.json', Buffer.from('{"a":1}')], ['foto.jpg', crypto.randomBytes(100)]]);
  const c = cifrar(empaquetar(archivos), clave, 4);
  const vuelta = desempaquetar(descifrar(c, clave, 4));
  assert.ok(vuelta.get('foto.jpg').equals(archivos.get('foto.jpg')));
  assert.throws(() => descifrar(c, crypto.randomBytes(32), 4));
  assert.throws(() => descifrar(c, clave, 5));
});

test('la validación rechaza enlaces que no son http(s) y archivos que faltan', () => {
  const dia = { titulo: 'x', bloques: [{ tipo: 'enlace', texto: 'a', url: 'javascript:alert(1)' }, { tipo: 'foto', archivo: 'no.jpg' }] };
  const errores = validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify(dia))]]));
  assert.ok(errores.some(e => e.includes('https://')));
  assert.ok(errores.some(e => e.includes('no.jpg')));
});

test('una pila de fotos se valida foto por foto y pide de 2 a 8', () => {
  const foto = Buffer.from('x');
  const valida = { titulo: 'x', bloques: [{ tipo: 'pila', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg', pie: 'B' }] }] };
  const archivos = new Map([['dia.json', Buffer.from(JSON.stringify(valida))], ['a.jpg', foto], ['b.jpg', foto]]);
  assert.deepStrictEqual(validarDia(1, archivos), []);

  const mala = { titulo: 'x', bloques: [
    { tipo: 'pila', fotos: [{ archivo: 'a.jpg' }] },
    { tipo: 'pila', fotos: [{ archivo: 'a.jpg' }, { archivo: 'falta.jpg' }, { archivo: 'nota.mp3' }] }
  ] };
  archivos.set('dia.json', Buffer.from(JSON.stringify(mala)));
  archivos.set('nota.mp3', foto);
  const errores = validarDia(1, archivos);
  assert.ok(errores.some(e => e.includes('de 2 a 8')));
  assert.ok(errores.some(e => e.includes('falta.jpg')));
  assert.ok(errores.some(e => e.includes('nota.mp3') && e.includes('no es una foto')));
});

test('el marco "telon" vale solo en un video', () => {
  const v = Buffer.from('x');
  const dia = { titulo: 'x', bloques: [
    { tipo: 'video', archivo: 'v.mp4', marco: 'telon' },
    { tipo: 'foto', archivo: 'f.jpg', marco: 'telon' },
    { tipo: 'video', archivo: 'v.mp4', marco: 'cortina' }
  ] };
  const errores = validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify(dia))], ['v.mp4', v], ['f.jpg', v]]));
  assert.strictEqual(errores.length, 2);
  assert.ok(errores.every(e => e.includes('"marco" solo va en un video')));
});

test('el marco "tabla" vale en un video', () => {
  const v = Buffer.from('x');
  const dia = { titulo: 'x', bloques: [{ tipo: 'video', archivo: 'v.mp4', marco: 'tabla', pie: 'Sushi en casa' }] };
  assert.deepStrictEqual(validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify(dia))], ['v.mp4', v]])), []);
});

test('el estilo "lofi" vale en un texto y en nada más', () => {
  const dia = { titulo: 'x', bloques: [
    { tipo: 'texto', estilo: 'lofi', texto: 'Estudiar de a dos' },
    { tipo: 'cupon', estilo: 'lofi', texto: 'x' }
  ] };
  const errores = validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify(dia))]]));
  assert.strictEqual(errores.length, 1);
  assert.ok(errores[0].includes('"estilo" solo va en un texto'));
});

test('lo patrio vale como estilo de texto y como marco de pila, y en nada más', () => {
  const f = Buffer.from('x');
  const dia = { titulo: 'x', bloques: [
    { tipo: 'texto', estilo: 'patrio', texto: 'Nuestro primer 25 de mayo' },
    { tipo: 'pila', marco: 'patrio', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    { tipo: 'pila', marco: 'telon', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    { tipo: 'video', archivo: 'v.mp4', marco: 'patrio' }
  ] };
  const archivos = new Map([['dia.json', Buffer.from(JSON.stringify(dia))], ['a.jpg', f], ['b.jpg', f], ['v.mp4', f]]);
  const errores = validarDia(1, archivos);
  assert.strictEqual(errores.length, 2);
  assert.ok(errores[0].startsWith('dia-01 bloque 3:'));
  assert.ok(errores[1].startsWith('dia-01 bloque 4:'));
});

test('"foto" va solo en un texto lofi y tiene que existir', () => {
  const f = Buffer.from('x');
  const dia = { titulo: 'x', bloques: [
    { tipo: 'texto', estilo: 'lofi', foto: 'a.jpg', texto: 'ok' },
    { tipo: 'texto', estilo: 'lofi', foto: 'falta.jpg', texto: 'x' },
    { tipo: 'texto', estilo: 'patrio', foto: 'a.jpg', texto: 'x' }
  ] };
  const errores = validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify(dia))], ['a.jpg', f]]));
  assert.strictEqual(errores.length, 2);
  assert.ok(errores[0].startsWith('dia-01 bloque 2:') && errores[0].includes('falta.jpg'));
  assert.ok(errores[1].startsWith('dia-01 bloque 3:') && errores[1].includes('"foto" solo va'));
});

test('el índice lleva el tema de cada día publicado y nunca el de un día que no toca', () => {
  const clave = crypto.randomBytes(32);
  const dir = proyectoDePrueba([5, 6, 7], { cifrado: true, clave, temas: { 6: 'deltarune', 7: 'deltarune' } });
  const salida = path.join(dir, '_site');
  construir({ raiz: dir, origen: 'cifrado', fecha: '2026-12-06', salida, clave });
  const indice = JSON.parse(fs.readFileSync(path.join(salida, 'dias', 'indice.json'), 'utf8'));
  assert.deepStrictEqual(indice.dias, [5, 6]);
  // El 7 tiene tema pero todavía no toca: el índice no puede adelantarlo.
  assert.deepStrictEqual(indice.temas, { 6: 'deltarune' });
});

test('el tema del día vale solo si es uno conocido', () => {
  const con = tema => validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify({ titulo: 'x', tema, bloques: [{ tipo: 'texto', texto: 'x' }] }))]]));
  assert.deepStrictEqual(con('deltarune'), []);
  assert.ok(con('otro').some(e => e.includes('"tema"')));
  assert.ok(con('" onload="x').some(e => e.includes('"tema"')));
});

test('lo deltarune vale como estilo de texto (con foto) y como marco de pila', () => {
  const f = Buffer.from('x');
  const dia = { titulo: 'x', bloques: [
    { tipo: 'texto', estilo: 'deltarune', foto: 'a.jpg', texto: 'Por fin el capítulo 2 de DELTARUNE' },
    { tipo: 'pila', marco: 'deltarune', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    { tipo: 'video', archivo: 'a.jpg', marco: 'deltarune' }
  ] };
  const errores = validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify(dia))], ['a.jpg', f], ['b.jpg', f]]));
  assert.ok(errores.every(e => e.startsWith('dia-01 bloque 3:')), errores.join(' | '));
  assert.ok(errores.some(e => e.includes('"marco" solo va')));
});

test('una pila puede llevar un sonido propio al pasar de foto, que tiene que ser un audio que exista', () => {
  const f = Buffer.from('x');
  const dia = { titulo: 'x', bloques: [
    { tipo: 'pila', marco: 'deltarune', sonido: 'paso.mp3', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    { tipo: 'pila', sonido: 'falta.mp3', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    { tipo: 'pila', sonido: 'a.jpg', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    { tipo: 'texto', sonido: 'paso.mp3', texto: 'x' }
  ] };
  const archivos = new Map([['dia.json', Buffer.from(JSON.stringify(dia))], ['a.jpg', f], ['b.jpg', f], ['paso.mp3', f]]);
  const errores = validarDia(1, archivos);
  assert.strictEqual(errores.length, 3, errores.join(' | '));
  assert.ok(errores[0].startsWith('dia-01 bloque 2:') && errores[0].includes('falta.mp3'));
  assert.ok(errores[1].startsWith('dia-01 bloque 3:') && errores[1].includes('no es un audio'));
  assert.ok(errores[2].startsWith('dia-01 bloque 4:') && errores[2].includes('"sonido" solo va en una pila'));
});

test('el tema mundial necesita su canción, y el tablero y el nombre de la canción van solo con él', () => {
  const con = (extra, archivos = ['ceremonia.mp3']) => validarDia(1, new Map([
    ['dia.json', Buffer.from(JSON.stringify(Object.assign({ titulo: 'x', bloques: [{ tipo: 'texto', texto: 'x' }] }, extra)))],
    ...archivos.map(a => [a, Buffer.from('x')])
  ]));
  assert.deepStrictEqual(con({ tema: 'mundial', cancion: 'Una canción', tablero: ['ARG *3* - 1'] }), []);
  assert.ok(con({ tema: 'mundial' }, []).some(e => e.includes('ceremonia.mp3')));
  assert.ok(con({ cancion: 'Una canción' }).some(e => e.includes('"cancion"')));
  assert.ok(con({ tablero: ['x'] }).some(e => e.includes('"tablero"')));
  for (const malo of [[], 'x', [''], [5], Array(21).fill('x'), ['x'.repeat(61)]]) {
    assert.ok(con({ tema: 'mundial', tablero: malo }).some(e => e.includes('"tablero"')), JSON.stringify(malo));
  }
});

test('lo mundial vale como estilo de texto y marco de pila, y la formación pide nombres y un capitán de la lista', () => {
  const f = Buffer.from('x');
  const con = (...bloques) => validarDia(1, new Map([['dia.json', Buffer.from(JSON.stringify({ titulo: 'x', bloques }))], ['a.jpg', f], ['b.jpg', f]]));
  const equipo = { tipo: 'formacion', titulo: 'La hinchada', capitan: 'Ana', lineas: [['Ana', 'Beto'], ['Caro']], texto: 'Todos' };
  assert.deepStrictEqual(con(
    { tipo: 'texto', estilo: 'mundial', texto: 'x' },
    { tipo: 'pila', marco: 'mundial', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] },
    equipo
  ), []);
  assert.ok(con(Object.assign({}, equipo, { titulo: undefined })).some(e => e.includes('"titulo"')));
  assert.ok(con(Object.assign({}, equipo, { capitan: 'Zoe' })).some(e => e.includes('"capitan"')));
  for (const malo of [undefined, [], [[]], ['Ana'], [['']], [['Un nombre larguísimo']]]) {
    assert.ok(con(Object.assign({}, equipo, { capitan: undefined, lineas: malo })).some(e => e.includes('"lineas"')), JSON.stringify(malo));
  }
});

test('un día sellado con la clave pública abre solo con la clave, y solo como ese día', () => {
  const clave = crypto.randomBytes(32);
  const paquete = empaquetar(new Map([['dia.json', Buffer.from('{"titulo":"X"}')]]));
  const publica = clavePublica(clave);
  const sellado = sellar(paquete, publica, 8);
  assert.ok(descifrar(sellado, clave, 8).equals(paquete));
  assert.throws(() => descifrar(sellado, clave, 9));
  assert.throws(() => descifrar(sellado, crypto.randomBytes(32), 8));
  const tocado = Buffer.from(sellado);
  tocado[tocado.length - 1] ^= 1;
  assert.throws(() => descifrar(tocado, clave, 8));
  // La clave pública se muestra en el registro de la Action, que es público:
  // no puede ser la clave ni abrir nada.
  assert.ok(!Buffer.from(publica, 'base64').includes(clave));
  assert.throws(() => descifrar(sellado, Buffer.from(publica, 'base64').subarray(-32), 8));
  assert.throws(() => sellar(paquete, 'cualquier cosa', 8));
});

test('un día sellado se publica junto a los cifrados con la clave, y no antes de su fecha', () => {
  const clave = crypto.randomBytes(32);
  const dir = proyectoDePrueba([7, 8], { cifrado: true, clave });
  const dia = { titulo: 'SELLADO-DIA-8', bloques: [{ tipo: 'texto', texto: 'texto' }] };
  fs.writeFileSync(path.join(dir, 'cifrado', 'dia-08.bin'),
    sellar(empaquetar(new Map([['dia.json', Buffer.from(JSON.stringify(dia))]])), clavePublica(clave), 8));
  const salida = path.join(dir, '_site');
  assert.deepStrictEqual(construir({ raiz: dir, origen: 'cifrado', fecha: '2026-12-08', salida, clave }).publicados, [7, 8]);
  assert.ok(todoElTexto(salida).includes('SELLADO-DIA-8'));
  assert.deepStrictEqual(construir({ raiz: dir, origen: 'cifrado', fecha: '2026-12-07', salida, clave }).publicados, [7]);
  assert.ok(!todoElTexto(salida).includes('SELLADO-DIA-8'));
});

test('el tema lujan necesita su música, puede llevar el nombre de la canción y no el tablero', () => {
  const archivos = (dia, musica = true) => {
    const m = new Map([['dia.json', Buffer.from(JSON.stringify({ titulo: 'X', tema: 'lujan', bloques: [{ tipo: 'texto', texto: 'hola' }], ...dia }))]]);
    if (musica) m.set('ceremonia.mp3', Buffer.from('x'));
    return m;
  };
  assert.deepStrictEqual(validarDia(8, archivos({ cancion: 'Una canción' })), []);
  assert.strictEqual(validarDia(8, archivos({}, false)).length, 1);
  assert.strictEqual(validarDia(8, archivos({ tablero: ['frase'] })).length, 1);
});

test('lo lujan vale como estilo de texto y marco de pila, y "taller" como estilo; los dos aceptan foto', () => {
  const con = bloque => validarDia(8, new Map([
    ['dia.json', Buffer.from(JSON.stringify({ titulo: 'X', bloques: [bloque] }))],
    ['a.jpg', Buffer.from('x')], ['b.jpg', Buffer.from('x')]
  ]));
  assert.deepStrictEqual(con({ tipo: 'texto', estilo: 'lujan', texto: 'hola' }), []);
  assert.deepStrictEqual(con({ tipo: 'texto', estilo: 'lujan', texto: 'hola', foto: 'a.jpg' }), []);
  assert.deepStrictEqual(con({ tipo: 'texto', estilo: 'taller', texto: 'hola', foto: 'a.jpg' }), []);
  assert.deepStrictEqual(con({ tipo: 'pila', marco: 'lujan', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] }), []);
  assert.strictEqual(con({ tipo: 'pila', marco: 'taller', fotos: [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }] }).length, 1);
  assert.strictEqual(con({ tipo: 'cupon', estilo: 'taller', texto: 'hola' }).length, 1);
  assert.strictEqual(con({ tipo: 'texto', estilo: 'taller', texto: 'hola', foto: 'no-esta.jpg' }).length, 1);
});

test('el tema amor vale sin canción, y sus piezas (amor, sushi, apunte, calculadora, hilo) solo donde van', () => {
  const con = (bloque, dia = {}) => validarDia(9, new Map([
    ['dia.json', Buffer.from(JSON.stringify({ titulo: 'X', bloques: [bloque], ...dia }))],
    ['a.jpg', Buffer.from('x')], ['b.jpg', Buffer.from('x')]
  ]));
  const fotos = [{ archivo: 'a.jpg' }, { archivo: 'b.jpg' }];
  const texto = { tipo: 'texto', estilo: 'amor', texto: 'hola' };
  assert.deepStrictEqual(con(texto, { tema: 'amor' }), []);
  assert.strictEqual(con(texto, { tema: 'amor', cancion: 'Una canción' }).length, 1);
  assert.strictEqual(con({ ...texto, foto: 'a.jpg' }).length, 1);
  assert.strictEqual(con({ tipo: 'cupon', estilo: 'amor', texto: 'hola' }).length, 1);
  assert.deepStrictEqual(con({ tipo: 'texto', estilo: 'apunte', texto: 'hola' }), []);
  assert.deepStrictEqual(con({ tipo: 'texto', estilo: 'sushi', texto: 'hola', foto: 'a.jpg' }), []);
  assert.strictEqual(con({ tipo: 'texto', estilo: 'sushi', texto: 'hola' }).length, 1);
  for (const marco of ['calculadora', 'hilo']) {
    assert.deepStrictEqual(con({ tipo: 'pila', marco, fotos }), []);
    assert.strictEqual(con({ tipo: 'texto', estilo: marco, texto: 'hola' }).length, 1);
  }
});

test('el contenido de ejemplo del repo es válido', () => {
  for (let n = 1; n <= 30; n++) {
    const dir = path.join(RAIZ, 'ejemplo', 'dia-' + String(n).padStart(2, '0'));
    const archivos = new Map(fs.readdirSync(dir).map(f => [f, fs.readFileSync(path.join(dir, f))]));
    assert.deepStrictEqual(validarDia(n, archivos), []);
  }
});
