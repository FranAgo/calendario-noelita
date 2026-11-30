'use strict';
const test = require('node:test');
const assert = require('node:assert');
const F = require('../sitio/fechas');

test('la puerta 1 es el 1 de diciembre y la 30 el 30 de diciembre (aniversario)', () => {
  assert.strictEqual(F.fechaDePuerta(1), '2026-12-01');
  assert.strictEqual(F.fechaDePuerta(30), '2026-12-30');
});

test('cuántas puertas tocan según la fecha: ninguna antes, todas después', () => {
  assert.strictEqual(F.puertasHasta('2026-11-30'), 0);
  assert.strictEqual(F.puertasHasta('2026-12-01'), 1);
  assert.strictEqual(F.puertasHasta('2026-12-15'), 15);
  assert.strictEqual(F.puertasHasta('2026-12-30'), 30);
  assert.strictEqual(F.puertasHasta('2027-01-05'), 30);
});

test('"hoy" se calcula en hora de Argentina, no en UTC', () => {
  // 1/12 02:59 UTC = 30/11 23:59 en Argentina: todavía no toca la puerta 1.
  assert.strictEqual(F.fechaEnArgentina(new Date('2026-12-01T02:59:00Z')), '2026-11-30');
  // 1/12 03:00 UTC = medianoche en Argentina: ya toca.
  assert.strictEqual(F.fechaEnArgentina(new Date('2026-12-01T03:00:00Z')), '2026-12-01');
});

test('textos de fecha en castellano', () => {
  assert.strictEqual(F.fechaLarga('2026-12-07'), '7 de diciembre');
  assert.strictEqual(F.fechaCorta('2026-12-07'), '7 dic');
});
