# El Container PF

Sitio estatico de la tienda online El Container PF (125 paginas).

- Se publica con GitHub Pages desde la rama main, en la raiz del repositorio.
- El catalogo que consume el navegador esta en data/catalogo.json (precios de venta, sin costos de compra).
- Los precios son referenciales hasta confirmar el flete del envio y la factura de aduana; por eso cada
  ficha lleva el aviso "Precio referencial - a confirmar".

## Como se actualiza

El sitio se genera con las herramientas que estan fuera de este repositorio (cuadro de precios en Excel,
generador del catalogo y validador). Cuando el modelo de precios recalcula, data/catalogo.json
se regenera y se sube aqui.
