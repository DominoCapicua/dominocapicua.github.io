# Logo de Capicúa: «Doble tres»

Una ficha de dominó tres doble, de pie y en marfil, sobre tapete verde, con el remache central de latón.

## Archivos

| Archivo | Uso |
|---|---|
| `capicua-icono.svg` | Logo principal (cuadrado con esquinas redondeadas). Fuente de todo lo demás. |
| `capicua-icono-cuadrado.svg` | Igual, sin esquinas redondeadas (iOS las redondea solo). |
| `capicua-icono-maskable.svg` | Fondo a sangre y ficha dentro de la zona segura, para iconos «maskable» de Android. |
| `capicua-simbolo.svg` | Solo la ficha, fondo transparente: para la cabecera del juego o la pantalla de inicio. |
| `icon-192.png`, `icon-512.png` | Iconos de la PWA (`purpose: "any"`). |
| `icon-maskable-192.png`, `icon-maskable-512.png` | Iconos de la PWA (`purpose: "maskable"`). |
| `apple-touch-icon.png` | 180×180 para iPhone/iPad. |
| `favicon.ico`, `favicon-32.png` | Pestaña del navegador (el .ico incluye 16, 32 y 48 px). |
| `og-image.png` | Tarjeta de 1200×630 que aparece al compartir el enlace (WhatsApp, redes, etc.). |

## Colores

| Nombre | Hex | Uso |
|---|---|---|
| Tapete | `#1c5a40` | Fondo del icono, `theme_color` y `background_color` |
| Tapete oscuro | `#123d2b` | Degradados y sombras del tapete |
| Marfil | `#f7f2e5` | Cuerpo de la ficha |
| Canto | `#cfc4aa` | Borde de la ficha |
| Raya | `#b4a888` | Línea central |
| Latón | `#e0bb5e` | Remache, acentos y botones |
| Puntos | `#1d1d1b` | Puntos de la ficha |

Tipografía del juego: Atkinson Hyperlegible (Google Fonts), pensada para baja visión.

## Instrucciones para Claude Code

1. Copiar todos los archivos a la carpeta de iconos del proyecto (por ejemplo `icons/`).
2. En el `<head>`:

```html
<link rel="icon" href="icons/favicon.ico" sizes="any">
<link rel="icon" href="icons/capicua-icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="theme-color" content="#1c5a40">
```

3. En `manifest.webmanifest`:

```json
{
  "name": "Capicúa",
  "short_name": "Capicúa",
  "lang": "es",
  "display": "standalone",
  "background_color": "#1c5a40",
  "theme_color": "#1c5a40",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

4. En la cabecera del juego, usar `capicua-simbolo.svg` junto al nombre «Capicúa», sustituyendo el logo provisional del prototipo.
5. Mantener el trato de usted en todos los textos, como en Dicho y hecho, Garbanzo negro y Que ni pintado.
