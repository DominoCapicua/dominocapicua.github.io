# Capicúa

**Jugar:** https://dominocapicua.github.io/

Juego de estimulación cognitiva para personas con Alzheimer, deterioro cognitivo leve o similares. Hermano de «Dicho y hecho», «Garbanzo negro» y «Que ni pintado».

Dominó sencillo para una persona. Sobre el tapete hay una cadena de fichas con el extremo derecho marcado en latón. El jugador tiene tres fichas en la mano y **exactamente una encaja**: al tocarla, se coloca sola en la mesa. Cada ronda son cinco jugadas.

- **Primer fallo:** la ficha tiembla, se atenúa y se desactiva, y se recuerda qué número hace falta.
- **Segundo fallo:** solo queda la que encaja, que se ilumina con un ligero vaivén.
- No hay tiempo, ni puntos, ni vidas, ni pantallas de derrota.
- Fichas del doble seis. La ficha inicial nunca es doble y no se repiten fichas en una ronda.

Detalles técnicos:

- HTML, CSS y JavaScript sin frameworks ni compilación.
- PWA instalable y que funciona sin conexión.
- Sin cuentas, anuncios ni analíticas. Solo se guarda en el dispositivo (`localStorage`) la ronda en curso, para retomarla si se cierra la app.

## Archivos

```
index.html               La pantalla del juego (mesa, indicación, mano y final de ronda)
styles.css               Aspecto
domino.js                Ajustes, reglas, reparto de fichas, dibujo en SVG y textos
app.js                   Funcionamiento: tocar, fallos, animaciones, guardado
fonts/                   Atkinson Hyperlegible (licencia SIL OFL, incluida)
icons/                   Logo e iconos (ver icons/LEEME.md)
manifest.webmanifest     Datos de la app instalable
sw.js                    Service worker: lo guarda todo para usarlo sin conexión
herramientas/comprobar.js  Reparte miles de rondas y comprueba que se cumplen las reglas
```

## Ajustes

Al principio de `domino.js`:

| Constante | Por defecto | Qué hace |
|---|---|---|
| `ORIENTAR_MANO` | `false` | Si es `true`, en la ficha que encaja la mitad buena aparece siempre arriba. Si es `false`, cada ficha de la mano sale con una orientación al azar. |
| `JUGADAS_POR_RONDA` | `5` | Fichas que se colocan en cada ronda. |

## Probarlo en el ordenador

El service worker necesita un servidor (no funciona abriendo el archivo con doble clic). Desde la carpeta del proyecto:

```sh
python3 -m http.server 8000
```

y abra `http://localhost:8000`. Para verlo como en un móvil, use el modo de dispositivo de las herramientas de desarrollo del navegador (en Chrome: `Cmd+Opción+I` y después `Cmd+Mayús+M`).

Para probarlo en un móvil o tableta de la misma red wifi, arranque el servidor con `python3 -m http.server 8000 --bind 0.0.0.0` y abra `http://<IP-del-ordenador>:8000`. En ese caso no funcionará el modo sin conexión (el navegador solo lo permite con `https` o en `localhost`), pero el juego sí.

Para comprobar las reglas del reparto:

```sh
node herramientas/comprobar.js
```

## Publicarlo en GitHub Pages

El juego se publica desde el repositorio [`DominoCapicua/dominocapicua.github.io`](https://github.com/DominoCapicua/dominocapicua.github.io). Como el repositorio se llama igual que la organización seguida de `.github.io`, GitHub lo sirve en la raíz: **https://dominocapicua.github.io/**

1. Suba los cambios a GitHub (rama `main`).
2. Configuración (ya hecha): **Settings → Pages → Build and deployment**, origen «Deploy from a branch», rama `main` y carpeta `/ (root)`.
3. En uno o dos minutos los cambios estarán publicados.

### Actualizar la app ya instalada

La app guarda una copia de todo para funcionar sin conexión y la renueva en segundo plano cada vez que se abre con internet. Para forzar que todos los dispositivos descarguen la versión nueva, cambie `VERSION` al principio de `sw.js` (por ejemplo, de `'v1'` a `'v2'`). Si añade archivos, añádalos a la lista `RECURSOS` de `sw.js`.

## Accesibilidad

- Tipografía Atkinson Hyperlegible, pensada para baja visión. Indicaciones de 20 px como mínimo.
- Fichas de la mano grandes (unos 100 px de ancho en móvil). Todo cabe en una pantalla de móvil en vertical, sin desplazamiento.
- Las fichas son `<button>` reales, con foco visible en latón y nombre para lectores de pantalla («Ficha de tres puntos y en blanco»). Las indicaciones se anuncian solas (`aria-live`).
- Respeta la opción del sistema «reducir movimiento».

## Créditos

Ver [CREDITOS.md](CREDITOS.md).
