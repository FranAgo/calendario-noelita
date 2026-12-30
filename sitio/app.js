(function () {
  'use strict';

  var F = window.CalendarioFechas;
  var CLAVE_ABIERTAS = 'calendario-noelita-abiertas';
  var NS = 'http://www.w3.org/2000/svg';

  var reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var constelacion = document.getElementById('constelacion');
  var capaEstrellas = document.getElementById('estrellas');
  var trazos = document.getElementById('trazos');
  var estado = document.getElementById('estado');
  var cuenta = document.getElementById('cuenta');
  var pista = document.getElementById('pista');
  var aviso = document.getElementById('aviso');
  var chispas = document.getElementById('chispas');
  var dialogo = document.getElementById('dia');
  var carta = document.getElementById('carta');
  var cuerpo = document.getElementById('dia-cuerpo');

  var publicados = [];
  // Tema de cada día publicado (viene en indice.json): cambia la estrella del
  // cielo, la ceremonia y la carta. Solo se usan los que la página conoce,
  // porque terminan en nombres de clase.
  var TEMAS = ['deltarune', 'mundial', 'lujan', 'amor'];
  // Dibujo de la estrella según el tema (en el cielo y en la ceremonia).
  var ESTRELLA_DE_TEMA = { deltarune: 'i-guardado', mundial: 'i-estrella-arg', lujan: 'i-estrella-lujan', amor: 'i-estrella-amor' };
  // Dibujo del sello de la carta según el tema.
  var SELLO_DE_TEMA = { deltarune: 'i-alma', mundial: 'i-pelota', lujan: 'i-cruz' };
  // Temas con canción en la ceremonia (dias/NN/ceremonia.mp3).
  var TEMAS_CON_MUSICA = ['mundial', 'lujan'];
  function dibujoDe(tema) { return ESTRELLA_DE_TEMA[tema] || 'i-estrella'; }
  var temas = {};
  function temaConocido(t) { return TEMAS.indexOf(t) !== -1 ? t : null; }
  function temaDe(n) { return temaConocido(temas[n]); }
  // Simulador de fecha: solo en la PC (localhost), para revisar el diseño.
  // En el sitio publicado no existe: la fecha es siempre la real.
  // También desde el celu en la misma red de la PC (192.168.x.x / 10.x.x.x).
  var EN_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);
  var simulada = EN_LOCAL ? new URLSearchParams(location.search).get('hoy') : null;
  function fechaHoy() { return simulada || F.fechaEnArgentina(new Date()); }
  var hoy = F.numeroDeDia(fechaHoy());
  var recienAbierta = null;
  // La primera vez que se dibuja con datos, las estrellas se encienden una por una.
  var entrada = !reducirMovimiento;

  // ---------- Geometría: 29 estrellas sobre un corazón y la 30 en el centro ----------

  // Caja del dibujo en unidades del corazón (con margen para el brillo y los números).
  var CAJA = { x: -20, y: -16, w: 40, h: 36 };

  // Forma del corazón: mitad izquierda con tres curvas Bézier, de la punta
  // de abajo al hueco de arriba; la derecha es su espejo. Lóbulos casi
  // circulares (radio ~8,5), costados que se abren un poco antes de bajar a
  // la punta y un hueco suave arriba, para que la 14, la 15 y la 16 no se
  // amontonen.
  var MITAD = [
    [[0, 16], [-4, 13], [-17.6, 7.5], [-17, -4]],        // costado: de la punta al ancho máximo
    [[-17, -4], [-17, -8.7], [-13.2, -12.5], [-8.5, -12.5]], // lóbulo: hasta arriba
    [[-8.5, -12.5], [-3.8, -12.5], [-0.8, -9.2], [0, -6]]   // del lóbulo al hueco
  ];
  var CENTRO_Y = 1.5; // la 30

  function bezier(s, t) {
    var u = 1 - t;
    return [
      u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0],
      u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]
    ];
  }

  // Contorno completo: punta → lado izquierdo → hueco → lado derecho → punta.
  function muestrasDelCorazon() {
    var izq = [], i, k, M = 600;
    for (k = 0; k < MITAD.length; k++) {
      for (i = (k ? 1 : 0); i <= M; i++) izq.push(bezier(MITAD[k], i / M));
    }
    var der = [];
    for (i = izq.length - 2; i >= 0; i--) der.push([-izq[i][0], izq[i][1]]);
    return izq.concat(der);
  }
  var MUESTRAS = muestrasDelCorazon();

  // Reparte n puntos a igual distancia sobre el contorno, subiendo por la
  // izquierda desde la punta de abajo, que queda libre (ahí va un destello
  // decorativo). Así el dibujo es simétrico: la 15 cae justo en el hueco de
  // arriba y la unión 29 → 1 baja hasta la punta y vuelve a subir.
  function puntosDelCorazon(n) {
    var muestras = MUESTRAS, M = muestras.length - 1, largos = [0], i;
    for (i = 1; i <= M; i++) {
      largos.push(largos[i - 1] + Math.hypot(muestras[i][0] - muestras[i - 1][0], muestras[i][1] - muestras[i - 1][1]));
    }
    var total = largos[M], puntos = [], j = 0;
    for (var k = 0; k < n; k++) {
      var meta = ((k + 1) / (n + 1)) * total;
      while (largos[j] < meta) j++;
      var p = muestras[j], a = muestras[Math.max(0, j - 10)], b = muestras[Math.min(M, j + 10)];
      // Normal hacia afuera: perpendicular a la tangente, lejos del centro.
      var tx = b[0] - a[0], ty = b[1] - a[1], largo = Math.hypot(tx, ty) || 1;
      var nx = ty / largo, ny = -tx / largo;
      if (nx * p[0] + ny * (p[1] - CENTRO_Y) < 0) { nx = -nx; ny = -ny; }
      // En el hueco de arriba el número de la 15 va abajo, hacia adentro.
      if (Math.abs(p[0]) < 0.5 && p[1] < 0) { nx = 0; ny = 1; }
      // Las vecinas de la 15 (14 y 16) llevan el número para arriba, lejos de su halo.
      else if (Math.abs(p[0]) < 4.5 && p[1] < -1) { nx = 0; ny = -1; }
      puntos.push({ x: p[0], y: p[1], nx: nx, ny: ny });
    }
    puntos.push({ x: 0, y: CENTRO_Y, nx: 0, ny: 1 }); // la 30, en el centro
    return puntos;
  }

  var PUNTOS = puntosDelCorazon(F.TOTAL - 1);
  // La punta de abajo del corazón: no es un día, es un destello decorativo.
  // La 29 baja hasta ella y de ahí sube la 1, así el corazón cierra en punta.
  var PUNTA = { x: 0, y: MITAD[0][0][1] };

  // Tramos de la unión que sale de la estrella n hacia la siguiente.
  function tramos(n) {
    var a = PUNTOS[n - 1];
    if (n === F.TOTAL - 1) return [[a, PUNTA], [PUNTA, PUNTOS[0]]];
    return [[a, PUNTOS[n]]];
  }

  function contornoDelCorazon() {
    var d = '';
    for (var i = 0; i < MUESTRAS.length; i += 6) {
      d += (i ? 'L' : 'M') + MUESTRAS[i][0].toFixed(2) + ' ' + MUESTRAS[i][1].toFixed(2);
    }
    return d + 'Z';
  }

  // ---------- Estado ----------

  function leerAbiertas() {
    try { return JSON.parse(localStorage.getItem(CLAVE_ABIERTAS)) || []; } catch (e) { return []; }
  }
  function marcarAbierta(n) {
    var abiertas = leerAbiertas();
    if (abiertas.indexOf(n) === -1) abiertas.push(n);
    try { localStorage.setItem(CLAVE_ABIERTAS, JSON.stringify(abiertas)); } catch (e) { /* modo privado: no se recuerda */ }
  }

  function estadoDe(n) {
    // Al simular, lo que está más allá de la fecha simulada cuenta como no publicado.
    if (publicados.indexOf(n) !== -1 && (!simulada || n <= hoy)) return leerAbiertas().indexOf(n) !== -1 ? 'abierta' : 'disponible';
    if (n <= hoy) return 'en-camino';
    return 'bloqueada';
  }

  // ---------- Utilidades ----------

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function icono(id, clase) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    if (clase) svg.setAttribute('class', clase);
    var use = document.createElementNS(NS, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }
  function svgEl(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  var temporizadorAviso = null;
  function avisar(texto) {
    aviso.textContent = texto;
    aviso.classList.add('visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { aviso.classList.remove('visible'); }, 2800);
  }

  // ---------- Textos ----------

  function textoCuenta() {
    if (hoy < 1) return 1 - hoy === 1 ? 'La primera estrella se enciende esta medianoche.' : 'La primera estrella se enciende el 1 de diciembre.';
    if (hoy < F.TOTAL) {
      var resto = F.TOTAL - hoy;
      return resto === 1 ? 'Falta 1 día para nuestro primer año' : 'Faltan ' + resto + ' días para nuestro primer año';
    }
    if (hoy === F.TOTAL) return 'Hoy cumplimos un año';
    return 'Ya cumplimos un año';
  }

  function textoPista() {
    if (hoy < 1) return '';
    var abiertas = leerAbiertas();
    var pendientes = publicados.filter(function (n) { return (!simulada || n <= hoy) && abiertas.indexOf(n) === -1; });
    if (pendientes.length) return pendientes.length === 1 ? 'Tocá la estrella que brilla' : 'Hay ' + pendientes.length + ' estrellas esperándote';
    if (abiertas.indexOf(F.TOTAL) !== -1) return 'Feliz primer año';
    if (hoy < F.TOTAL) return 'Mañana se enciende otra';
    return '';
  }

  // ---------- Dibujo de la constelación ----------

  function posicion(p) {
    return {
      left: ((p.x - CAJA.x) / CAJA.w * 100) + '%',
      top: ((p.y - CAJA.y) / CAJA.h * 100) + '%'
    };
  }

  function etiqueta(n, est) {
    var fecha = F.fechaLarga(F.fechaDePuerta(n));
    if (est === 'abierta') return 'Estrella ' + n + ', ' + fecha + ', ya abierta';
    if (est === 'disponible') return 'Estrella ' + n + ', ' + fecha + ', lista para abrir';
    if (est === 'en-camino') return 'Estrella ' + n + ', ' + fecha + ', se está encendiendo';
    return 'Estrella ' + n + ', se enciende el ' + fecha;
  }

  function dibujarTrazos(estados) {
    trazos.textContent = '';
    trazos.setAttribute('viewBox', CAJA.x + ' ' + CAJA.y + ' ' + CAJA.w + ' ' + CAJA.h);
    trazos.setAttribute('preserveAspectRatio', 'none');

    var finalAbierta = estados[F.TOTAL] === 'abierta';
    var forma = contornoDelCorazon();
    var relleno = svgEl('path', { d: forma, 'class': 'corazon-relleno' + (finalAbierta ? ' encendido' : '') + (entrada ? ' corazon-relleno--entra' : ''), fill: 'url(#g-corazon)' });
    trazos.appendChild(relleno);
    // Guías tenues de estrella a estrella (como en un mapa de constelaciones):
    // marcan el corazón desde el primer día sin dibujar una curva aparte.
    for (var g = 1; g < F.TOTAL; g++) {
      tramos(g).forEach(function (t, k) {
        var guia = svgEl('line', { x1: t[0].x, y1: t[0].y, x2: t[1].x, y2: t[1].y, pathLength: 1, 'class': 'guia' });
        if (entrada) { guia.classList.add('guia--entra'); guia.style.setProperty('--orden', g + k * 0.5); }
        trazos.appendChild(guia);
      });
    }

    // Una línea entre dos estrellas seguidas que ya se abrieron; la 29 cierra con la 1.
    for (var n = 1; n < F.TOTAL; n++) {
      var m = n === F.TOTAL - 1 ? 1 : n + 1;
      if (estados[n] !== 'abierta' || estados[m] !== 'abierta') continue;
      // Cada unión: un halo ancho y difuso, un hilo brillante y un brillo que se enciende y apaga.
      var grupo = svgEl('g', { 'class': 'union' });
      if (entrada) { grupo.classList.add('union--entra'); grupo.style.setProperty('--orden', n); }
      else if (!reducirMovimiento && (recienAbierta === n || recienAbierta === m)) grupo.classList.add('union--nueva');
      grupo.style.setProperty('--desfase', ((n * 0.61) % 4).toFixed(2) + 's');
      ['trazo-halo', 'trazo', 'trazo-chispa'].forEach(function (clase) {
        tramos(n).forEach(function (t) {
          grupo.appendChild(svgEl('line', { x1: t[0].x, y1: t[0].y, x2: t[1].x, y2: t[1].y, pathLength: 1, 'class': clase }));
        });
      });
      trazos.appendChild(grupo);
    }
  }

  function dibujarEstrella(n, est) {
    var p = PUNTOS[n - 1];
    var pos = posicion(p);
    // El tema se ve recién cuando la estrella se puede abrir (o ya se abrió).
    var tema = est === 'disponible' || est === 'abierta' ? temaDe(n) : null;
    var btn = el('button', 'estrella estrella--' + est + (n === hoy && est === 'disponible' ? ' estrella--hoy' : '') + (n === F.TOTAL ? ' estrella--final' : '') + (tema ? ' estrella--' + tema : ''));
    btn.type = 'button';
    btn.dataset.dia = n;
    btn.setAttribute('role', 'listitem');
    btn.setAttribute('aria-label', etiqueta(n, est));
    if (est === 'bloqueada' || est === 'en-camino') btn.setAttribute('aria-disabled', 'true');
    btn.style.left = pos.left;
    btn.style.top = pos.top;
    btn.style.setProperty('--nx', p.nx.toFixed(3));
    btn.style.setProperty('--ny', p.ny.toFixed(3));
    // Desfase para que no titilen todas a la vez.
    btn.style.setProperty('--desfase', ((n * 0.37) % 3).toFixed(2) + 's');

    btn.appendChild(el('span', 'estrella-halo'));
    var forma = icono(dibujoDe(tema), 'estrella-forma');
    if (tema === 'deltarune') {
      // Punto de guardado: dos cuadros (estrella y destello en X) que se alternan.
      var cuadroB = document.createElementNS(NS, 'use');
      cuadroB.setAttribute('href', '#i-guardado-b');
      cuadroB.setAttribute('class', 'fr-b');
      forma.appendChild(cuadroB);
    }
    btn.appendChild(forma);
    if (tema === 'deltarune') {
      // Destellos cuadrados alrededor, como un punto de guardado.
      for (var d = 0; d < 3; d++) {
        var destello = el('i', 'estrella-destello');
        destello.style.setProperty('--n', d);
        btn.appendChild(destello);
      }
    }
    btn.appendChild(el('span', 'estrella-num', String(n)));
    if (recienAbierta === n && !reducirMovimiento) btn.classList.add('estrella--recien');
    if (entrada) { btn.classList.add('estrella--entra'); btn.style.setProperty('--orden', n); }
    return btn;
  }

  function dibujar() {
    var foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.dia : null;
    var estados = {};
    for (var n = 1; n <= F.TOTAL; n++) estados[n] = estadoDe(n);
    dibujarTrazos(estados);
    capaEstrellas.textContent = '';
    for (n = 1; n <= F.TOTAL; n++) capaEstrellas.appendChild(dibujarEstrella(n, estados[n]));
    var punta = el('span', 'punta' + (estados[1] === 'abierta' && estados[F.TOTAL - 1] === 'abierta' ? ' punta--encendida' : ''));
    punta.setAttribute('aria-hidden', 'true');
    var posPunta = posicion(PUNTA);
    punta.style.left = posPunta.left;
    punta.style.top = posPunta.top;
    punta.appendChild(icono('i-estrella'));
    if (entrada) { punta.classList.add('estrella--entra'); punta.style.setProperty('--orden', F.TOTAL - 0.5); }
    capaEstrellas.appendChild(punta);
    constelacion.classList.toggle('constelacion--completa', estados[F.TOTAL] === 'abierta');
    cuenta.textContent = textoCuenta();
    pista.textContent = textoPista();
    if (foco) {
      var b = capaEstrellas.querySelector('[data-dia="' + foco + '"]');
      if (b) b.focus({ preventScroll: true });
    }
    recienAbierta = null;
  }

  // ---------- Chispas ----------

  // opciones (opcional): capa donde van las chispas (dentro de un dialog
  // abierto, porque los dialog tapan a #chispas), alcance en px y cosmico,
  // que mezcla chispas lavanda y rosadas con las doradas.
  var COLORES_COSMICOS = ['', '', ' chispa--lavanda', ' chispa--rosa', ' chispa--blanca'];
  function estallido(x, y, cantidad, conCorazones, opciones) {
    if (reducirMovimiento) return;
    opciones = opciones || {};
    var capa = opciones.capa || chispas;
    var alcance = opciones.alcance || (conCorazones ? 140 : 70);
    for (var i = 0; i < cantidad; i++) {
      var color = opciones.cosmico ? COLORES_COSMICOS[i % COLORES_COSMICOS.length] : '';
      var c = el('span', 'chispa' + (conCorazones && i % 3 === 0 ? ' chispa--corazon' : color));
      if (conCorazones && i % 3 === 0) c.appendChild(icono('i-corazon'));
      var angulo = (i / cantidad) * Math.PI * 2 + Math.random() * 0.5;
      var distancia = 40 + Math.random() * alcance;
      c.style.left = x + 'px';
      c.style.top = y + 'px';
      c.style.setProperty('--dx', (Math.cos(angulo) * distancia).toFixed(1) + 'px');
      c.style.setProperty('--dy', (Math.sin(angulo) * distancia).toFixed(1) + 'px');
      c.style.setProperty('--dur', (600 + Math.random() * (opciones.cosmico ? 900 : 500)).toFixed(0) + 'ms');
      c.style.setProperty('--tam', (0.6 + Math.random() * 0.9).toFixed(2));
      capa.appendChild(c);
      c.addEventListener('animationend', function (e) { e.target.closest('.chispa').remove(); });
    }
  }

  // ---------- Contenido del día ----------

  // Texto con palabras que brillan: lo que va entre asteriscos (*sí*) sale
  // dorado y con destellos. Se arma con nodos de texto, nunca con innerHTML.
  // Entre virgulillas (~hermoso corazón~) sale rosa, late y suelta corazoncitos.
  function textoConBrillo(tag, clase, texto) {
    var nodo = el(tag, clase);
    String(texto).split(/(\*[^*\n]+\*|~[^~\n]+~)/).forEach(function (parte) {
      if (!parte) return;
      var marca = parte.length > 2 ? parte.charAt(0) : '';
      if ((marca === '*' || marca === '~') && parte.charAt(parte.length - 1) === marca) {
        var span = el('span', marca === '*' ? 'b-brillo' : 'b-corazon', parte.slice(1, -1));
        if (marca === '~') {
          for (var i = 0; i < 4; i++) {
            var c = el('i', 'b-corazon-sube');
            c.setAttribute('aria-hidden', 'true');
            c.style.setProperty('--n', i);
            span.appendChild(c);
          }
        }
        nodo.appendChild(span);
      } else {
        nodo.appendChild(document.createTextNode(parte));
      }
    });
    return nodo;
  }

  // Texto navideño: panel verde con guirnalda de luces que titilan, nieve que
  // cae y letras en crema con brillo rojo y blanco de bastón de caramelo.
  function textoNavideno(texto) {
    var panel = el('div', 'b-navidad');
    var guirnalda = el('div', 'nav-guirnalda');
    guirnalda.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 9; i++) {
      var luz = el('span', 'nav-luz nav-luz--' + (i % 3));
      luz.style.setProperty('--i', i);
      guirnalda.appendChild(luz);
    }
    panel.appendChild(guirnalda);
    var nieve = el('div', 'nav-nieve');
    nieve.setAttribute('aria-hidden', 'true');
    for (i = 0; i < 16; i++) {
      var copo = el('span', 'nav-copo');
      copo.style.setProperty('--x', ((i * 37) % 100) + '%');
      copo.style.setProperty('--dur', (4 + (i % 5) * 0.9).toFixed(1) + 's');
      copo.style.setProperty('--demora', (-(i * 0.73) % 5).toFixed(2) + 's');
      copo.style.setProperty('--tam', (3 + (i % 4) * 1.5) + 'px');
      nieve.appendChild(copo);
    }
    panel.appendChild(nieve);
    panel.appendChild(textoConBrillo('p', 'b-texto nav-texto', texto));
    return panel;
  }

  // Texto misterioso: panel nocturno con bruma; cuando aparece en pantalla,
  // las letras emergen de a una desde la niebla y los puntos suspensivos
  // finales laten como si faltara algo por contar.
  function textoMisterioso(texto) {
    var panel = el('div', 'b-misterio');
    panel.appendChild(el('span', 'mis-bruma'));
    // Estrellitas que titilan alrededor y una fugaz que cruza cada tanto.
    var cielo = el('span', 'mis-cielo');
    cielo.setAttribute('aria-hidden', 'true');
    for (var e = 0; e < 14; e++) {
      var est = el('i', 'mis-estrellita');
      est.style.setProperty('--x', ((e * 41 + 7) % 96) + '%');
      est.style.setProperty('--y', ((e * 29 + 11) % 90) + '%');
      est.style.setProperty('--d', ((e * 0.37) % 2.4).toFixed(2) + 's');
      cielo.appendChild(est);
    }
    cielo.appendChild(el('i', 'mis-fugaz'));
    panel.appendChild(cielo);
    var p = el('p', 'b-texto mis-texto');
    // Para lectores de pantalla, el texto entero; las letras sueltas van ocultas.
    p.appendChild(el('span', 'solo-lector', texto));
    var letras = el('span', 'mis-letras');
    letras.setAttribute('aria-hidden', 'true');
    var m = String(texto).match(/^([\s\S]*?)(\.{3}|…)?\s*$/);
    var cuerpoTexto = m[1];
    var k = 0;
    cuerpoTexto.split(/(\s+)/).forEach(function (parte) {
      if (!parte) return;
      if (/^\s+$/.test(parte)) { letras.appendChild(document.createTextNode(' ')); return; }
      var palabra = el('span', 'mis-palabra');
      Array.from(parte).forEach(function (letra) {
        var s = el('span', 'mis-letra', letra);
        s.style.setProperty('--k', k++);
        palabra.appendChild(s);
      });
      letras.appendChild(palabra);
    });
    if (m[2]) {
      var puntos = el('span', 'mis-puntos');
      puntos.style.setProperty('--k', k);
      for (var i = 0; i < 3; i++) puntos.appendChild(el('span', 'mis-punto', '.'));
      letras.appendChild(puntos);
    }
    p.appendChild(letras);
    panel.appendChild(p);
    // Arranca recién cuando se ve (la carta es larga y esto va al final).
    if ('IntersectionObserver' in window && !reducirMovimiento) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { panel.classList.add('b-misterio--visible'); obs.disconnect(); }
        });
      }, { threshold: 0.6 });
      obs.observe(panel);
    } else {
      panel.classList.add('b-misterio--visible');
    }
    return panel;
  }

  // Pila de fotos: polaroids apiladas y un poco torcidas. Al tocar, la de
  // arriba sale volando hacia un costado y vuelve abajo de todo.
  function pilaDeFotos(fotos, base, marco, sonidoPropio) {
    var envoltura = el('div', 'b-pila-envoltura' + (['patrio', 'deltarune', 'mundial', 'lujan'].indexOf(marco) !== -1 ? ' b-pila-envoltura--' + marco : ''));
    // Luján: un rosetón de colores que gira despacio detrás de las fotos.
    if (marco === 'lujan') {
      var roseton = el('span', 'luj-roseton');
      roseton.setAttribute('aria-hidden', 'true');
      roseton.appendChild(icono('i-roseton'));
      envoltura.appendChild(roseton);
    }
    var pila = el('button', 'b-pila');
    pila.type = 'button';
    var total = fotos.length;
    var actual = 0;
    var ocupada = false;
    // Sonido propio del día al pasar de foto ("sonido" en la pila). Se carga
    // con la carta, así suena enseguida al tocar.
    var efecto = null;
    if (sonidoPropio) {
      efecto = new Audio(base + encodeURIComponent(sonidoPropio));
      efecto.preload = 'auto';
    }
    var figuras = fotos.map(function (f, k) {
      var fig = el('figure', 'b-pila-foto');
      var img = el('img');
      img.src = base + encodeURIComponent(f.archivo);
      img.alt = f.pie || '';
      img.decoding = 'async';
      img.loading = 'lazy';
      fig.appendChild(img);
      if (f.pie) fig.appendChild(el('figcaption', null, f.pie));
      if (marco === 'mundial') {
        // Figurita del álbum: su número en la esquina.
        var numero = el('span', 'mun-numero', String(k + 1));
        numero.setAttribute('aria-hidden', 'true');
        fig.appendChild(numero);
      }
      fig.dataset.lugar = k;
      fig.style.zIndex = total - k;
      pila.appendChild(fig);
      return fig;
    });
    var ayuda = el('p', 'b-pila-ayuda');
    if (marco === 'deltarune') ayuda.appendChild(icono('i-alma', 'dr-cursor'));
    var ayudaTexto = el('span');
    ayuda.appendChild(ayudaTexto);
    function rotular() {
      pila.setAttribute('aria-label', 'Foto ' + (actual + 1) + ' de ' + total + '. Tocá para ver la siguiente');
      ayudaTexto.textContent = 'Tocá para ver la siguiente' + (marco === 'mundial' ? ' figurita' : '') + ' · ' + (actual + 1) + ' / ' + total;
    }
    function reacomodar() {
      figuras.forEach(function (fig) {
        var lugar = (Number(fig.dataset.lugar) - 1 + total) % total;
        fig.dataset.lugar = lugar;
        fig.style.zIndex = total - lugar;
      });
      actual = (actual + 1) % total;
      rotular();
    }
    pila.addEventListener('click', function () {
      if (ocupada) return;
      var arriba = figuras.filter(function (f) { return f.dataset.lugar === '0'; })[0];
      if (reducirMovimiento) { reacomodar(); return; }
      ocupada = true;
      if (efecto) {
        efecto.currentTime = 0;
        efecto.play().catch(function () { /* sin sonido si el navegador no deja */ });
      }
      if (marco === 'deltarune') {
        // Destello blanco de "cambio de escena" y, si no hay sonido propio,
        // un sonidito de 8 bits.
        envoltura.classList.remove('dr-pasa');
        void envoltura.offsetWidth;
        envoltura.classList.add('dr-pasa');
        if (!efecto) sonido.paso();
      }
      arriba.classList.add('b-pila-foto--sale');
      setTimeout(function () {
        reacomodar();
        arriba.classList.remove('b-pila-foto--sale');
        ocupada = false;
      }, 340);
    });
    rotular();
    if (marco === 'patrio') {
      // Banderines celestes y blancos que se mecen y dos escarapelas que giran.
      envoltura.appendChild(banderines());
      envoltura.appendChild(escarapela('pat-escarapela--izq'));
      envoltura.appendChild(escarapela('pat-escarapela--der'));
    }
    if (marco === 'deltarune') {
      // Ciudad cibernética de noche detrás (el capítulo 2), con ventanas que
      // titilan, y la corona y la copa de Queen arriba a la derecha.
      var ciudad = el('span', 'dr-ciudad');
      ciudad.setAttribute('aria-hidden', 'true');
      for (var v = 0; v < 12; v++) {
        var ventana = el('i');
        ventana.style.setProperty('--n', v);
        ventana.style.setProperty('--x', (5 + v * 8) + '%');
        ventana.style.setProperty('--y', (8 + (v * 37) % 40) + '%');
        ciudad.appendChild(ventana);
      }
      envoltura.appendChild(ciudad);
      var reina = el('span', 'dr-reina dr-reina--pila');
      reina.setAttribute('aria-hidden', 'true');
      reina.appendChild(icono('i-corona', 'dr-corona'));
      reina.appendChild(icono('i-copa', 'dr-copa'));
      envoltura.appendChild(reina);
    }
    envoltura.appendChild(pila);
    envoltura.appendChild(ayuda);
    return envoltura;
  }

  // Texto a la luz de las velas: panel cálido con dos columnas de velas a los
  // costados de los renglones (como la escalera del Candlelight) y una fila
  // abajo; cada llama titila a su ritmo. Lo marcado con ~...~ además lo
  // atraviesa una flecha de enamorado.
  function textoConVelas(texto) {
    var panel = el('div', 'b-velas');
    function vela(fila, k, alto) {
      var v = el('i', 'vela');
      v.style.setProperty('--alto', alto + 'px');
      v.style.setProperty('--d', ((k * 0.43) % 1.7).toFixed(2) + 's');
      v.style.setProperty('--r', (0.9 + (k % 3) * 0.25).toFixed(2) + 's');
      v.appendChild(el('b', 'vela-llama'));
      fila.appendChild(v);
    }
    ['izq', 'der'].forEach(function (lado, l) {
      var col = el('span', 'velas-col velas-col--' + lado);
      col.setAttribute('aria-hidden', 'true');
      for (var k = 0; k < 6; k++) vela(col, k + l * 3, 14 + ((k + l) % 3) * 6);
      panel.appendChild(col);
    });
    var abajo = el('span', 'velas-fila');
    abajo.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < 9; k++) vela(abajo, k + 2, 12 + ((k * 2) % 3) * 6);
    panel.appendChild(abajo);
    var p = textoConBrillo('p', 'b-texto velas-texto', texto);
    p.querySelectorAll('.b-corazon').forEach(function (c) {
      var flecha = el('i', 'b-flecha');
      flecha.setAttribute('aria-hidden', 'true');
      c.appendChild(flecha);
    });
    panel.appendChild(p);
    return panel;
  }

  // Video con reproductor propio: se toca para play y pausa, con un botón
  // dorado que late y una línea dorada finita que avanza (sin la barra gris
  // del navegador). Marco "polaroid" (por defecto), "telon" (un escenario con
  // telón bordó que se abre al darle play) o "tabla" (servido sobre una tabla
  // de pizarra, con palitos y dos makis al costado; no se abre nada).
  function videoConMarco(b, base) {
    var telon = b.marco === 'telon';
    var tabla = b.marco === 'tabla';
    var marco = el('figure', telon ? 'b-teatro' : tabla ? 'b-tabla' : 'b-video-polaroid');
    var rep = el('button', 'b-rep');
    rep.type = 'button';
    var v = el('video');
    // "#t=0.5": el navegador muestra ese cuadro como portada antes del play.
    v.src = base + encodeURIComponent(b.archivo) + '#t=0.5';
    v.preload = 'metadata';
    v.setAttribute('playsinline', '');
    rep.appendChild(v);
    if (telon) {
      rep.appendChild(el('span', 'b-telon b-telon--izq'));
      rep.appendChild(el('span', 'b-telon b-telon--der'));
    }
    var play = el('span', 'b-play');
    play.appendChild(icono('i-play'));
    rep.appendChild(play);
    if (telon) rep.appendChild(el('span', 'b-rep-leyenda', b.pie || 'Tocá para abrir el telón'));
    var barra = el('span', 'b-rep-barra');
    var avance = el('i');
    barra.appendChild(avance);
    rep.appendChild(barra);
    function rotular() { rep.setAttribute('aria-label', v.paused ? 'Reproducir el video' : 'Pausar el video'); }
    rep.addEventListener('click', function () {
      cuerpo.querySelectorAll('video').forEach(function (o) { if (o !== v) o.pause(); });
      if (v.paused) v.play(); else v.pause();
    });
    // Mientras suena, la carta pausa sus animaciones decorativas (velas,
    // corazones, nieve…) para que el video vaya fluido.
    v.addEventListener('play', function () { rep.classList.add('b-rep--sonando', 'b-rep--abierto'); dialogo.classList.add('dia--reproduciendo'); rotular(); });
    v.addEventListener('pause', function () { rep.classList.remove('b-rep--sonando'); dialogo.classList.remove('dia--reproduciendo'); rotular(); });
    v.addEventListener('timeupdate', function () {
      if (v.duration) avance.style.transform = 'scaleX(' + (v.currentTime / v.duration).toFixed(4) + ')';
    });
    // La caja toma la proporción real del video (vertical u horizontal).
    v.addEventListener('loadedmetadata', function () {
      if (v.videoWidth && v.videoHeight) rep.style.aspectRatio = v.videoWidth + ' / ' + v.videoHeight;
    });
    rotular();
    marco.appendChild(rep);
    if (telon) {
      var luces = el('span', 'b-teatro-luces');
      luces.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 7; i++) luces.appendChild(el('i'));
      marco.appendChild(luces);
    } else if (tabla) {
      var deco = el('span', 'b-tabla-deco');
      deco.setAttribute('aria-hidden', 'true');
      deco.appendChild(el('span', 'b-tabla-palitos'));
      deco.appendChild(icono('i-maki', 'b-tabla-maki'));
      deco.appendChild(icono('i-maki', 'b-tabla-maki'));
      marco.appendChild(deco);
      marco.appendChild(el('figcaption', null, b.pie || 'Tocá para verlo'));
    } else {
      marco.appendChild(el('figcaption', null, b.pie || 'Tocá para verlo'));
    }
    return marco;
  }

  // Texto vikingo: tablón de madera con remaches; arriba, una fila de escudos,
  // hachas cruzadas y un casco con cuernos (los escudos se mecen, las hachas
  // dan hachazos, el casco cabecea); abajo, una cuerda trenzada.
  function textoVikingo(texto) {
    var panel = el('div', 'b-vikingo');
    var fila = el('span', 'vik-fila');
    fila.setAttribute('aria-hidden', 'true');
    function pieza(clase, id) {
      var p = el('span', 'vik-pieza ' + clase);
      p.appendChild(icono(id));
      return p;
    }
    function hachas(lado) {
      var par = el('span', 'vik-hachas vik-hachas--' + lado);
      par.appendChild(pieza('vik-hacha vik-hacha--a', 'i-hacha'));
      par.appendChild(pieza('vik-hacha vik-hacha--b', 'i-hacha'));
      return par;
    }
    fila.appendChild(pieza('vik-escudo vik-escudo--izq', 'i-escudo'));
    fila.appendChild(hachas('izq'));
    fila.appendChild(pieza('vik-casco', 'i-casco'));
    fila.appendChild(hachas('der'));
    fila.appendChild(pieza('vik-escudo vik-escudo--der', 'i-escudo'));
    panel.appendChild(fila);
    ['vik-remache vik-remache--1', 'vik-remache vik-remache--2', 'vik-remache vik-remache--3', 'vik-remache vik-remache--4'].forEach(function (c) {
      var r = el('i', c);
      r.setAttribute('aria-hidden', 'true');
      panel.appendChild(r);
    });
    panel.appendChild(textoConBrillo('p', 'b-texto vik-texto', texto));
    var cuerda = el('span', 'vik-cuerda');
    cuerda.setAttribute('aria-hidden', 'true');
    panel.appendChild(cuerda);
    return panel;
  }

  // Texto lofi: una escena de estudio de noche (dos personas de espaldas con
  // auriculares que cabecean y a veces se inclinan una hacia la otra, ventana
  // con lluvia, lámpara, compu, mate con termo y notas que flotan), una barrita
  // de "sonando" con ecualizador y el texto abajo.
  function textoLofi(b, base) {
    var texto = b.texto;
    var panel = el('div', 'b-lofi');
    // Foto opcional arriba de la escena, con el mismo marco y un fundido
    // hacia la escena, para que se lean como una sola pieza.
    if (b.foto) {
      var fig = el('figure', 'lofi-foto');
      var img = el('img');
      img.src = base + encodeURIComponent(b.foto);
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'lazy';
      fig.appendChild(img);
      panel.appendChild(fig);
    }
    var escena = el('div', 'lofi-escena');
    escena.setAttribute('aria-hidden', 'true');
    function capa(clase, hijos) {
      var c = el('span', clase);
      (hijos || []).forEach(function (h) { c.appendChild(h); });
      return c;
    }
    escena.appendChild(capa('lofi-ventana', [
      capa('lofi-luna'), capa('lofi-ciudad'), capa('lofi-lluvia'), capa('lofi-marco')
    ]));
    escena.appendChild(capa('lofi-luz'));
    escena.appendChild(capa('lofi-escritorio'));
    var pantalla = capa('lofi-compu', [capa('lofi-renglones')]);
    escena.appendChild(pantalla);
    escena.appendChild(icono('i-lofi-libros', 'lofi-libros'));
    escena.appendChild(capa('lofi-mate', [
      icono('i-lofi-mate'), capa('lofi-vapor'), capa('lofi-vapor'), capa('lofi-vapor')
    ]));
    escena.appendChild(capa('lofi-termo', [icono('i-lofi-termo')]));
    escena.appendChild(icono('i-lofi-lampara', 'lofi-lampara'));
    escena.appendChild(capa('lofi-persona lofi-persona--ella', [icono('i-lofi-ella')]));
    escena.appendChild(capa('lofi-persona lofi-persona--el', [icono('i-lofi-el')]));
    for (var i = 0; i < 3; i++) {
      var nota = capa('lofi-nota', [icono(i === 1 ? 'i-lofi-notas' : 'i-lofi-nota')]);
      nota.style.setProperty('--n', i);
      escena.appendChild(nota);
    }
    panel.appendChild(escena);
    var sonando = el('div', 'lofi-sonando');
    sonando.setAttribute('aria-hidden', 'true');
    var eq = el('span', 'lofi-eq');
    for (var j = 0; j < 5; j++) eq.appendChild(el('i'));
    sonando.appendChild(eq);
    sonando.appendChild(el('span', 'lofi-tema', 'The Strokes para estudiar con ganas'));
    sonando.appendChild(capa('lofi-avance', [el('i')]));
    panel.appendChild(sonando);
    panel.appendChild(textoConBrillo('p', 'b-texto lofi-texto', texto));
    return panel;
  }

  // Lo patrio (25 de mayo): escarapela hecha con CSS (pliegues celestes,
  // anillo blanco y centro celeste, con sus cintas) y guirnalda de banderines.
  function escarapela(clase) {
    var e = el('span', 'pat-escarapela ' + (clase || ''));
    e.setAttribute('aria-hidden', 'true');
    e.appendChild(el('i', 'pat-cintas'));
    e.appendChild(el('i', 'pat-roseta'));
    return e;
  }
  function banderines() {
    var g = el('span', 'pat-banderines');
    g.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 11; i++) {
      var b = el('i');
      b.style.setProperty('--n', i);
      g.appendChild(b);
    }
    return g;
  }
  // Texto patrio: franjas celestes arriba y abajo como la bandera, el sol de
  // mayo girando entre dos escarapelas y papelitos que caen detrás del texto.
  function textoPatrio(texto) {
    var panel = el('div', 'b-patrio');
    var cabeza = el('span', 'pat-cabeza');
    cabeza.setAttribute('aria-hidden', 'true');
    cabeza.appendChild(escarapela());
    var sol = el('span', 'pat-sol');
    sol.appendChild(icono('i-sol-rayos', 'pat-sol-rayos'));
    sol.appendChild(icono('i-sol-cara', 'pat-sol-cara'));
    cabeza.appendChild(sol);
    cabeza.appendChild(escarapela());
    panel.appendChild(cabeza);
    var papelitos = el('span', 'pat-papelitos');
    papelitos.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 10; i++) {
      var p = el('i');
      p.style.setProperty('--n', i);
      papelitos.appendChild(p);
    }
    panel.appendChild(papelitos);
    panel.appendChild(textoConBrillo('p', 'b-texto pat-texto', texto));
    return panel;
  }

  // Máquina de escribir: arma cada letra como un span oculto (así el texto
  // ocupa desde el principio su lugar y la caja no crece) y las va mostrando.
  // Devuelve { empezar, terminar }. Las letras van con textContent, nunca con
  // innerHTML. Cada "DELTARUNE" queda envuelta en .dr-logo.
  function maquinaDeEscribir(destino, parrafos, alEscribir) {
    var letras = [];
    parrafos.forEach(function (parrafo) {
      var renglon = el('span', 'dr-renglon');
      renglon.appendChild(el('span', 'dr-asterisco', '*'));
      var dicho = el('span', 'dr-dicho');
      String(parrafo).split(/(deltarune)/i).forEach(function (parte) {
        if (!parte) return;
        var caja = dicho;
        if (/^deltarune$/i.test(parte)) { caja = el('span', 'dr-logo'); dicho.appendChild(caja); }
        Array.from(parte).forEach(function (letra) {
          var s = el('span', 'dr-letra', letra);
          caja.appendChild(s);
          letras.push(s);
        });
      });
      renglon.appendChild(dicho);
      destino.appendChild(renglon);
    });
    var k = 0, reloj = null, listo = false;
    function terminar() {
      clearTimeout(reloj);
      for (; k < letras.length; k++) letras[k].classList.add('dr-ve');
      listo = true;
    }
    function siguiente() {
      // Si la carta o la ceremonia ya se cerró, se deja de escribir (y de sonar).
      if (!destino.isConnected || !destino.closest('dialog[open]')) { clearTimeout(reloj); return; }
      if (k >= letras.length) { listo = true; return; }
      var letra = letras[k++];
      letra.classList.add('dr-ve');
      var c = letra.textContent;
      if (alEscribir && k % 2 === 0 && /\S/.test(c)) alEscribir();
      reloj = setTimeout(siguiente, /[.,;:!?)]/.test(c) && letras[k] && letras[k].textContent === ' ' ? 240 : 34);
    }
    return {
      empezar: function () { if (reducirMovimiento) terminar(); else if (!listo && !reloj) siguiente(); },
      terminar: terminar
    };
  }

  // Texto DELTARUNE: la foto del juego como pantalla (con la corona y la copa
  // de Queen en la esquina), la barra del equipo (Kris, Susie y Ralsei con sus
  // armas y su vida) y la caja de diálogo con borde ornamentado, donde el
  // texto se escribe letra por letra con su "*" y su sonidito. Tocar la caja
  // lo completa de una.
  function textoDeltarune(b, base) {
    var panel = el('div', 'b-deltarune');
    if (b.foto) {
      var pantalla = el('figure', 'dr-pantalla');
      var img = el('img');
      img.src = base + encodeURIComponent(b.foto);
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'lazy';
      pantalla.appendChild(img);
      var reina = el('span', 'dr-reina');
      reina.setAttribute('aria-hidden', 'true');
      reina.appendChild(icono('i-corona', 'dr-corona'));
      reina.appendChild(icono('i-copa', 'dr-copa'));
      pantalla.appendChild(reina);
      panel.appendChild(pantalla);
    }
    var equipo = el('div', 'dr-equipo');
    equipo.setAttribute('aria-hidden', 'true');
    [['KRIS', 'i-espada', 'kris'], ['SUSIE', 'i-hacha-dr', 'susie'], ['RALSEI', 'i-anteojos', 'ralsei']].forEach(function (m, i) {
      var miembro = el('span', 'dr-miembro dr-miembro--' + m[2]);
      miembro.style.setProperty('--n', i);
      miembro.appendChild(icono(m[1], 'dr-arma'));
      var datos = el('span', 'dr-datos');
      datos.appendChild(el('b', null, m[0]));
      var vida = el('span', 'dr-vida');
      vida.appendChild(el('i'));
      datos.appendChild(vida);
      miembro.appendChild(datos);
      equipo.appendChild(miembro);
    });
    panel.appendChild(equipo);
    var caja = el('div', 'dr-caja');
    for (var e = 1; e <= 4; e++) {
      var esquina = el('i', 'dr-esquina dr-esquina--' + e);
      esquina.setAttribute('aria-hidden', 'true');
      caja.appendChild(esquina);
    }
    var p = el('p', 'b-texto dr-texto');
    // Para lectores de pantalla, el texto entero; las letras sueltas van ocultas.
    p.appendChild(el('span', 'solo-lector', b.texto));
    var letras = el('span', 'dr-letras');
    letras.setAttribute('aria-hidden', 'true');
    p.appendChild(letras);
    caja.appendChild(p);
    panel.appendChild(caja);
    var parrafos = String(b.texto).split('\n').filter(function (t) { return t.trim(); });
    var maquina = maquinaDeEscribir(letras, parrafos, sonido.tecla);
    caja.addEventListener('click', maquina.terminar);
    // Arranca recién cuando se ve.
    if ('IntersectionObserver' in window && !reducirMovimiento) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) { obs.disconnect(); setTimeout(maquina.empezar, 500); }
        });
      }, { threshold: 0.35 });
      obs.observe(caja);
    } else {
      maquina.terminar();
    }
    return panel;
  }

  // Tres estrellas de campeón en fila (la camiseta y la ceremonia del tema mundial).
  function estrellasDeCampeon(clase) {
    var fila = el('span', clase);
    fila.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) fila.appendChild(icono('i-campeon'));
    return fila;
  }
  // Texto mundial: una camiseta (bastones, cuello, las tres estrellas y el 10).
  function textoMundial(texto) {
    var panel = el('div', 'b-mundial');
    var cuello = el('span', 'mun-cuello');
    cuello.setAttribute('aria-hidden', 'true');
    panel.appendChild(cuello);
    panel.appendChild(estrellasDeCampeon('mun-escudo'));
    var dorsal = el('span', 'mun-dorsal', '10');
    dorsal.setAttribute('aria-hidden', 'true');
    panel.appendChild(dorsal);
    panel.appendChild(textoConBrillo('p', 'b-texto mun-texto', texto));
    return panel;
  }
  // Formación: los que estaban, parados en una cancha con su camiseta.
  function formacion(b) {
    var cancha = el('div', 'b-formacion');
    cancha.appendChild(el('h3', 'form-titulo', b.titulo));
    (b.lineas || []).forEach(function (nombres) {
      var linea = el('div', 'form-linea');
      nombres.forEach(function (nombre) {
        var j = el('span', 'form-jugador' + (nombre === b.capitan ? ' form-jugador--capitan' : ''));
        j.appendChild(el('i'));
        j.appendChild(el('span', null, nombre));
        linea.appendChild(j);
      });
      cancha.appendChild(linea);
    });
    if (b.texto) cancha.appendChild(textoConBrillo('p', 'form-texto', b.texto));
    return cancha;
  }

  function fotoSuelta(clase, archivo, base) {
    var fig = el('figure', clase);
    var img = el('img');
    img.src = base + encodeURIComponent(archivo);
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    fig.appendChild(img);
    return fig;
  }
  // Texto taller: el auto roto a un costado de la ruta, él que lo arregla y
  // ella que mira preocupada. Abajo, la foto (opcional) y el texto.
  function textoTaller(b, base) {
    var panel = el('div', 'b-taller');
    var escena = el('div', 'tal-escena');
    escena.setAttribute('aria-hidden', 'true');
    function pieza(clase, id) {
      var p = el('span', clase);
      if (id) p.appendChild(icono(id));
      escena.appendChild(p);
      return p;
    }
    pieza('tal-ruta');
    pieza('tal-cartel', 'i-cartel-ruta');
    pieza('tal-baliza', 'i-baliza');
    pieza('tal-auto', 'i-auto-roto');
    pieza('tal-guino');
    for (var i = 0; i < 4; i++) pieza('tal-humo').style.setProperty('--n', i);
    pieza('tal-ella', 'i-taller-ella').appendChild(el('i', 'tal-gota'));
    var mecanico = pieza('tal-el', 'i-taller-el');
    mecanico.appendChild(icono('i-taller-brazo', 'tal-brazo'));
    for (i = 0; i < 3; i++) pieza('tal-chispa').style.setProperty('--n', i);
    panel.appendChild(escena);
    if (b.foto) panel.appendChild(fotoSuelta('tal-foto', b.foto, base));
    panel.appendChild(textoConBrillo('p', 'b-texto tal-texto', b.texto));
    return panel;
  }
  // Texto lujan: el manto de la Virgen (azul, con estrellas y borde dorado).
  // Con foto, abajo hay un portal gótico: las puertas se abren solas cuando
  // se ve y aparece la foto. Sin foto, arriba va la Virgen.
  function textoLujan(b, base) {
    var panel = el('div', 'b-lujan');
    if (!b.foto) panel.appendChild(icono('i-virgen', 'luj-virgen'));
    panel.appendChild(textoConBrillo('p', 'b-texto luj-texto', b.texto));
    if (!b.foto) return panel;
    var portal = el('div', 'luj-portal');
    var hueco = el('div', 'luj-hueco');
    hueco.appendChild(fotoSuelta('luj-foto', b.foto, base));
    ['izq', 'der'].forEach(function (lado) {
      var hoja = el('span', 'luj-hoja luj-hoja--' + lado);
      hoja.setAttribute('aria-hidden', 'true');
      hueco.appendChild(hoja);
    });
    portal.appendChild(hueco);
    panel.appendChild(portal);
    function abrirPuertas() { portal.classList.add('luj-portal--abierto'); }
    if ('IntersectionObserver' in window && !reducirMovimiento) {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) { obs.disconnect(); setTimeout(abrirPuertas, 600); }
        });
      }, { threshold: 0.45 });
      obs.observe(portal);
    } else {
      abrirPuertas();
    }
    return panel;
  }

  // Corazones que suben, cada uno con su lugar, tamaño y ritmo.
  function corazonesQueSuben(capa, cantidad) {
    for (var i = 0; i < cantidad; i++) {
      var c = icono('i-corazon-lleno', 'amor-sube');
      c.style.setProperty('--x', (4 + (i * 61.8) % 92).toFixed(1) + '%');
      c.style.setProperty('--tam', (10 + (i * 7) % 15) + 'px');
      c.style.setProperty('--dur', (6 + (i * 1.7) % 5).toFixed(1) + 's');
      // Demora negativa: al abrir ya hay corazones por todo el alto.
      c.style.setProperty('--demora', (-(i * 2.3) % 11).toFixed(1) + 's');
      capa.appendChild(c);
    }
  }
  // Avisa una sola vez, cuando el nodo entra en pantalla.
  function alVer(nodo, umbral, hacer) {
    if (!('IntersectionObserver' in window) || reducirMovimiento) { hacer(); return; }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) { obs.disconnect(); hacer(); } });
    }, { threshold: umbral });
    obs.observe(nodo);
  }

  // Texto sushi: la foto arranca tapada por seis piezas. Cada toque se come
  // una; cuando no queda ninguna aparece lo marcado con *...* como cartel.
  function textoSushi(b, base) {
    var panel = el('div', 'b-sushi');
    var partes = String(b.texto).split(/\*([^*\n]+)\*/);
    if (partes[0].trim()) panel.appendChild(el('p', 'b-texto sus-texto', partes[0].trim()));
    var tabla = el('div', 'sus-tabla');
    tabla.appendChild(fotoSuelta('sus-foto', b.foto, base));
    var piezas = ['salmon', 'maki', 'palta', 'sesamo', 'atun', 'hot'];
    var quedan = piezas.length;
    var pie = el('div', 'sus-pie');
    var cuantas = el('p', 'sus-cuantas');
    cuantas.setAttribute('role', 'status');
    function contar() { cuantas.textContent = quedan === piezas.length ? 'Tocá los sushis para comerlos' : quedan === 1 ? 'Queda uno' : 'Quedan ' + quedan; }
    contar();
    piezas.forEach(function (nombre, i) {
      var t = el('button', 'sus-pieza');
      t.type = 'button';
      t.style.setProperty('--n', i);
      t.setAttribute('aria-label', 'Comer el sushi ' + (i + 1));
      t.appendChild(icono('i-sushi-' + nombre));
      var nam = el('span', 'sus-nam', 'ñam');
      nam.setAttribute('aria-hidden', 'true');
      t.appendChild(nam);
      t.addEventListener('click', function () {
        if (t.disabled) return;
        t.disabled = true;
        t.classList.add('sus-pieza--comida');
        quedan--;
        if (quedan) { contar(); sonido.tecla(); return; }
        panel.classList.add('b-sushi--listo');
        cuantas.textContent = '';
        sonido.reabrir();
      });
      tabla.appendChild(t);
    });
    panel.appendChild(tabla);
    pie.appendChild(cuantas);
    if (partes[1]) {
      var cartel = el('p', 'sus-cartel');
      ['izq', 'der'].forEach(function (lado, k) {
        if (k) cartel.appendChild(el('strong', null, partes[1] + (partes[2] || '').trim()));
        var farol = el('i', 'sus-farol sus-farol--' + lado);
        farol.setAttribute('aria-hidden', 'true');
        cartel.appendChild(farol);
      });
      pie.appendChild(cartel);
    }
    panel.appendChild(pie);
    return panel;
  }

  // Pila "calculadora": la foto sale en la pantalla y se cambia con las
  // teclas de su número, o con el igual (la siguiente).
  function calculadora(fotos, base) {
    var calcu = el('div', 'b-calcu');
    var pantalla = el('div', 'cal-pantalla');
    var linea = el('p', 'cal-linea');
    linea.appendChild(el('span', null, 'Tocá las teclas'));
    var cuenta = el('b');
    linea.appendChild(cuenta);
    pantalla.appendChild(linea);
    var visor = el('div', 'cal-visor');
    var figuras = fotos.map(function (f) {
      var fig = fotoSuelta('cal-foto', f.archivo, base);
      fig.querySelector('img').alt = f.pie || '';
      visor.appendChild(fig);
      return fig;
    });
    pantalla.appendChild(visor);
    calcu.appendChild(pantalla);
    var adorno = el('div', 'cal-chicas');
    adorno.setAttribute('aria-hidden', 'true');
    ['sen', 'cos', 'tan', 'log', 'x²', '√'].forEach(function (t) { adorno.appendChild(el('span', null, t)); });
    calcu.appendChild(adorno);
    var teclas = el('div', 'cal-teclas');
    var numeros = [];
    var actual = 0;
    function mostrar(k) {
      actual = k;
      figuras.forEach(function (fig, i) {
        fig.classList.toggle('cal-foto--ve', i === k);
        fig.setAttribute('aria-hidden', String(i !== k));
        numeros[i].setAttribute('aria-pressed', String(i === k));
      });
      cuenta.textContent = (k + 1) + ' / ' + fotos.length;
    }
    fotos.forEach(function (f, i) {
      var t = el('button', 'cal-tecla', String(i + 1));
      t.type = 'button';
      t.setAttribute('aria-label', 'Ver la foto ' + (i + 1));
      t.addEventListener('click', function () { sonido.tecla(); mostrar(i); });
      numeros.push(t);
      teclas.appendChild(t);
    });
    var igual = el('button', 'cal-tecla cal-tecla--igual', '=');
    igual.type = 'button';
    igual.setAttribute('aria-label', 'Ver la foto siguiente');
    igual.addEventListener('click', function () { sonido.tecla(); mostrar((actual + 1) % fotos.length); });
    teclas.appendChild(igual);
    calcu.appendChild(teclas);
    mostrar(0);
    return calcu;
  }

  // Texto apunte: hoja cuadriculada de cuaderno. Lo marcado con *...* se
  // resalta con fibrón y lo marcado con ~...~ cae como un sello.
  function textoApunte(texto) {
    var hoja = el('div', 'b-apunte');
    var p = el('p', 'apu-texto');
    String(texto).split(/(\*[^*\n]+\*|~[^~\n]+~)/).forEach(function (parte) {
      if (!parte) return;
      var marca = parte.length > 2 && parte.charAt(0) === parte.charAt(parte.length - 1) ? parte.charAt(0) : '';
      if (marca === '*') p.appendChild(el('mark', 'apu-fibron', parte.slice(1, -1)));
      else if (marca === '~') hoja.dataset.sello = parte.slice(1, -1);
      else p.appendChild(document.createTextNode(parte));
    });
    hoja.appendChild(p);
    if (hoja.dataset.sello) hoja.appendChild(el('p', 'apu-sello', hoja.dataset.sello));
    alVer(hoja, 0.6, function () { hoja.classList.add('b-apunte--ve'); });
    return hoja;
  }

  // Pila "hilo": el hilo rojo del destino. Las fotos van una abajo de la otra,
  // cosidas, y el hilo se dibuja de una a la siguiente a medida que se baja.
  // El último tramo termina en el centro, donde arranca el bloque que sigue.
  function hiloRojo(fotos, base) {
    var caja = el('div', 'b-hilo');
    function tramo(desde, hasta) {
      var svg = svgEl('svg', { viewBox: '0 0 300 74', 'class': 'hil-tramo', 'aria-hidden': 'true' });
      var m = (desde + hasta) / 2;
      var s = hasta >= desde ? 1 : -1;
      // Baja, hace un rulo en el medio y llega derecho.
      var d = 'M' + desde + ' 0C' + desde + ' 44 ' + (m + 34 * s) + ' 66 ' + (m + 36 * s) + ' 38C' + (m + 37 * s) + ' 16 ' + (m - 8 * s) + ' 16 ' + (m - 4 * s) + ' 40C' + (m - 1 * s) + ' 58 ' + hasta + ' 50 ' + hasta + ' 74';
      svg.appendChild(svgEl('path', { d: d, pathLength: 1 }));
      caja.appendChild(svg);
      alVer(svg, 0.5, function () { svg.classList.add('hil-tramo--ve'); });
    }
    tramo(150, 117);
    fotos.forEach(function (f, i) {
      var lado = i % 2 ? 'der' : 'izq';
      var fig = fotoSuelta('hil-foto hil-foto--' + lado, f.archivo, base);
      fig.querySelector('img').alt = f.pie || '';
      if (f.pie) fig.appendChild(el('figcaption', null, f.pie));
      fig.appendChild(icono('i-corazon-lleno', 'hil-nudo'));
      caja.appendChild(fig);
      alVer(fig, 0.25, function () { fig.classList.add('hil-foto--ve'); });
      tramo(i % 2 ? 183 : 117, i === fotos.length - 1 ? 150 : i % 2 ? 117 : 183);
    });
    return caja;
  }

  // Texto amor: las palabras llegan de a una (cada vez que una se repite, sale
  // más grande) y lo marcado con ~...~ va adentro de un corazón que se llena
  // hasta arriba y estalla en corazoncitos. Arranca cuando se ve; tocar el
  // corazón lo hace estallar de nuevo.
  function textoAmor(texto) {
    var panel = el('div', 'b-amor');
    var fondo = el('span', 'amor-fondo');
    fondo.setAttribute('aria-hidden', 'true');
    corazonesQueSuben(fondo, 9);
    panel.appendChild(fondo);
    var partes = String(texto).split(/~([^~\n]+)~/);
    var veces = {};
    var orden = 0;
    function renglon(t) {
      if (!t || !t.trim()) return;
      var p = el('p', 'b-texto amor-texto');
      t.trim().split(/\s+/).forEach(function (palabra, i) {
        if (i) p.appendChild(document.createTextNode(' '));
        var clave = palabra.toLowerCase().replace(/[.,;:!?¡¿]/g, '');
        // Las cortas (de, un, y) no cuentan como repetidas.
        veces[clave] = clave.length > 3 ? (veces[clave] || 0) + 1 : 1;
        var s = el('span', 'amor-palabra', palabra);
        s.style.setProperty('--n', orden++);
        s.style.setProperty('--vez', Math.min(veces[clave], 4) - 1);
        p.appendChild(s);
      });
      panel.appendChild(p);
    }
    renglon(partes[0]);
    if (partes[1]) {
      var corazon = el('button', 'amor-corazon');
      corazon.type = 'button';
      corazon.style.setProperty('--n', orden);
      orden += 8;
      corazon.appendChild(corazonQueSeLlena());
      corazon.appendChild(el('span', 'amor-adentro', partes[1]));
      for (var i = 0; i < 16; i++) {
        var c = icono('i-corazon-lleno', 'amor-estalla');
        var angulo = (i / 16) * Math.PI * 2;
        var lejos = 105 + (i * 37) % 60;
        c.style.setProperty('--dx', (Math.cos(angulo) * lejos).toFixed(0) + 'px');
        c.style.setProperty('--dy', (Math.sin(angulo) * lejos).toFixed(0) + 'px');
        c.style.setProperty('--tam', (12 + (i * 5) % 13) + 'px');
        corazon.appendChild(c);
      }
      corazon.addEventListener('click', function () {
        if (reducirMovimiento) return;
        corazon.classList.remove('amor-corazon--otra');
        void corazon.offsetWidth;
        corazon.classList.add('amor-corazon--otra');
      });
      panel.appendChild(corazon);
      renglon(partes.slice(2).join(' '));
    }
    alVer(panel, 0.4, function () { panel.classList.add('b-amor--vive'); });
    return panel;
  }
  function corazonQueSeLlena() {
    var FORMA = 'M50 90C50 90 8 63 8 35C8 20 19 11 31 11C40 11 47 16 50 24C53 16 60 11 69 11C81 11 92 20 92 35C92 63 50 90 50 90Z';
    var svg = svgEl('svg', { viewBox: '0 0 100 100', 'class': 'amor-vaso', 'aria-hidden': 'true' });
    var recorte = svgEl('clipPath', { id: 'amor-recorte' });
    recorte.appendChild(svgEl('path', { d: FORMA }));
    svg.appendChild(recorte);
    svg.appendChild(svgEl('path', { d: FORMA, fill: 'rgba(255, 205, 220, 0.12)' }));
    var adentro = svgEl('g', { 'clip-path': 'url(#amor-recorte)' });
    var nivel = svgEl('g', { 'class': 'amor-nivel' });
    // Dos olas del ancho de dos corazones: se corren un período y repiten.
    nivel.appendChild(svgEl('path', { 'class': 'amor-ola amor-ola--atras', d: 'M-100 9Q-87.5 3-75 9T-50 9T-25 9T0 9T25 9T50 9T75 9T100 9T125 9V120H-100Z', fill: '#ff8fb0' }));
    nivel.appendChild(svgEl('path', { 'class': 'amor-ola', d: 'M-100 11Q-87.5 17-75 11T-50 11T-25 11T0 11T25 11T50 11T75 11T100 11T125 11V120H-100Z', fill: 'url(#g-amor-lleno)' }));
    adentro.appendChild(nivel);
    svg.appendChild(adentro);
    svg.appendChild(svgEl('path', { d: FORMA, fill: 'none', stroke: '#ffd9e3', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    svg.appendChild(svgEl('path', { d: 'M17 36C17 26 23 20 31 19.5', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.7, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    return svg;
  }

  function bloque(b, base) {
    if (b.tipo === 'texto' && b.estilo === 'amor') return textoAmor(b.texto);
    if (b.tipo === 'texto' && b.estilo === 'sushi') return textoSushi(b, base);
    if (b.tipo === 'texto' && b.estilo === 'apunte') return textoApunte(b.texto);
    if (b.tipo === 'pila' && b.marco === 'calculadora') return calculadora(b.fotos, base);
    if (b.tipo === 'pila' && b.marco === 'hilo') return hiloRojo(b.fotos, base);
    if (b.tipo === 'texto' && b.estilo === 'taller') return textoTaller(b, base);
    if (b.tipo === 'texto' && b.estilo === 'lujan') return textoLujan(b, base);
    if (b.tipo === 'formacion') return formacion(b);
    if (b.tipo === 'texto' && b.estilo === 'mundial') return textoMundial(b.texto);
    if (b.tipo === 'video') return videoConMarco(b, base);
    if (b.tipo === 'texto' && b.estilo === 'deltarune') return textoDeltarune(b, base);
    if (b.tipo === 'texto' && b.estilo === 'vikingo') return textoVikingo(b.texto);
    if (b.tipo === 'texto' && b.estilo === 'lofi') return textoLofi(b, base);
    if (b.tipo === 'texto' && b.estilo === 'patrio') return textoPatrio(b.texto);
    if (b.tipo === 'texto' && b.estilo === 'velas') return textoConVelas(b.texto);
    if (b.tipo === 'pila' && Array.isArray(b.fotos) && b.fotos.length) return pilaDeFotos(b.fotos, base, b.marco, b.sonido);
    if (b.tipo === 'texto' && b.estilo === 'navidad') return textoNavideno(b.texto);
    if (b.tipo === 'texto' && b.estilo === 'misterio') return textoMisterioso(b.texto);
    if (b.tipo === 'texto') return textoConBrillo('p', 'b-texto', b.texto);
    if (b.tipo === 'cupon') {
      var c = el('div', 'b-cupon');
      c.appendChild(el('span', 'b-cupon-titulo', 'Vale por'));
      c.appendChild(el('span', 'b-cupon-texto', b.texto));
      return c;
    }
    if (b.tipo === 'enlace') {
      // La URL ya se validó al construir (solo http/https); se revisa igual acá.
      if (!/^https?:\/\//i.test(b.url)) return el('p', 'b-texto', b.texto);
      var a = el('a', 'b-enlace', b.texto);
      a.href = b.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.appendChild(icono('i-flecha'));
      return a;
    }
    if (b.tipo === 'foto' || b.tipo === 'dibujo') {
      var fig = el('figure', 'b-' + b.tipo);
      var img = el('img');
      img.src = base + encodeURIComponent(b.archivo);
      img.alt = b.pie || '';
      img.decoding = 'async';
      img.loading = 'lazy';
      fig.appendChild(img);
      if (b.pie) fig.appendChild(el('figcaption', null, b.pie));
      return fig;
    }
    if (b.tipo === 'audio' || b.tipo === 'video') {
      var envoltura = el('figure', 'b-' + b.tipo);
      var m = el(b.tipo);
      m.src = base + encodeURIComponent(b.archivo);
      m.controls = true;
      m.preload = 'metadata';
      if (b.tipo === 'video') m.setAttribute('playsinline', '');
      envoltura.appendChild(m);
      if (b.pie) envoltura.appendChild(el('figcaption', null, b.pie));
      return envoltura;
    }
    return null;
  }

  function mostrarDia(n, dia, desde) {
    var base = 'dias/' + String(n).padStart(2, '0') + '/';
    document.getElementById('dia-fecha').textContent = F.fechaLarga(F.fechaDePuerta(n));
    document.getElementById('dia-titulo').textContent = dia.titulo;
    document.getElementById('dia-etiqueta').textContent = typeof dia.etiqueta === 'string' ? dia.etiqueta : '';
    cuerpo.textContent = '';
    (dia.bloques || []).forEach(function (b, i) {
      var nodo = bloque(b, base);
      if (!nodo) return;
      nodo.style.setProperty('--i', i);
      cuerpo.appendChild(nodo);
    });
    dialogo.classList.toggle('dia--final', n === F.TOTAL);
    var tema = temaConocido(dia.tema);
    TEMAS.forEach(function (t) { dialogo.classList.toggle('dia--' + t, t === tema); });
    document.getElementById('sello-icono').setAttribute('href', '#' + (SELLO_DE_TEMA[tema] || 'i-corazon'));
    // La carta sale desde la estrella que se tocó.
    carta.style.setProperty('--desde-x', (desde.x - innerWidth / 2).toFixed(0) + 'px');
    carta.style.setProperty('--desde-y', (desde.y - innerHeight / 2).toFixed(0) + 'px');
    dialogo.showModal();
    cuerpo.scrollTop = 0;
  }

  function pedirDia(n) {
    return fetch('dias/' + String(n).padStart(2, '0') + '/dia.json', { cache: 'no-cache' })
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); });
  }

  // ---------- Sonido ----------
  // Campanitas sintetizadas en el momento con Web Audio (sin archivos):
  // cada nota suma parciales inarmónicos como una campana de cristal y pasa
  // por una reverberación larga, para que suene a cajita de música en el cielo.
  // El navegador solo deja sonar después de un toque, y todos los sonidos
  // salen de toques de ella.
  var audio = null;
  var salida = null;
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

  function prepararAudio() {
    if (!audio) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audio = new Ctx();
      salida = audio.createGain();
      salida.gain.value = 0.55;
      // Reverberación: un eco de ruido que se apaga en ~2,8 s.
      var largo = Math.floor(audio.sampleRate * 2.8);
      var impulso = audio.createBuffer(2, largo, audio.sampleRate);
      for (var c = 0; c < 2; c++) {
        var datos = impulso.getChannelData(c);
        for (var i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / largo, 3);
      }
      var reverb = audio.createConvolver();
      reverb.buffer = impulso;
      var mojado = audio.createGain();
      mojado.gain.value = 0.45;
      salida.connect(audio.destination);
      salida.connect(reverb);
      reverb.connect(mojado);
      mojado.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  function campana(t, frec, vol, dur) {
    [[1, 1], [2.76, 0.35], [5.4, 0.15], [8.93, 0.06]].forEach(function (p) {
      var o = audio.createOscillator();
      var g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = frec * p[0];
      var fin = t + dur / (p[0] > 2 ? 2.5 : 1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * p[1], t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, fin);
      o.connect(g);
      g.connect(salida);
      o.start(t);
      o.stop(fin + 0.05);
    });
  }

  // Un colchón grave y suave que crece, como el cielo que se abre.
  function colchon(t, frec, vol, dur) {
    [1, 1.5, 2].forEach(function (m) {
      var o = audio.createOscillator();
      var g = audio.createGain();
      o.type = 'triangle';
      o.frequency.value = frec * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol / m, t + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(salida);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  // Sonidos de 8 bits (tema deltarune): onda cuadrada corta.
  function chip(t, frec, vol, dur, tipo) {
    var o = audio.createOscillator();
    var g = audio.createGain();
    o.type = tipo || 'square';
    o.frequency.value = frec;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.setValueAtTime(vol, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(salida);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  var sonido = {
    // Tema deltarune. Llamada: dos notas que suben.
    llamadaChip: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.02;
      chip(t, 659.25, 0.05, 0.12);
      chip(t + 0.12, 987.77, 0.05, 0.22);
    },
    // Guardar: arpegio que sube y un brillo agudo, como al guardar la partida.
    guardar: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.02;
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach(function (f, k) { chip(t + k * 0.06, f, 0.045, 0.14); });
      chip(t + 0.42, 2093, 0.035, 0.5, 'triangle');
      chip(t + 0.5, 2637.02, 0.03, 0.6, 'triangle');
    },
    // Cada letra de la caja de diálogo: un "bip" muy corto y bajito. No
    // arranca el audio por su cuenta: suena solo si ya hubo un toque.
    tecla: function () {
      if (!audio || audio.state !== 'running') return;
      chip(audio.currentTime + 0.005, 330 + Math.random() * 30, 0.018, 0.045);
    },
    // Pasar de foto en la pila deltarune.
    paso: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.01;
      chip(t, 880, 0.035, 0.06);
      chip(t + 0.06, 1318.51, 0.03, 0.09);
    },
    // La estrella viaja al centro: dos notas que suben.
    llamada: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.02;
      campana(t, PENTA[2], 0.12, 1.8);
      campana(t + 0.16, PENTA[5], 0.1, 2.2);
    },
    // "Abrir": la varita (escala que sube) y, en el estallido, el acorde
    // con una lluvia de campanitas agudas.
    abrir: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.02;
      for (var i = 0; i < 6; i++) campana(t + i * 0.075, PENTA[i + 2], 0.05 + i * 0.012, 0.9);
      var e = t + 0.48;
      colchon(e - 0.1, 130.81, 0.07, 3.2);
      [523.25, 659.25, 783.99, 987.77].forEach(function (f, k) { campana(e + k * 0.02, f, 0.13, 3.2); });
      for (var j = 0; j < 12; j++) {
        campana(e + 0.15 + j * 0.09 + Math.random() * 0.05, PENTA[5 + Math.floor(Math.random() * 6)], 0.07 * (1 - j / 14), 1.4);
      }
    },
    // Tema lujan: el campanario. Campanas graves a vuelo, en fa como la
    // canción que se va apagando, y una lluvia de agudas arriba.
    campanario: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.02;
      colchon(t + 0.35, 87.31, 0.08, 4);
      [174.61, 261.63, 220, 349.23, 261.63, 440, 349.23, 523.25].forEach(function (f, k) {
        campana(t + 0.45 + k * 0.24, f, 0.15 - k * 0.008, 3.4);
      });
      for (var j = 0; j < 9; j++) campana(t + 0.6 + j * 0.13, [698.46, 880, 1046.5, 1396.91][j % 4], 0.05 * (1 - j / 12), 1.6);
    },
    // Abrir una estrella que ya se abrió: una sola campanita.
    reabrir: function () {
      if (!prepararAudio()) return;
      var t = audio.currentTime + 0.02;
      campana(t, PENTA[4], 0.09, 1.6);
      campana(t + 0.09, PENTA[7], 0.06, 1.6);
    }
  };

  // ---------- Ceremonia de la primera apertura ----------
  // La estrella viaja al centro, crece y dice "Abrir". Al tocar, se carga,
  // estalla en luz (destello que cubre la pantalla, ondas, nebulosa,
  // estrellas fugaces y chispas de colores) y de ese brillo sale la carta.

  var dlgCer = document.getElementById('ceremonia');
  var cerEfectos = document.getElementById('ceremonia-efectos');
  var cerRanura = document.getElementById('ceremonia-ranura');
  var cerEstrella = document.getElementById('ceremonia-estrella');
  var cerAbrir = document.getElementById('ceremonia-abrir');
  var cerForma = document.getElementById('ceremonia-forma');
  var cerTema = document.getElementById('ceremonia-tema');
  var cerLinea = document.getElementById('ceremonia-linea');
  var enCeremonia = null; // { n, btn, pedido, abriendo, tema }

  // ---------- Canción de la ceremonia (temas mundial y lujan) ----------

  // La canción suena desde que se toca la estrella hasta "Abrir" (o hasta que
  // se vuelve al cielo). El play() va en el mismo toque: el celu no la deja
  // arrancar después de una descarga.
  var musica = null;
  function empezarMusica(n) {
    cortarMusica(0);
    var m = musica = new Audio('dias/' + String(n).padStart(2, '0') + '/ceremonia.mp3');
    m.loop = true;
    ['play', 'pause', 'volumechange'].forEach(function (e) { m.addEventListener(e, rotularMusica); });
    m.play().catch(rotularMusica);
  }
  function rotularMusica() {
    var boton = dlgCer.querySelector('.mun-mudo');
    if (!boton || !musica) return;
    var suena = !musica.paused && !musica.muted;
    boton.parentNode.classList.toggle('mun-sonando--quieto', !suena);
    boton.setAttribute('aria-label', suena ? 'Silenciar la canción' : 'Activar la canción');
    boton.title = suena ? 'Silenciar' : 'Activar';
    boton.querySelector('use').setAttribute('href', suena ? '#i-sonido' : '#i-mudo');
  }
  // Baja de a poco y se corta. En el iPhone el volumen no se puede cambiar
  // desde la página: ahí suena igual hasta el corte.
  function cortarMusica(ms) {
    var m = musica;
    if (!m) return;
    musica = null;
    var inicio = performance.now(), desde = m.volume;
    var reloj = setInterval(function () {
      var x = ms ? Math.min(1, (performance.now() - inicio) / ms) : 1;
      m.volume = desde * (1 - x);
      if (x < 1) return;
      clearInterval(reloj);
      m.pause();
      m.removeAttribute('src');
      m.load();
    }, ms ? 40 : 0);
  }
  // Si bloquea el celu o cambia de pestaña, la canción espera.
  document.addEventListener('visibilitychange', function () {
    if (!musica) return;
    if (document.visibilityState === 'visible') musica.play().catch(rotularMusica); else musica.pause();
  });

  // "Sonando: ..." con su botón de silencio, al final de la escena. El nombre
  // de la canción viene con el día.
  function cartelSonando(c, escena) {
    var sonando = el('div', 'mun-sonando mun-pieza');
    var eq = el('span', 'mun-eq');
    eq.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 4; i++) eq.appendChild(el('i'));
    sonando.appendChild(eq);
    var cancion = el('span', 'mun-cancion', 'Sonando');
    sonando.appendChild(cancion);
    var mudo = el('button', 'mun-mudo');
    mudo.type = 'button';
    mudo.appendChild(icono('i-sonido'));
    mudo.addEventListener('click', function () {
      if (!musica) return;
      if (musica.paused) { musica.muted = false; musica.play().catch(rotularMusica); } else musica.muted = !musica.muted;
    });
    sonando.appendChild(mudo);
    escena.appendChild(sonando);
    rotularMusica();
    c.pedido.then(function (dia) {
      if (enCeremonia === c && dia.cancion) cancion.textContent = 'Sonando: ' + dia.cancion;
    }).catch(function () { /* se avisa al tocar "Abrir" */ });
  }

  // ---------- Tema lujan: la basílica de noche ----------

  // La basílica al fondo, con la estrella entre las dos torres; abajo, las
  // velas de los peregrinos; arriba, palomas que cruzan.
  function decorarLujan(c) {
    var i, p;
    cerTema.appendChild(el('span', 'luj-resplandor'));
    for (i = 0; i < 3; i++) {
      p = el('span', 'luj-paloma');
      p.style.setProperty('--n', i);
      p.appendChild(icono('i-paloma'));
      cerTema.appendChild(p);
    }
    cerTema.appendChild(icono('i-basilica', 'luj-basilica'));
    var velas = el('span', 'luj-velas');
    for (i = 0; i < 26; i++) {
      p = el('i');
      p.style.left = ((i + 0.2 + Math.random() * 0.6) / 26 * 100).toFixed(1) + '%';
      p.style.bottom = (Math.random() * 26).toFixed(0) + 'px';
      p.style.setProperty('--dur', (0.9 + Math.random() * 1.1).toFixed(2) + 's');
      p.style.setProperty('--demora', (-Math.random() * 2).toFixed(2) + 's');
      velas.appendChild(p);
    }
    cerTema.appendChild(velas);
    cartelSonando(c, dlgCer.querySelector('.cer-escena'));
  }
  // Al estallar, una bandada de palomas sale de la estrella hacia arriba.
  function bandada(x, y) {
    for (var i = 0; i < 11; i++) {
      var p = el('span', 'luj-vuela');
      var lado = i % 2 ? 1 : -1;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.setProperty('--dx', (lado * (0.08 + Math.random() * 0.5) * innerWidth).toFixed(0) + 'px');
      p.style.setProperty('--dy', (-(0.35 + Math.random() * 0.45) * innerHeight).toFixed(0) + 'px');
      p.style.setProperty('--lado', lado);
      p.style.setProperty('--dur', (1300 + Math.random() * 700).toFixed(0) + 'ms');
      p.style.setProperty('--demora', (i * 45) + 'ms');
      p.appendChild(icono('i-paloma'));
      cerEfectos.appendChild(p);
    }
  }

  // ---------- Tema mundial: el estadio y el confeti ----------

  function decorarEstadio(c) {
    ['izq', 'der'].forEach(function (lado) { cerTema.appendChild(el('span', 'mun-reflector mun-reflector--' + lado)); });
    var i, p;
    for (i = 0; i < 22; i++) {
      p = el('i', 'mun-papelito mun-papelito--' + (i % 4));
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.setProperty('--dur', (5 + Math.random() * 5).toFixed(1) + 's');
      p.style.setProperty('--demora', (-Math.random() * 10).toFixed(1) + 's');
      p.style.setProperty('--dx', (Math.random() * 80 - 40).toFixed(0) + 'px');
      cerTema.appendChild(p);
    }
    var tribuna = el('span', 'mun-tribuna');
    tribuna.appendChild(icono('i-tribuna'));
    for (i = 0; i < 34; i++) {
      p = el('i');
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.top = (30 + Math.random() * 66).toFixed(1) + '%';
      p.style.setProperty('--dur', (1.6 + Math.random() * 3).toFixed(1) + 's');
      p.style.setProperty('--demora', (-Math.random() * 4).toFixed(1) + 's');
      tribuna.appendChild(p);
    }
    cerTema.appendChild(tribuna);
    cerTema.appendChild(icono('i-bandera', 'mun-bandera mun-bandera--izq'));
    cerTema.appendChild(icono('i-bandera', 'mun-bandera mun-bandera--der'));
    dlgCer.querySelector('.cer-orbita').appendChild(icono('i-pelota', 'mun-pelota mun-pieza'));

    // Las tres estrellas y la cuarta, que espera vacía hasta que se abre.
    var escena = dlgCer.querySelector('.cer-escena');
    var fila = estrellasDeCampeon('mun-estrellas mun-pieza');
    var cuarta = el('span', 'mun-cuarta');
    cuarta.appendChild(icono('i-campeon-vacia'));
    cuarta.appendChild(icono('i-estrella-arg', 'mun-cuarta-llena'));
    fila.appendChild(cuarta);
    escena.insertBefore(fila, escena.firstChild);

    var tablero = el('div', 'mun-tablero mun-pieza');
    var pasa = el('p', null, 'VAMOS ARGENTINA');
    tablero.appendChild(pasa);
    escena.appendChild(tablero);
    cartelSonando(c, escena);

    // Las frases vienen con el día (cifrado en el repo): acá no va ningún
    // texto personal.
    c.pedido.then(function (dia) {
      if (enCeremonia !== c) return;
      if (!Array.isArray(dia.tablero) || !dia.tablero.length) return;
      pasa.textContent = '';
      var letras = 0;
      dia.tablero.forEach(function (frase, k) {
        if (k) pasa.appendChild(document.createTextNode('  ·  '));
        pasa.appendChild(textoConBrillo('span', null, frase));
        letras += frase.length + 5;
      });
      pasa.style.setProperty('--dur', Math.max(12, letras * 0.17).toFixed(0) + 's');
    }).catch(function () { /* se avisa al tocar "Abrir" */ });
  }

  // Confeti celeste, blanco y dorado en un solo lienzo. Arranca en la
  // ceremonia y pasa a la carta (pasarConfeti) para seguir cayendo por delante.
  var lienzoConfeti = null;
  function confeti(x, y) {
    if (reducirMovimiento) return;
    var lienzo = lienzoConfeti = el('canvas', 'confeti');
    lienzo.setAttribute('aria-hidden', 'true');
    var ctx = lienzo.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var ancho = innerWidth, alto = innerHeight;
    lienzo.width = ancho * dpr;
    lienzo.height = alto * dpr;
    var fuerza = Math.max(1, Math.sqrt(Math.max(ancho, alto) / 760));
    var COLORES = ['#74acdf', '#ffffff', '#a9d1f2', '#74acdf', '#ffffff', '#f6b40e'];
    var piezas = [];
    for (var i = 0; i < 240; i++) {
      var ang = Math.random() * Math.PI * 2, vel = (3 + Math.random() * 12) * fuerza;
      piezas.push({
        x: x, y: y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 6 * fuerza,
        w: 5 + Math.random() * 6, h: 8 + Math.random() * 8,
        rot: Math.random() * 6, vr: Math.random() * 0.3 - 0.15, osc: Math.random() * 6, color: COLORES[i % COLORES.length]
      });
    }
    cerEfectos.appendChild(lienzo);
    var antes = 0;
    function cuadro(t) {
      if (lienzoConfeti !== lienzo) return;
      // Mismo ritmo en pantallas de 60 y de 120 cuadros por segundo.
      var paso = antes ? Math.min(3, (t - antes) / 16.7) : 1;
      antes = t;
      var roce = Math.pow(0.985, paso);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ancho, alto);
      piezas = piezas.filter(function (p) { return p.y < alto + 30; });
      piezas.forEach(function (p) {
        p.vx *= roce;
        p.vy = Math.min(p.vy * roce + 0.16 * paso, 4.5);
        p.osc += 0.12 * paso;
        p.rot += p.vr * paso;
        p.x += (p.vx + Math.sin(p.osc) * 0.8) * paso;
        p.y += p.vy * paso;
        var c = Math.cos(p.rot), s = Math.sin(p.rot), giro = Math.cos(p.osc);
        ctx.setTransform(dpr * c, dpr * s, -dpr * s * giro, dpr * c * giro, dpr * p.x, dpr * p.y);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        // El blanco lleva borde celeste para verse sobre el papel de la carta.
        if (p.color === '#ffffff') { ctx.strokeStyle = 'rgba(116,172,223,0.6)'; ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      });
      if (piezas.length) requestAnimationFrame(cuadro); else sacarConfeti();
    }
    requestAnimationFrame(cuadro);
  }
  function pasarConfeti() { if (lienzoConfeti) dialogo.appendChild(lienzoConfeti); }
  function sacarConfeti() {
    if (lienzoConfeti) lienzoConfeti.remove();
    lienzoConfeti = null;
  }

  // Decorado de la ceremonia según el tema del día. DELTARUNE: el mundo
  // oscuro (cuadrícula que se desplaza y emblema alado detrás de la estrella),
  // la estrella como punto de guardado y una línea que se escribe sola.
  function decorarCeremonia(tema) {
    cerTema.textContent = '';
    cerLinea.textContent = '';
    var emblemaViejo = dlgCer.querySelector('.cer-escena > .cer-emblema');
    if (emblemaViejo) emblemaViejo.remove();
    dlgCer.querySelectorAll('.mun-pieza').forEach(function (p) { p.remove(); });
    cerLinea.hidden = tema !== 'deltarune';
    cerForma.setAttribute('href', '#' + dibujoDe(tema));
    if (tema === 'mundial') { decorarEstadio(enCeremonia); return null; }
    if (tema === 'lujan') { decorarLujan(enCeremonia); return null; }
    if (tema === 'amor') { corazonesQueSuben(cerTema, 18); return null; }
    if (tema !== 'deltarune') return null;
    cerTema.appendChild(el('span', 'cer-cuadricula'));
    // El emblema va arriba de todo, en la columna de la escena (así nunca
    // tapa el título ni la estrella, sea cual sea el alto de la pantalla).
    var escena = dlgCer.querySelector('.cer-escena');
    escena.insertBefore(icono('i-emblema', 'cer-emblema'), escena.firstChild);
    var guardado = el('div', 'cer-guardado');
    guardado.appendChild(icono('i-alma', 'cer-guardado-alma'));
    guardado.appendChild(el('span', null, 'Guardaste este recuerdo.'));
    cerTema.appendChild(guardado);
    var maquina = maquinaDeEscribir(cerLinea, ['(Una estrella brilla en la oscuridad. Te llena de DETERMINACIÓN.)'], sonido.tecla);
    setTimeout(maquina.empezar, 1150);
    return maquina;
  }

  // Estallido pixelado: cuadraditos amarillos y blancos que salen en ocho
  // direcciones a saltos, como las chispas de un juego de 8 bits.
  function pixeles(x, y, cantidad) {
    if (reducirMovimiento) return;
    var alcance = Math.max(innerWidth, innerHeight) * 0.38;
    for (var i = 0; i < cantidad; i++) {
      var p = el('span', 'pixel' + (i % 3 === 0 ? ' pixel--blanco' : i % 3 === 1 ? ' pixel--naranja' : ''));
      var angulo = Math.round((i / cantidad) * 16) * (Math.PI / 8) + (Math.random() - 0.5) * 0.25;
      var distancia = 60 + Math.random() * alcance;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.setProperty('--dx', (Math.cos(angulo) * distancia).toFixed(0) + 'px');
      p.style.setProperty('--dy', (Math.sin(angulo) * distancia).toFixed(0) + 'px');
      p.style.setProperty('--dur', (700 + Math.random() * 600).toFixed(0) + 'ms');
      p.style.setProperty('--tam', (4 + Math.floor(Math.random() * 3) * 3) + 'px');
      cerEfectos.appendChild(p);
      p.addEventListener('animationend', function (e) { e.target.remove(); });
    }
  }

  function ceremonia(btn, n, centro) {
    if (enCeremonia) return;
    var pedido = pedirDia(n);
    pedido.catch(function () { /* se avisa recién al tocar "Abrir" */ });
    var tema = temaDe(n);
    enCeremonia = { n: n, btn: btn, pedido: pedido, abriendo: false, tema: tema };
    var titulo = document.getElementById('ceremonia-titulo');
    titulo.textContent = '';
    titulo.appendChild(el('span', 'cer-numero', n === F.TOTAL ? 'La última estrella' : 'Estrella ' + n));
    titulo.appendChild(el('span', 'cer-fecha', F.fechaLarga(F.fechaDePuerta(n))));
    dlgCer.className = 'ceremonia' + (n === F.TOTAL ? ' ceremonia--final' : '') + (tema ? ' ceremonia--' + tema : '');
    cerEfectos.textContent = '';
    btn.classList.add('estrella--elegida');
    if (tema === 'deltarune') sonido.llamadaChip(); else if (TEMAS_CON_MUSICA.indexOf(tema) !== -1) empezarMusica(n); else sonido.llamada();
    dlgCer.showModal();
    enCeremonia.maquina = decorarCeremonia(tema);
    // La estrella grande arranca donde estaba la chica y viaja al centro.
    var r = cerRanura.getBoundingClientRect();
    cerEstrella.style.setProperty('--desde-x', (centro.x - (r.left + r.width / 2)).toFixed(0) + 'px');
    cerEstrella.style.setProperty('--desde-y', (centro.y - (r.top + r.height / 2)).toFixed(0) + 'px');
    dlgCer.classList.add('ceremonia--entra');
    cerAbrir.focus({ preventScroll: true });
  }

  function fugaces(x, y, cantidad) {
    var lado = Math.max(innerWidth, innerHeight);
    for (var i = 0; i < cantidad; i++) {
      var f = el('span', 'fugaz');
      f.style.left = x + 'px';
      f.style.top = y + 'px';
      f.style.setProperty('--ang', ((i / cantidad) * 360 + Math.random() * 18).toFixed(1) + 'deg');
      f.style.setProperty('--largo', (lado * (0.35 + Math.random() * 0.35)).toFixed(0) + 'px');
      f.style.setProperty('--dur', (750 + Math.random() * 550).toFixed(0) + 'ms');
      f.style.setProperty('--demora', (Math.random() * 250).toFixed(0) + 'ms');
      cerEfectos.appendChild(f);
      f.addEventListener('animationend', function (e) { e.target.remove(); });
    }
    // Y unas fugaces que cruzan el cielo de lado a lado, un poco después.
    for (i = 0; i < 4; i++) {
      var g = el('span', 'fugaz fugaz--cruza');
      g.style.left = (Math.random() * innerWidth * 0.6) + 'px';
      g.style.top = (Math.random() * innerHeight * 0.35) + 'px';
      g.style.setProperty('--ang', (22 + Math.random() * 18).toFixed(1) + 'deg');
      g.style.setProperty('--largo', (lado * 0.8).toFixed(0) + 'px');
      g.style.setProperty('--dur', (900 + Math.random() * 500).toFixed(0) + 'ms');
      g.style.setProperty('--demora', (350 + i * 260 + Math.random() * 200).toFixed(0) + 'ms');
      cerEfectos.appendChild(g);
      g.addEventListener('animationend', function (e) { e.target.remove(); });
    }
  }

  function encender() {
    var c = enCeremonia;
    if (!c || c.abriendo) return;
    c.abriendo = true;
    var r = cerRanura.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    dlgCer.style.setProperty('--cx', cx.toFixed(0) + 'px');
    dlgCer.style.setProperty('--cy', cy.toFixed(0) + 'px');
    dlgCer.classList.add('ceremonia--abre');
    var deltarune = c.tema === 'deltarune';
    var mundial = c.tema === 'mundial';
    var lujan = c.tema === 'lujan';
    var amor = c.tema === 'amor';
    if (mundial) cortarMusica(500);
    // La canción se va de a poco debajo de las campanas.
    if (lujan) cortarMusica(2200);
    if (c.maquina) c.maquina.terminar();
    if (deltarune) sonido.guardar(); else if (lujan) sonido.campanario(); else sonido.abrir();
    var final = c.n === F.TOTAL;
    // La estrella se carga (crece, gira y se comprime) y a los 480ms estalla.
    // En DELTARUNE titila como al guardar, estalla en píxeles y aparece el
    // cartel de "guardado" un momento antes de la carta.
    setTimeout(function () {
      dlgCer.classList.add('ceremonia--estalla');
      if (deltarune) { pixeles(cx, cy, 56); return; }
      if (mundial) { confeti(cx, cy); return; }
      if (lujan) bandada(cx, cy);
      estallido(cx, cy, final || amor ? 96 : 70, final || amor, { capa: cerEfectos, alcance: Math.max(innerWidth, innerHeight) * 0.42, cosmico: true });
      fugaces(cx, cy, final ? 18 : 12);
    }, 480);
    var espera = new Promise(function (ok) { setTimeout(ok, deltarune ? 1900 : mundial ? 1300 : lujan ? 1600 : 900); });
    Promise.all([c.pedido, espera]).then(function (res) {
      recienAbierta = c.n;
      marcarAbierta(c.n);
      mostrarDia(c.n, res[0], { x: cx, y: cy });
      pasarConfeti();
      // La ceremonia se apaga detrás de la carta, cuando ya pasó el destello.
      setTimeout(terminarCeremonia, 1100);
    }).catch(function () {
      terminarCeremonia();
      avisar('No se pudo abrir. Revisá la conexión y probá de nuevo.');
    });
  }

  function terminarCeremonia() {
    if (!dlgCer.open || dlgCer.classList.contains('ceremonia--sale')) return;
    cortarMusica(300);
    dlgCer.classList.add('ceremonia--sale');
    setTimeout(function () { dlgCer.close(); }, 400);
  }

  cerAbrir.addEventListener('click', encender);
  cerEstrella.addEventListener('click', encender);
  document.getElementById('ceremonia-volver').addEventListener('click', function () {
    if (enCeremonia && !enCeremonia.abriendo) terminarCeremonia();
  });
  // Escape vuelve sin abrir; una vez que estalló, ya no se puede cancelar.
  dlgCer.addEventListener('cancel', function (e) {
    e.preventDefault();
    if (enCeremonia && !enCeremonia.abriendo) terminarCeremonia();
  });
  dlgCer.addEventListener('close', function () {
    if (enCeremonia) enCeremonia.btn.classList.remove('estrella--elegida');
    enCeremonia = null;
    dlgCer.className = 'ceremonia';
    cerEfectos.textContent = '';
    decorarCeremonia(null);
  });

  function abrir(btn) {
    var n = Number(btn.dataset.dia);
    var est = estadoDe(n);
    if (est === 'bloqueada' || est === 'en-camino') {
      avisar(est === 'bloqueada'
        ? 'Esta estrella se enciende el ' + F.fechaLarga(F.fechaDePuerta(n)) + '.'
        : 'Esta estrella se está encendiendo. Probá en un ratito.');
      if (!reducirMovimiento) {
        btn.classList.remove('estrella--titila');
        void btn.offsetWidth;
        btn.classList.add('estrella--titila');
      }
      return;
    }
    var r = btn.getBoundingClientRect();
    var centro = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    var primeraVez = est === 'disponible';
    // La primera vez que se abre una estrella, hay ceremonia. Con movimiento
    // reducido se abre directo, como una que ya se abrió.
    if (primeraVez && !reducirMovimiento) { ceremonia(btn, n, centro); return; }
    sonido.reabrir();
    btn.classList.add('estrella--abriendo');
    if (primeraVez) estallido(centro.x, centro.y, n === F.TOTAL ? 36 : 18, n === F.TOTAL);

    var pedido = pedirDia(n);
    var espera = new Promise(function (ok) { setTimeout(ok, primeraVez && !reducirMovimiento ? 420 : 0); });
    Promise.all([pedido, espera]).then(function (res) {
      btn.classList.remove('estrella--abriendo');
      if (primeraVez) recienAbierta = n;
      marcarAbierta(n);
      mostrarDia(n, res[0], centro);
    }).catch(function () {
      btn.classList.remove('estrella--abriendo');
      avisar('No se pudo abrir. Revisá la conexión y probá de nuevo.');
    });
  }

  capaEstrellas.addEventListener('click', function (e) {
    var btn = e.target.closest('.estrella');
    if (btn) abrir(btn);
  });

  function cerrarCarta() {
    if (!dialogo.open || dialogo.classList.contains('cerrando')) return;
    if (reducirMovimiento) { dialogo.close(); return; }
    dialogo.classList.add('cerrando');
    setTimeout(function () { dialogo.classList.remove('cerrando'); dialogo.close(); }, 220);
  }
  document.getElementById('dia-cerrar').addEventListener('click', cerrarCarta);
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) cerrarCarta(); });
  dialogo.addEventListener('cancel', function (e) { e.preventDefault(); cerrarCarta(); });
  dialogo.addEventListener('close', function () {
    cuerpo.querySelectorAll('audio, video').forEach(function (m) { m.pause(); });
    sacarConfeti();
    var n = recienAbierta;
    dibujar();
    if (n === F.TOTAL && !reducirMovimiento) {
      var r = constelacion.getBoundingClientRect();
      estallido(r.left + r.width / 2, r.top + r.height / 2, 48, true);
    }
  });

  // ---------- Cielo de fondo ----------

  function cielo() {
    var lienzo = document.getElementById('cielo');
    var ctx = lienzo.getContext('2d');
    var luciernagas = [];
    var estrellasFondo = [], fugaz = null, proximaFugaz = 0, ancho = 0, alto = 0, dpr = 1;
    // Luciérnaga dibujada una sola vez; en cada cuadro se copia con su brillo
    // (antes se armaba un degradé nuevo por luciérnaga y por cuadro).
    var sprite = document.createElement('canvas');

    function preparar() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = innerWidth; alto = innerHeight;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cantidad = Math.round(ancho * alto / 2600);
      estrellasFondo = [];
      for (var i = 0; i < cantidad; i++) {
        estrellasFondo.push({
          x: Math.random() * ancho, y: Math.random() * alto,
          r: Math.random() < 0.08 ? 1.1 + Math.random() * 0.6 : 0.3 + Math.random() * 0.7,
          fase: Math.random() * Math.PI * 2, vel: 0.4 + Math.random() * 1.4,
          color: Math.random() < 0.15 ? 'rgb(255,221,170)' : 'rgb(220,228,255)'
        });
      }
      // Agrupadas por color, para cambiar fillStyle dos veces por cuadro y no 800.
      estrellasFondo.sort(function (a, b) { return a.color < b.color ? -1 : a.color > b.color ? 1 : 0; });
      sprite.width = sprite.height = Math.ceil(18 * dpr);
      var sc = sprite.getContext('2d');
      var g = sc.createRadialGradient(9 * dpr, 9 * dpr, 0, 9 * dpr, 9 * dpr, 9 * dpr);
      g.addColorStop(0, 'rgba(255,236,160,0.9)');
      g.addColorStop(0.25, 'rgba(255,215,122,0.35)');
      g.addColorStop(1, 'rgba(255,215,122,0)');
      sc.fillStyle = g;
      sc.fillRect(0, 0, sprite.width, sprite.height);
      // Luciérnagas: noche de verano.
      luciernagas = [];
      var cuantas = Math.max(10, Math.round(ancho * alto / 40000));
      for (i = 0; i < cuantas; i++) {
        luciernagas.push({
          x: Math.random() * ancho, y: alto * (0.3 + Math.random() * 0.7),
          ang: Math.random() * Math.PI * 2, vel: 0.12 + Math.random() * 0.25,
          fase: Math.random() * Math.PI * 2, ritmo: 0.6 + Math.random() * 0.9
        });
      }
    }

    function pintar(t) {
      ctx.clearRect(0, 0, ancho, alto);
      // Rendimiento (medido en 1920x1080): el brillo va con globalAlpha y un
      // color fijo, y las estrellitas de menos de un píxel son cuadraditos del
      // mismo área (lado r·√π) en vez de un círculo con su trazo. Así no se arma
      // un texto de color ni un camino por estrella en cada cuadro.
      var color = '';
      for (var i = 0; i < estrellasFondo.length; i++) {
        var s = estrellasFondo[i];
        var a = reducirMovimiento ? 0.7 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 1000 * s.vel + s.fase));
        if (s.color !== color) { color = s.color; ctx.fillStyle = color; }
        ctx.globalAlpha = a * 0.9;
        if (s.r < 1) {
          var lado = s.r * 1.772;
          ctx.fillRect(s.x - lado / 2, s.y - lado / 2, lado, lado);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (reducirMovimiento) return;
      for (i = 0; i < luciernagas.length; i++) {
        var l = luciernagas[i];
        l.ang += (Math.sin(t / 1700 + l.fase) * 0.03);
        l.x += Math.cos(l.ang) * l.vel;
        l.y += Math.sin(l.ang) * l.vel - 0.05;
        if (l.x < -10) l.x = ancho + 10; if (l.x > ancho + 10) l.x = -10;
        if (l.y < alto * 0.15) l.y = alto + 10; if (l.y > alto + 10) l.y = alto * 0.3;
        var luz = Math.max(0, Math.sin(t / 1000 * l.ritmo + l.fase));
        if (luz < 0.05) continue;
        ctx.globalAlpha = luz;
        ctx.drawImage(sprite, l.x - 9, l.y - 9, 18, 18);
      }
      ctx.globalAlpha = 1;
      if (!fugaz && t > proximaFugaz) {
        fugaz = { x: Math.random() * ancho * 0.8 + ancho * 0.1, y: Math.random() * alto * 0.35, inicio: t, dur: 900 + Math.random() * 500 };
        proximaFugaz = t + 3500 + Math.random() * 6000;
      }
      if (fugaz) {
        var p = (t - fugaz.inicio) / fugaz.dur;
        if (p >= 1) { fugaz = null; return; }
        var largo = 120, dx = 260 * p, dy = 120 * p;
        var x = fugaz.x + dx, y = fugaz.y + dy;
        var g = ctx.createLinearGradient(x, y, x - largo, y - largo * 0.46);
        var alfa = Math.sin(p * Math.PI);
        g.addColorStop(0, 'rgba(255,246,220,' + alfa + ')');
        g.addColorStop(1, 'rgba(255,246,220,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - largo, y - largo * 0.46);
        ctx.stroke();
      }
    }

    var corriendo = false;
    function ciclo(t) {
      // Con la pestaña oculta o una carta/ceremonia abierta encima, el cielo
      // no se ve: se frena para no competir con el video y las animaciones.
      if (document.visibilityState !== 'visible' || document.body.classList.contains('con-dialogo')) { corriendo = false; return; }
      pintar(t);
      requestAnimationFrame(ciclo);
    }
    function arrancar() {
      if (reducirMovimiento) { pintar(0); return; }
      if (!corriendo) { corriendo = true; requestAnimationFrame(ciclo); }
    }
    preparar();
    arrancar();
    var espera;
    addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(function () { preparar(); if (reducirMovimiento) pintar(0); }, 150); });
    document.addEventListener('visibilitychange', arrancar);
    reanudarCielo = arrancar;
  }

  // Mientras haya una carta o la ceremonia abierta, la página de atrás se
  // pausa (cielo y animaciones de las estrellas): no se ve y le roba fluidez
  // al video.
  // Sin valor inicial a propósito: cielo() la asigna, y un "= function" acá
  // la pisaría si cielo() ya corrió antes de esta línea.
  var reanudarCielo;
  function marcarDialogos() {
    var abierto = dialogo.open || dlgCer.open;
    document.body.classList.toggle('con-dialogo', abierto);
    if (!abierto && reanudarCielo) reanudarCielo();
  }
  [dialogo, dlgCer].forEach(function (d) {
    d.addEventListener('close', marcarDialogos);
    new MutationObserver(marcarDialogos).observe(d, { attributes: true, attributeFilter: ['open'] });
  });

  // ---------- Carga ----------

  function cargar() {
    estado.textContent = 'Buscando las estrellas…';
    estado.hidden = false;
    fetch('dias/indice.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (indice) {
        publicados = (indice.dias || []).map(Number);
        temas = indice.temas && typeof indice.temas === 'object' ? indice.temas : {};
        estado.hidden = true;
        dibujar();
        entrada = false;
      })
      .catch(function () {
        estado.textContent = '';
        estado.appendChild(document.createTextNode('No se pudo cargar el cielo. '));
        var reintentar = el('button', 'reintentar', 'Probar de nuevo');
        reintentar.type = 'button';
        reintentar.addEventListener('click', cargar);
        estado.appendChild(reintentar);
        dibujar();
      });
  }

  // Si la página queda abierta y pasa la medianoche, se actualiza sola al volver.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || dialogo.open) return;
    var ahora = F.numeroDeDia(fechaHoy());
    if (ahora !== hoy) { hoy = ahora; cargar(); }
  });

  // ---------- Simulador (solo localhost) ----------

  function barraDeSimulacion() {
    var barra = el('div', 'simulador');
    barra.setAttribute('role', 'region');
    barra.setAttribute('aria-label', 'Simulador de fecha (solo en esta PC)');
    var etiquetaFecha = el('label', null, 'Simular');
    etiquetaFecha.htmlFor = 'simulador-fecha';
    var campo = el('input');
    campo.type = 'date';
    campo.id = 'simulador-fecha';
    campo.min = '2026-11-30';
    campo.max = '2026-12-31';
    campo.value = fechaHoy();

    function irA(fecha) {
      simulada = fecha;
      campo.value = fecha;
      var u = new URL(location.href);
      u.searchParams.set('hoy', fecha);
      history.replaceState(null, '', u);
      hoy = F.numeroDeDia(fecha);
      dibujar();
    }
    function mover(delta) {
      var p = fechaHoy().split('-').map(Number);
      irA(new Date(Date.UTC(p[0], p[1] - 1, p[2] + delta)).toISOString().slice(0, 10));
    }
    function boton(texto, titulo, accion) {
      var b = el('button', null, texto);
      b.type = 'button';
      b.title = titulo;
      b.setAttribute('aria-label', titulo);
      b.addEventListener('click', accion);
      return b;
    }

    campo.addEventListener('change', function () { if (campo.value) irA(campo.value); });
    barra.appendChild(etiquetaFecha);
    barra.appendChild(boton('‹', 'Día anterior', function () { mover(-1); }));
    barra.appendChild(campo);
    barra.appendChild(boton('›', 'Día siguiente', function () { mover(1); }));
    barra.appendChild(boton('Abrir hasta hoy', 'Marcar como abiertas todas las estrellas hasta la fecha simulada', function () {
      var lista = [];
      for (var n = 1; n <= Math.min(hoy, F.TOTAL); n++) if (publicados.indexOf(n) !== -1) lista.push(n);
      try { localStorage.setItem(CLAVE_ABIERTAS, JSON.stringify(lista)); } catch (e) { /* nada */ }
      dibujar();
    }));
    barra.appendChild(boton('Cerrar todas', 'Volver a cerrar todas las estrellas', function () {
      try { localStorage.removeItem(CLAVE_ABIERTAS); } catch (e) { /* nada */ }
      dibujar();
    }));
    document.body.insertBefore(barra, document.body.firstChild);
  }

  if (EN_LOCAL) barraDeSimulacion();
  cielo();
  cargar();
})();
