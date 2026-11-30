// Lógica de fechas del calendario. La usan la página (como script común)
// y los scripts de Node (construir, tests): una sola fuente para decidir
// qué día es "hoy" y qué puertas ya tocan.
(function (raiz) {
  'use strict';

  var ZONA = 'America/Argentina/Buenos_Aires';
  var INICIO = '2026-12-01'; // puerta 1
  var TOTAL = 30;            // puerta 30 = 2026-12-30, el aniversario
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
    'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function partes(fecha) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
    if (!m) throw new Error('Fecha inválida (se espera AAAA-MM-DD): ' + fecha);
    return [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  }

  // Fecha calendario (AAAA-MM-DD) de un instante, en hora de Argentina,
  // sin importar la zona horaria de la máquina que corre el código.
  function fechaEnArgentina(instante) {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(instante);
  }

  function diasEntre(desde, hasta) {
    var a = partes(desde), b = partes(hasta);
    return Math.round((Date.UTC(b[0], b[1], b[2]) - Date.UTC(a[0], a[1], a[2])) / 864e5);
  }

  // Número de puerta que corresponde a una fecha. Puede dar 0 o menos
  // (antes de empezar) o más de TOTAL (después del aniversario).
  function numeroDeDia(fecha) {
    return diasEntre(INICIO, fecha) + 1;
  }

  // Cuántas puertas ya tocan en esa fecha (de 0 a TOTAL).
  function puertasHasta(fecha) {
    return Math.max(0, Math.min(TOTAL, numeroDeDia(fecha)));
  }

  function fechaDePuerta(n) {
    var p = partes(INICIO);
    var d = new Date(Date.UTC(p[0], p[1], p[2] + n - 1));
    return d.toISOString().slice(0, 10);
  }

  // "7 de diciembre"
  function fechaLarga(fecha) {
    var p = partes(fecha);
    return p[2] + ' de ' + MESES[p[1]];
  }

  // "7 dic"
  function fechaCorta(fecha) {
    var p = partes(fecha);
    return p[2] + ' ' + MESES[p[1]].slice(0, 3);
  }

  var api = {
    ZONA: ZONA, INICIO: INICIO, TOTAL: TOTAL,
    fechaEnArgentina: fechaEnArgentina,
    diasEntre: diasEntre,
    numeroDeDia: numeroDeDia,
    puertasHasta: puertasHasta,
    fechaDePuerta: fechaDePuerta,
    fechaLarga: fechaLarga,
    fechaCorta: fechaCorta
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.CalendarioFechas = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
