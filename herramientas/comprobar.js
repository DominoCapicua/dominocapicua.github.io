/* Prueba el reparto de muchas rondas y comprueba las reglas del juego.
   Uso: node herramientas/comprobar.js */
'use strict';
const path = require('path');
const D = require(path.join(__dirname, '..', 'domino.js'));

const RONDAS = 20000;
let errores = 0;
function mal(msg) { errores++; if (errores <= 20) console.error('✗ ' + msg); }

if (D.todasLasFichas().length !== 28) mal('El doble seis debe tener 28 fichas');

for (const orientar of [false, true]) {
  for (let r = 0; r < RONDAS; r++) {
    const plan = D.planearRonda(D.JUGADAS_POR_RONDA);
    if (plan.length !== D.JUGADAS_POR_RONDA + 1) mal('Longitud del plan');
    if (plan[0][0] === plan[0][1]) mal('La ficha inicial es doble: ' + plan[0]);
    const claves = plan.map(D.clave);
    if (new Set(claves).size !== claves.length) mal('Ficha repetida en la cadena: ' + claves);
    for (let j = 1; j < plan.length; j++) {
      if (plan[j][0] !== plan[j - 1][1]) mal('No encaja: ' + plan[j - 1] + ' → ' + plan[j]);
    }
    for (let j = 0; j < D.JUGADAS_POR_RONDA; j++) {
      const extremo = plan[j][1];
      const mano = D.repartirMano(plan, j, orientar);
      if (mano.length !== 3) mal('La mano no tiene 3 fichas');
      const conExtremo = mano.filter((m) => m.arriba === extremo || m.abajo === extremo);
      if (conExtremo.length !== 1) mal('Encajan ' + conExtremo.length + ' fichas con el ' + extremo);
      const buena = mano.filter((m) => m.encaja);
      if (buena.length !== 1 || D.clave([buena[0].arriba, buena[0].abajo]) !== D.clave(plan[j + 1])) mal('La ficha correcta no es la del plan');
      if (orientar && buena[0].arriba !== extremo) mal('ORIENTAR_MANO: la mitad que encaja no está arriba');
      const enMano = mano.map((m) => D.clave([m.arriba, m.abajo]));
      if (new Set(enMano).size !== 3) mal('Fichas repetidas en la mano');
      mano.filter((m) => !m.encaja).forEach((m) => {
        if (claves.includes(D.clave([m.arriba, m.abajo]))) mal('Una ficha de la mano ya está en la cadena');
      });
    }
  }
}

// Textos
const casos = [
  [D.nombreFicha(3, 0), 'Ficha de tres puntos y en blanco'],
  [D.nombreFicha(1, 4), 'Ficha de un punto y cuatro puntos'],
  [D.nombreFicha(6, 6), 'Ficha doble de seis puntos'],
  [D.nombreFicha(0, 0), 'Ficha doble en blanco'],
  [D.loQueBusca(0), 'una mitad en blanco'],
  [D.loQueBusca(1), 'un punto en una de sus mitades'],
  [D.loQueBusca(4), 'cuatro puntos en una de sus mitades']
];
casos.forEach(([obtenido, esperado]) => { if (obtenido !== esperado) mal('Texto: «' + obtenido + '» en vez de «' + esperado + '»'); });

if (errores) {
  console.error('\n' + errores + ' problemas encontrados.');
  process.exit(1);
}
console.log('✓ ' + (RONDAS * 2) + ' rondas repartidas sin problemas. Textos correctos.');
