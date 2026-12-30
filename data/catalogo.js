/*
 * Catálogo inicial de productos — Feria de Plásticos MASCARDI
 *
 * Cómo actualizar un producto:
 * - producto: nombre común que reconoce el cliente
 * - categoria: "Muebles" | "Orden" | "Limpieza" | "Envases"
 * - descripcion_corta: medida o uso en una sola línea
 * - unidad_o_pack: etiqueta corta ("Unidad" o "Pack x 3")
 * - aclaracion_precio: texto obligatorio debajo del precio ("Precio por 1 silla", "Precio por el pack de 3", etc.)
 * - precio: precio base en pesos argentinos (número entero, sin puntos ni signo $)
 * - foto: ruta de imagen real (ej. "img/silla-reforzada.webp"). Si está vacío "", usa ilustración técnica automática.
 * - tipo_variante: "Color" o "Tamaño"
 * - variantes: lista de opciones disponibles. Cada variante puede definir su propio `precio` y `hex` (si es color).
 */
window.MASCARDI_CATALOGO = [
  {
    id: "silla-reforzada",
    producto: "Silla plástica reforzada",
    categoria: "Muebles",
    descripcion_corta: "Apilable para galería, patio o comedor · soporta uso diario intenso",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 silla",
    precio: 18500,
    foto: "",
    ilustracion: "silla",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco", hex: "#F5F5F3", precio: 18500 },
      { nombre: "Negro", hex: "#222325", precio: 18500 },
      { nombre: "Verde", hex: "#2E6F4E", precio: 18500 }
    ]
  },
  {
    id: "caja-organizadora",
    producto: "Caja organizadora con tapa",
    categoria: "Orden",
    descripcion_corta: "Con trabas laterales firmes · ideal para ropa, juguetes o despensa",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 caja con tapa",
    precio: 14500,
    foto: "",
    ilustracion: "caja",
    tipo_variante: "Tamaño",
    variantes: [
      { nombre: "15 litros", detalle: "38 × 27 × 20 cm", precio: 14500 },
      { nombre: "30 litros", detalle: "48 × 35 × 25 cm", precio: 21900 },
      { nombre: "50 litros", detalle: "58 × 40 × 32 cm", precio: 29900 }
    ]
  },
  {
    id: "pack-3-baldes",
    producto: "Pack de 3 baldes reforzados",
    categoria: "Limpieza",
    descripcion_corta: "Baldes de 10 litros con manija plástica firme y pico vertedor",
    unidad_o_pack: "Pack x 3",
    aclaracion_precio: "Precio por el pack de 3",
    precio: 16800,
    foto: "",
    ilustracion: "baldes",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Surtidos", hex: "#D91E18", precio: 16800 },
      { nombre: "Gris grafito", hex: "#5C6268", precio: 16800 },
      { nombre: "Azul", hex: "#2D5D9B", precio: 16800 }
    ]
  },
  {
    id: "bidon-20l",
    producto: "Bidón vacío de 20 litros",
    categoria: "Envases",
    descripcion_corta: "Con tapa a rosca hermética y manija integrada · apto agua o limpieza",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 bidón vacío",
    precio: 11500,
    foto: "",
    ilustracion: "bidon",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Natural translúcido", hex: "#E4E6E2", precio: 11500 },
      { nombre: "Azul", hex: "#2B6CB0", precio: 11500 }
    ]
  },
  {
    id: "palangana-redonda",
    producto: "Palangana redonda reforzada",
    categoria: "Limpieza",
    descripcion_corta: "Borde ancho antideslizante para lavar ropa a mano o uso general",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 palangana",
    precio: 5900,
    foto: "",
    ilustracion: "palangana",
    tipo_variante: "Tamaño",
    variantes: [
      { nombre: "12 litros", detalle: "Ø 40 cm", precio: 5900 },
      { nombre: "20 litros", detalle: "Ø 48 cm", precio: 8400 }
    ]
  },
  {
    id: "cesto-ropa",
    producto: "Cesto de ropa calado con tapa",
    categoria: "Orden",
    descripcion_corta: "Capacidad 45 litros con ventilación lateral y tapa rebatible",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 cesto",
    precio: 22400,
    foto: "",
    ilustracion: "cesto",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco", hex: "#F4F4F0", precio: 22400 },
      { nombre: "Gris perla", hex: "#A8ACB0", precio: 22400 },
      { nombre: "Negro", hex: "#262729", precio: 22400 }
    ]
  },
  {
    id: "pack-3-tuppers",
    producto: "Pack de 3 contenedores herméticos",
    categoria: "Orden",
    descripcion_corta: "Aptos heladera y freezer · tamaños surtidos (750 ml, 1,2 L y 2 L)",
    unidad_o_pack: "Pack x 3",
    aclaracion_precio: "Precio por el pack de 3",
    precio: 9800,
    foto: "",
    ilustracion: "tuppers",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Tapa roja", hex: "#D91E18", precio: 9800 },
      { nombre: "Tapa transparente", hex: "#D9DFE4", precio: 9800 },
      { nombre: "Tapa gris", hex: "#6E7378", precio: 9800 }
    ]
  }
];
