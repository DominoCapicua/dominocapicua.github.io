/* Capicúa: funcionamiento de la pantalla. Las reglas y el dibujo están en domino.js. */
(function () {
  'use strict';

  var D = window.Domino;
  var JUGADAS = JUGADAS_POR_RONDA;
  var CLAVE_GUARDADO = 'capicua-ronda';
  var ELOGIOS = ['¡Bien colocada!', 'Encaja perfectamente.', 'Muy bien.', 'Eso es.', 'Estupendo.'];

  var reducirMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    progresoTexto: $('progreso-texto'),
    progresoPuntos: $('progreso-puntos'),
    tapete: $('tapete'),
    cadena: $('cadena'),
    mensaje: $('mensaje'),
    manoZona: $('mano-zona'),
    mano: $('mano'),
    final: $('final'),
    finalTitulo: $('final-titulo'),
    finalTexto: $('final-texto'),
    btnOtra: $('btn-otra'),
    app: $('app'),
    inicio: $('inicio'),
    btnJugar: $('btn-jugar')
  };

  // plan: cadena completa de la ronda, [izquierda, derecha]; plan[0] es la ficha inicial.
  // jugada: fichas ya colocadas (0…JUGADAS). En la mesa se ven plan[0…jugada].
  // mano: tres fichas { arriba, abajo, encaja }. desactivadas: posiciones falladas.
  var estado = null;
  var bloqueado = false;
  var ultimoElogio = -1;

  /* ===== Guardado (si el navegador lo permite) ===== */

  function guardar() {
    try { localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(estado)); } catch (e) { /* sin almacenamiento */ }
  }

  function borrarGuardado() {
    try { localStorage.removeItem(CLAVE_GUARDADO); } catch (e) { /* sin almacenamiento */ }
  }

  function esNumero(n) { return Number.isInteger(n) && n >= 0 && n <= 6; }

  // Recupera la ronda en curso solo si los datos son coherentes; si no, se empieza otra.
  function cargar() {
    var e;
    try { e = JSON.parse(localStorage.getItem(CLAVE_GUARDADO)); } catch (err) { return null; }
    if (!e || !Array.isArray(e.plan) || e.plan.length !== JUGADAS + 1) return null;
    for (var i = 0; i < e.plan.length; i++) {
      var f = e.plan[i];
      if (!Array.isArray(f) || f.length !== 2 || !esNumero(f[0]) || !esNumero(f[1])) return null;
      if (i > 0 && f[0] !== e.plan[i - 1][1]) return null;
    }
    if (!Number.isInteger(e.jugada) || e.jugada < 0 || e.jugada >= JUGADAS) return null;
    if (!Array.isArray(e.mano) || e.mano.length !== 3) return null;
    var correcta = D.clave(e.plan[e.jugada + 1]);
    var buenas = e.mano.filter(function (m) {
      return m && esNumero(m.arriba) && esNumero(m.abajo) && m.encaja === true && D.clave([m.arriba, m.abajo]) === correcta;
    });
    if (buenas.length !== 1 || e.mano.some(function (m) { return !m || !esNumero(m.arriba) || !esNumero(m.abajo); })) return null;
    var extremo = e.plan[e.jugada][1];
    if (e.mano.some(function (m) { return !m.encaja && D.contiene([m.arriba, m.abajo], extremo); })) return null;
    if (!Array.isArray(e.desactivadas)) e.desactivadas = [];
    e.desactivadas = e.desactivadas.filter(function (i) { return Number.isInteger(i) && e.mano[i] && !e.mano[i].encaja; });
    e.fallos = e.desactivadas.length;
    return e;
  }

  /* ===== Textos ===== */

  function extremo() { return estado.plan[estado.jugada][1]; }

  function elogio() {
    var i;
    do { i = Math.floor(Math.random() * ELOGIOS.length); } while (i === ultimoElogio && ELOGIOS.length > 1);
    ultimoElogio = i;
    return ELOGIOS[i];
  }

  function textoInicio(n) {
    return 'Toque la ficha que encaja en el extremo marcado: la que tiene ' + D.loQueBusca(n) + '.';
  }
  function textoSiguiente(n) {
    return 'Ahora busque la ficha que tiene ' + D.loQueBusca(n) + '.';
  }
  function textoPrimerFallo(n) {
    return 'Esa no encaja. Fíjese en el extremo marcado: necesita una ficha con ' + D.loQueBusca(n) + '.';
  }
  var TEXTO_SEGUNDO_FALLO = 'Le marco la ficha que encaja. Tóquela para colocarla en la mesa.';

  function decir(texto) {
    el.mensaje.textContent = texto;
  }

  /* ===== Pintar ===== */

  function pintarProgreso() {
    var terminada = estado.jugada >= JUGADAS;
    el.progresoTexto.textContent = terminada ? 'Ronda completada' : 'Jugada ' + (estado.jugada + 1) + ' de ' + JUGADAS;
    if (el.progresoPuntos.children.length !== JUGADAS) {
      el.progresoPuntos.innerHTML = new Array(JUGADAS + 1).join('<li></li>');
    }
    Array.prototype.forEach.call(el.progresoPuntos.children, function (li, i) {
      li.classList.toggle('hecho', i < estado.jugada);
    });
  }

  // modo: 'quieta' (sin transición), 'animada' o 'mantener' (deja la cadena donde está).
  function pintarCadena(modo) {
    var terminada = estado.jugada >= JUGADAS;
    var html = '';
    for (var i = 0; i <= estado.jugada; i++) {
      var f = estado.plan[i];
      var marca = (!terminada && i === estado.jugada) ? '<span class="marca-extremo"></span>' : '';
      html += '<div class="ficha-mesa">' + D.svgHorizontal(f[0], f[1]) + marca + '</div>';
    }
    if (!terminada) html += '<div class="hueco" id="hueco"></div>';
    el.cadena.innerHTML = html;

    var cuantas = estado.jugada + 1;
    var etiqueta = 'En la mesa hay ' + cuantas + ' fichas en fila.';
    if (terminada) {
      etiqueta = 'La cadena completa tiene ' + cuantas + ' fichas.';
    } else {
      var n = extremo();
      etiqueta += n === 0 ? ' El extremo abierto está en blanco.' : ' El extremo abierto tiene ' + D.puntos(n) + '.';
    }
    el.tapete.setAttribute('aria-label', etiqueta);

    if (modo !== 'mantener') colocarCadena(modo === 'animada');
  }

  // Desplaza la cadena para que siempre se vean el final y el hueco.
  // Al terminar la ronda, la encoge si hace falta para que se vea entera.
  function colocarCadena(animar) {
    var ancho = el.tapete.clientWidth;
    var contenido = el.cadena.offsetWidth;
    var margen = Math.max(10, Math.min(24, ancho * 0.03));
    var escala = 1;
    var x;
    if (estado.jugada >= JUGADAS) {
      escala = Math.min(1, (ancho - 2 * margen) / contenido);
      x = (ancho - contenido * escala) / 2;
    } else if (contenido <= ancho - 2 * margen) {
      x = (ancho - contenido) / 2;
    } else {
      x = ancho - margen - contenido;
    }
    el.cadena.classList.toggle('quieta', !animar);
    el.cadena.style.transform = 'translateX(' + x.toFixed(1) + 'px) scale(' + escala.toFixed(3) + ')';
    if (!animar) {
      void el.cadena.offsetWidth; // aplica la posición sin transición
      el.cadena.classList.remove('quieta');
    }
  }

  function pintarMano(entrando) {
    var html = estado.mano.map(function (m, i) {
      return '<button type="button" class="ficha-mano" data-i="' + i + '" aria-label="' +
        D.nombreFicha(m.arriba, m.abajo) + '">' + D.svgVertical(m.arriba, m.abajo) + '</button>';
    }).join('');
    el.mano.innerHTML = html;
    estado.desactivadas.forEach(function (i) {
      el.mano.children[i].setAttribute('aria-disabled', 'true');
    });
    if (estado.fallos >= 2) senalarCorrecta();
    el.mano.classList.remove('entrando');
    if (entrando && !reducirMovimiento) {
      void el.mano.offsetWidth;
      el.mano.classList.add('entrando');
    }
  }

  function senalarCorrecta() {
    estado.mano.forEach(function (m, i) {
      if (m.encaja) el.mano.children[i].classList.add('senalada');
    });
  }

  function mostrarFinal(mostrar) {
    el.manoZona.hidden = mostrar;
    el.mensaje.hidden = mostrar;
    el.final.hidden = !mostrar;
  }

  /* ===== Ronda ===== */

  function nuevaRonda() {
    var plan = D.planearRonda(JUGADAS);
    estado = { plan: plan, jugada: 0, mano: D.repartirMano(plan, 0), fallos: 0, desactivadas: [] };
    guardar();
    mostrarFinal(false);
    pintarProgreso();
    pintarCadena('quieta');
    pintarMano(true);
    decir(textoInicio(extremo()));
  }

  function retomar(guardado) {
    estado = guardado;
    mostrarFinal(false);
    pintarProgreso();
    pintarCadena('quieta');
    pintarMano(true);
    var n = extremo();
    if (estado.fallos >= 2) decir(TEXTO_SEGUNDO_FALLO);
    else if (estado.fallos === 1) decir(textoPrimerFallo(n));
    else decir(textoInicio(n));
  }

  function terminarRonda() {
    borrarGuardado();
    mostrarFinal(true);
    pintarProgreso();
    pintarCadena('animada');
    el.finalTexto.textContent = 'Ha colocado las ' + D.enPalabras(JUGADAS) + ' fichas. Así ha quedado la cadena.';
    el.finalTitulo.focus();
  }

  /* ===== Tocar una ficha ===== */

  function alTocar(evento) {
    var boton = evento.target.closest('.ficha-mano');
    if (!boton || bloqueado) return;
    if (boton.getAttribute('aria-disabled') === 'true') return;
    var i = Number(boton.dataset.i);
    var ficha = estado.mano[i];
    if (ficha.encaja) colocar(i, boton);
    else fallar(i, boton);
  }

  function fallar(i, boton) {
    estado.fallos += 1;
    estado.desactivadas.push(i);
    guardar();

    boton.setAttribute('aria-disabled', 'true');
    if (!reducirMovimiento) {
      boton.classList.remove('temblor');
      void boton.offsetWidth;
      boton.classList.add('temblor');
      boton.addEventListener('animationend', function fin() {
        boton.classList.remove('temblor');
        boton.removeEventListener('animationend', fin);
      });
    }

    if (estado.fallos >= 2) {
      senalarCorrecta();
      decir(TEXTO_SEGUNDO_FALLO);
    } else {
      decir(textoPrimerFallo(extremo()));
    }
  }

  function colocar(i, boton) {
    bloqueado = true;
    var n = extremo();
    var ficha = estado.mano[i];
    var otra = ficha.arriba === n ? ficha.abajo : ficha.arriba;
    var ultima = estado.jugada + 1 >= JUGADAS;

    decir(ultima ? elogio() : elogio() + ' ' + textoSiguiente(otra));

    // Destino: justo a la derecha de la última ficha (donde quedará al pintar la cadena)
    var fichasMesa = el.cadena.querySelectorAll('.ficha-mesa');
    var ultimaRect = fichasMesa[fichasMesa.length - 1].getBoundingClientRect();
    var destino = {
      left: ultimaRect.right + 3, top: ultimaRect.top,
      width: ultimaRect.width, height: ultimaRect.height
    };
    var origen = boton.querySelector('svg').getBoundingClientRect();

    // La ficha volante se dibuja ya en su sitio final (horizontal, encajando)
    // y se anima desde la mano: girada en vertical y del tamaño de la mano.
    var volando = document.createElement('div');
    volando.className = 'ficha-volando';
    volando.setAttribute('aria-hidden', 'true');
    volando.style.left = destino.left + 'px';
    volando.style.top = destino.top + 'px';
    volando.style.width = destino.width + 'px';
    volando.style.height = destino.height + 'px';
    volando.innerHTML = D.svgHorizontal(n, otra);

    boton.style.visibility = 'hidden';

    function aterrizar() {
      estado.jugada += 1;
      estado.fallos = 0;
      estado.desactivadas = [];
      if (estado.jugada >= JUGADAS) {
        pintarProgreso();
        pintarCadena('mantener');
        volando.remove();
        el.mano.innerHTML = '';
        setTimeout(function () {
          terminarRonda();
          bloqueado = false;
        }, reducirMovimiento ? 300 : 900);
        return;
      }
      estado.mano = D.repartirMano(estado.plan, estado.jugada);
      guardar();
      pintarProgreso();
      pintarCadena('mantener');
      volando.remove();
      pintarMano(true);
      // Tras pintar sin transición, desplaza la cadena con suavidad para mostrar el nuevo hueco
      requestAnimationFrame(function () { colocarCadena(true); });
      bloqueado = false;
    }

    if (reducirMovimiento || !volando.animate) {
      document.body.appendChild(volando);
      aterrizar();
      return;
    }

    document.body.appendChild(volando);
    var dx = (origen.left + origen.width / 2) - (destino.left + destino.width / 2);
    var dy = (origen.top + origen.height / 2) - (destino.top + destino.height / 2);
    var escala = origen.height / destino.width;
    // Girar a la derecha pone la mitad izquierda arriba: así se ve como estaba en la mano.
    var giro = ficha.arriba === n ? 90 : -90;
    var animacion = volando.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + giro + 'deg) scale(' + escala + ')' },
      { transform: 'none' }
    ], { duration: 650, easing: 'cubic-bezier(.4, 0, .2, 1)' });
    animacion.onfinish = aterrizar;
  }

  /* ===== Arranque ===== */

  el.mano.addEventListener('click', alTocar);
  el.btnOtra.addEventListener('click', function () {
    nuevaRonda();
    el.progresoTexto.focus();
  });

  var temporizadorRedimension;
  window.addEventListener('resize', function () {
    clearTimeout(temporizadorRedimension);
    temporizadorRedimension = setTimeout(function () {
      if (estado && !bloqueado) colocarCadena(false);
    }, 80);
  });

  // La partida empieza al pulsar «Jugar». Si quedó una ronda a medias, se retoma.
  el.btnJugar.addEventListener('click', function () {
    el.inicio.hidden = true;
    el.app.hidden = false;
    var guardado = cargar();
    if (guardado) retomar(guardado);
    else nuevaRonda();
    el.progresoTexto.focus();
  });

  // Cuando termina de cargar la fuente, las medidas pueden cambiar un poco
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (estado && !bloqueado) colocarCadena(false); });
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* sin modo sin conexión */ });
    });
  }
})();
