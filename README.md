# MASCARDI · Feria de Plásticos — Catálogo de pedidos por WhatsApp

Sitio web estático liviano (HTML, CSS y JS puro, sin frameworks ni pasos de build) diseñado mobile-first para recibir pedidos claros por WhatsApp y cerrar la venta directo con el vendedor.

## Identidad y contacto

- **Negocio:** Feria de Plásticos — **MASCARDI** (Formosa, Argentina)
- **WhatsApp por defecto (`config.js`):** `5493704515351` (visible como `3704 515351`)
- **Link directo (mensaje vacío):** `https://wa.me/5493704515351`
- **Link con mensaje inicial (bio / redes):** `https://wa.me/5493704515351?text=Hola%2C%20quiero%20hacer%20un%20pedido%20en%20Feria%20de%20Pl%C3%A1sticos%20MASCARDI`

## Estructura del proyecto

- `index.html` — Estructura principal, barra superior con modo prueba, catálogo, botón estático de WhatsApp al costado y panel de pedido.
- `styles.css` — Estilos sobrios mobile-first (rojo sutil de marca MASCARDI + verde WhatsApp).
- `config.js` — Número real de WhatsApp, opciones de entrega y medios de pago.
- `data/catalogo.js` — Lista de productos, variantes, precios y rutas de imágenes.
- `app.js` — Lógica del catálogo, variantes con precio dinámico, consulta rápida por producto ("Me interesa este producto"), carrito en 3 pasos y vista previa en vivo del mensaje.
- `assets/` — Logo oficial (`logo-mascardi.webp`) y favicon (`favicon.svg`).
- `img/` — Carpeta lista para colocar las fotos reales de los productos.

## Cómo reemplazar o cargar productos reales

Podés organizar tu lista primero en formato simple:

```text
Producto | variantes | precio | se vende por unidad o pack
```

Por ejemplo:
- `Silla plástica reforzada | Blanco, Negro, Verde | 18500 | Unidad (Precio por 1 silla)`
- `Caja organizadora con tapa | 15 L ($14.500), 30 L ($21.900), 50 L ($29.900) | 14500 | Unidad (Precio por 1 caja con tapa)`
- `Pack de 3 baldes reforzados | Surtidos, Gris grafito, Azul | 16800 | Pack x 3 (Precio por el pack de 3)`

Luego abrí `data/catalogo.js` y editá o agregá objetos en `window.MASCARDI_CATALOGO`:

```js
{
  id: "silla-reforzada",
  producto: "Silla plástica reforzada",
  categoria: "Muebles",
  descripcion_corta: "Apilable para galería, patio o comedor",
  unidad_o_pack: "Unidad",
  aclaracion_precio: "Precio por 1 silla",
  precio: 18500,
  foto: "img/silla-reforzada.webp", // Dejar "" para usar la ilustración automática
  ilustracion: "silla",
  tipo_variante: "Color",
  variantes: [
    { nombre: "Blanco", hex: "#F5F5F3", precio: 18500 },
    { nombre: "Negro", hex: "#222325", precio: 18500 }
  ]
}
```

### Cómo sumar las fotos reales
1. Guardá las fotos optimizadas (`.webp` o `.jpg`) dentro de la carpeta `img/`.
2. Completá el campo `foto` en `data/catalogo.js`, por ejemplo: `foto: "img/silla-reforzada.webp"`.

## Modo prueba de WhatsApp

En la barra superior tocá **"Configurar WhatsApp del negocio"** para cargar un número temporal de prueba. Se guarda en `localStorage` solo en tu navegador sin modificar el número real en `config.js`.

## Cómo publicar cambios en GitHub Pages

```bash
git add .
git commit -m "Actualizar catálogo de productos"
git push origin main
```

GitHub Pages publica los cambios automáticamente en pocos segundos desde la rama `main` (carpeta raíz `/`).
