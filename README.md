# El Container PF — tienda online

Sitio estático de la tienda online **El Container PF** (125 páginas), publicado en **GitHub Pages**:
<https://elcontainerpf.github.io/> (raíz del repositorio `elcontainerpf.github.io`).
Esa es la **URL oficial de la tienda**: se actualiza sola con cada `push`.

## Qué incluye

- `index.html` y las páginas de categoría, marca, ficha de producto, guías y páginas institucionales.
- `data/catalogo.json`: catálogo que consume el navegador (precios de venta, **sin costos de compra**).
- `assets/`: CSS, JS, íconos e imágenes de marca. Los productos sin foto real muestran un placeholder.

## Datos

El repositorio es público y **no incluye** costos de compra, facturas, el cuadro de precios en Excel
ni las herramientas de generación: esos archivos son internos y se manejan aparte.

Los precios mostrados son **referenciales** hasta confirmar el flete del envío (HAWB VEA0402335898)
y la factura de aduana (SENIAT y agente de aduana); por eso cada ficha lleva el aviso
«Precio referencial - a confirmar».

## Cómo se actualiza

El sitio se genera con herramientas que viven fuera de este repositorio (cuadro de precios en Excel,
generador de catálogo y validador). Cuando el modelo recalcula, `data/catalogo.json` se regenera y se sube aquí.

```bash
git clone <URL-DEL-REPO> elcontainer
cd elcontainer
git add -A && git commit -m 'Actualiza el catálogo' && git push
```

## Publicación

- URL oficial: <https://elcontainerpf.github.io/> (GitHub Pages, sin costo de hosting)
- GitHub Pages: *Settings → Pages → rama `main`, carpeta `/`*.
