# Fitness Life · nueva web

Sitio estático: no necesita instalar nada ni compilar.

## Cómo abrirla
Doble clic en `index.html`. Se abre en el navegador.
Necesita internet solo para cargar las tipografías (Anton y Outfit desde Google Fonts).

## Dónde se edita cada cosa
- **Productos y precios:** `js/products.js`. Cada producto tiene `name`, `desc`, `ben` (detalles), `img` y `o` (opciones con `l` = nombre y `price`). `price:null` muestra "Consultar".
- **Número de WhatsApp:** primera línea de `js/app.js` (`const WA`).
- **Colores y tipografías:** al principio de `css/styles.css` (variables `--ink`, `--fx`, etc.).
- **Textos:** `index.html`.

## Tipografía
El manual pide Codec Pro, que es una fuente paga. El sitio la usa automáticamente si está instalada en la computadora; si no, usa Outfit, una alternativa geométrica gratuita muy parecida.
Para publicarla en internet con Codec Pro hay que comprar la licencia web y agregar los archivos .woff2.

## Fotos
- Deportivas: Unsplash (licencia libre), guardadas en `assets/img/stock/`.
- Productos: fotos originales de los envases, copiadas del sitio anterior (`assets/img/productos/`).
- Logo oficial: `assets/img/logo.png`.
