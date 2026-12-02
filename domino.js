/* Capicúa: reglas del juego, reparto de fichas, dibujo y textos.
   No toca la página: así se puede probar con Node (herramientas/comprobar.js). */

/* ===== Ajustes ===== */

// Si es true, en las fichas de la mano la mitad que encaja aparece siempre arriba.
// Si es false, cada ficha de la mano sale con una orientación al azar.
var ORIENTAR_MANO = false;

// Fichas que se colocan en cada ronda.
var JUGADAS_POR_RONDA = 5;

(function (raiz) {
  'use strict';

  var MAXIMO = 6; // juego doble seis: de 0 (en blanco) a 6

  /* ===== Fichas ===== */

  // Las 28 fichas del doble seis, como [menor, mayor].
  function todasLasFichas() {
    var fichas = [];
    for (var a = 0; a <= MAXIMO; a++) {
      for (var b = a; b <= MAXIMO; b++) fichas.push([a, b]);
    }
    return fichas;
  }

  // Clave que no depende del orden: [3, 5] y [5, 3] son la misma ficha.
  function clave(f) {
    return Math.min(f[0], f[1]) + '-' + Math.max(f[0], f[1]);
  }

  function contiene(f, n) {
    return f[0] === n || f[1] === n;
  }

  function azar(n) {
    return Math.floor(Math.random() * n);
  }

  function elegir(lista) {
    return lista[azar(lista.length)];
  }

  function barajar(lista) {
    var copia = lista.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = azar(i + 1);
      var t = copia[i]; copia[i] = copia[j]; copia[j] = t;
    }
    return copia;
  }

  /* ===== Ronda ===== */

  // Prepara de antemano la cadena entera de la ronda: la ficha inicial (nunca doble)
  // y las que se irán colocando, cada una orientada [izquierda, derecha] para que encaje.
  // Así se garantiza que siempre hay ficha para la jugada siguiente.
  function planearRonda(jugadas) {
    jugadas = jugadas || JUGADAS_POR_RONDA;
    var fichas = todasLasFichas();
    for (var intento = 0; intento < 200; intento++) {
      var inicial = elegir(fichas.filter(function (f) { return f[0] !== f[1]; }));
      if (Math.random() < 0.5) inicial = [inicial[1], inicial[0]];
      var plan = [inicial];
      var usadas = {};
      usadas[clave(inicial)] = true;
      var ok = true;
      for (var i = 0; i < jugadas; i++) {
        var extremo = plan[plan.length - 1][1];
        var posibles = fichas.filter(function (f) { return !usadas[clave(f)] && contiene(f, extremo); });
        if (!posibles.length) { ok = false; break; }
        var f = elegir(posibles);
        var otra = f[0] === extremo ? f[1] : f[0];
        plan.push([extremo, otra]);
        usadas[clave(f)] = true;
      }
      if (ok) return plan;
    }
    throw new Error('No se pudo preparar la ronda');
  }

  // Reparte la mano de la jugada «jugada» (0, 1, 2…): tres fichas, exactamente una encaja.
  // Cada ficha de la mano es { arriba, abajo } (se muestran en vertical).
  // Las otras dos no llevan el número del extremo ni son fichas de la cadena de esta ronda.
  function repartirMano(plan, jugada, orientarMano) {
    if (orientarMano === undefined) orientarMano = ORIENTAR_MANO;
    var extremo = plan[jugada][1];
    var correcta = plan[jugada + 1];
    var enRonda = {};
    plan.forEach(function (f) { enRonda[clave(f)] = true; });

    var otras = barajar(todasLasFichas().filter(function (f) {
      return !enRonda[clave(f)] && !contiene(f, extremo);
    })).slice(0, 2);

    function aMano(f, encaja) {
      var arriba = f[0], abajo = f[1];
      if (encaja && orientarMano) {
        arriba = extremo; abajo = f[0] === extremo ? f[1] : f[0];
      } else if (Math.random() < 0.5) {
        arriba = f[1]; abajo = f[0];
      }
      return { arriba: arriba, abajo: abajo, encaja: encaja };
    }

    return barajar([aMano(correcta, true), aMano(otras[0], false), aMano(otras[1], false)]);
  }

  /* ===== Dibujo (SVG) ===== */

  // Posición de los puntos dentro de una mitad de 100 × 100, con la ficha en vertical.
  var POS = { a: 26, m: 50, z: 74 };
  var PUNTOS = [
    [],
    [[POS.m, POS.m]],
    [[POS.z, POS.a], [POS.a, POS.z]],
    [[POS.z, POS.a], [POS.m, POS.m], [POS.a, POS.z]],
    [[POS.a, POS.a], [POS.z, POS.a], [POS.a, POS.z], [POS.z, POS.z]],
    [[POS.a, POS.a], [POS.z, POS.a], [POS.m, POS.m], [POS.a, POS.z], [POS.z, POS.z]],
    [[POS.a, POS.a], [POS.a, POS.m], [POS.a, POS.z], [POS.z, POS.a], [POS.z, POS.m], [POS.z, POS.z]]
  ];

  function puntosMitad(n, desplazamientoY) {
    return PUNTOS[n].map(function (p) {
      return '<circle cx="' + p[0] + '" cy="' + (p[1] + desplazamientoY) + '" r="9" fill="#1d1d1b"/>';
    }).join('');
  }

  // Ficha en vertical (100 × 200): «primera» arriba y «segunda» abajo.
  function cuerpoVertical(primera, segunda) {
    return '<rect x="2" y="2" width="96" height="196" rx="13" fill="#f7f2e5" stroke="#cfc4aa" stroke-width="2.5"/>' +
      '<line x1="14" y1="100" x2="86" y2="100" stroke="#b4a888" stroke-width="3.5" stroke-linecap="round"/>' +
      puntosMitad(primera, 0) + puntosMitad(segunda, 100) +
      '<circle cx="50" cy="100" r="4.5" fill="#e0bb5e"/>';
  }

  function svgVertical(arriba, abajo) {
    return '<svg class="ficha-svg" viewBox="0 0 100 200" aria-hidden="true" focusable="false">' +
      cuerpoVertical(arriba, abajo) + '</svg>';
  }

  // Ficha en horizontal (200 × 100): «izquierda» a la izquierda.
  // Es la vertical girada un cuarto de vuelta, así los puntos siguen el patrón clásico.
  function svgHorizontal(izquierda, derecha) {
    return '<svg class="ficha-svg" viewBox="0 0 200 100" aria-hidden="true" focusable="false">' +
      '<g transform="translate(0 100) rotate(-90)">' + cuerpoVertical(izquierda, derecha) + '</g></svg>';
  }

  /* ===== Textos ===== */

  var PALABRAS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

  // «en blanco», «un punto», «cuatro puntos»
  function puntos(n) {
    if (n === 0) return 'en blanco';
    if (n === 1) return 'un punto';
    return PALABRAS[n] + ' puntos';
  }

  // Qué hace falta para encajar: «cuatro puntos en una de sus mitades» o «una mitad en blanco».
  function loQueBusca(n) {
    return n === 0 ? 'una mitad en blanco' : puntos(n) + ' en una de sus mitades';
  }

  function nombreFicha(a, b) {
    if (a === b) return a === 0 ? 'Ficha doble en blanco' : 'Ficha doble de ' + puntos(a);
    return 'Ficha de ' + puntos(a) + ' y ' + puntos(b);
  }

  // «cinco», o la cifra si no hay palabra
  function enPalabras(n) {
    return PALABRAS[n] || String(n);
  }

  var api = {
    todasLasFichas: todasLasFichas,
    clave: clave,
    contiene: contiene,
    planearRonda: planearRonda,
    repartirMano: repartirMano,
    svgVertical: svgVertical,
    svgHorizontal: svgHorizontal,
    puntos: puntos,
    loQueBusca: loQueBusca,
    nombreFicha: nombreFicha,
    enPalabras: enPalabras,
    get ORIENTAR_MANO() { return ORIENTAR_MANO; },
    get JUGADAS_POR_RONDA() { return JUGADAS_POR_RONDA; }
  };

  raiz.Domino = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
