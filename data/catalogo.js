/*
 * Catálogo de productos — Feria de Plásticos MASCARDI (22 productos)
 * Para reemplazar por fotos reales, guardá la imagen en `img/` y completá `foto: "img/archivo.webp"`.
 */
window.MASCARDI_CATALOGO = [
  /* ===================== MUEBLES (4) ===================== */
  {
    id: "silla-reforzada",
    producto: "Silla plástica reforzada",
    categoria: "Muebles",
    descripcion_corta: "Apilable · patio, galería o comedor",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 silla",
    precio: 18500,
    foto: "",
    ilustracion: "silla",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco", hex: "#F5F5F2", precio: 18500 },
      { nombre: "Negro", hex: "#202124", precio: 18500 },
      { nombre: "Verde", hex: "#2A6B4A", precio: 18500 }
    ]
  },
  {
    id: "mesa-cuadrada",
    producto: "Mesa cuadrada apilable",
    categoria: "Muebles",
    descripcion_corta: "75 × 75 cm con orificio para sombrilla",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 mesa",
    precio: 48900,
    foto: "",
    ilustracion: "mesa",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco", hex: "#F5F5F2", precio: 48900 },
      { nombre: "Negro", hex: "#202124", precio: 48900 }
    ]
  },
  {
    id: "banqueta-alta",
    producto: "Banqueta reforzada",
    categoria: "Muebles",
    descripcion_corta: "Apilable · 46 cm de alto antideslizante",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 banqueta",
    precio: 11800,
    foto: "",
    ilustracion: "banqueta",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Negro", hex: "#202124", precio: 11800 },
      { nombre: "Blanco", hex: "#F5F5F2", precio: 11800 },
      { nombre: "Rojo", hex: "#D91E18", precio: 11800 }
    ]
  },
  {
    id: "sillon-playero",
    producto: "Sillón bajo con apoyabrazos",
    categoria: "Muebles",
    descripcion_corta: "Respaldo anatómico · exterior e interior",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 sillón",
    precio: 24500,
    foto: "",
    ilustracion: "sillon",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco", hex: "#F5F5F2", precio: 24500 },
      { nombre: "Verde", hex: "#2A6B4A", precio: 24500 },
      { nombre: "Azul", hex: "#295A96", precio: 24500 }
    ]
  },

  /* ===================== ORDEN (5) ===================== */
  {
    id: "caja-organizadora",
    producto: "Caja organizadora con tapa",
    categoria: "Orden",
    descripcion_corta: "Trabas laterales firmes · transparente",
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
    id: "cajonera-4",
    producto: "Cajonera 4 cajones con ruedas",
    categoria: "Orden",
    descripcion_corta: "82 × 40 × 38 cm · guardado de dormitorio o baño",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 cajonera",
    precio: 54000,
    foto: "",
    ilustracion: "cajonera",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco / Gris", hex: "#E5E7EA", precio: 54000 },
      { nombre: "Negro", hex: "#25272A", precio: 54000 }
    ]
  },
  {
    id: "cesto-ropa",
    producto: "Cesto de ropa calado con tapa",
    categoria: "Orden",
    descripcion_corta: "45 litros con ventilación lateral",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 cesto",
    precio: 22400,
    foto: "",
    ilustracion: "cesto",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Blanco", hex: "#F4F4F0", precio: 22400 },
      { nombre: "Gris perla", hex: "#A8ACB0", precio: 22400 },
      { nombre: "Negro", hex: "#242527", precio: 22400 }
    ]
  },
  {
    id: "canasto-apilable",
    producto: "Canasto organizador calado",
    categoria: "Orden",
    descripcion_corta: "Con asas laterales · placard, baño o alacena",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 canasto",
    precio: 4200,
    foto: "",
    ilustracion: "canasto",
    tipo_variante: "Tamaño",
    variantes: [
      { nombre: "Chico", detalle: "26 × 18 × 12 cm", precio: 4200 },
      { nombre: "Mediano", detalle: "34 × 24 × 15 cm", precio: 6500 },
      { nombre: "Grande", detalle: "42 × 30 × 19 cm", precio: 8900 }
    ]
  },
  {
    id: "zapatero-3",
    producto: "Zapatero apilable 3 niveles",
    categoria: "Orden",
    descripcion_corta: "Armado sin herramientas · hasta 9 pares",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 zapatero",
    precio: 19800,
    foto: "",
    ilustracion: "zapatero",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Negro", hex: "#222326", precio: 19800 },
      { nombre: "Gris", hex: "#8A8F94", precio: 19800 }
    ]
  },

  /* ===================== COCINA (4) ===================== */
  {
    id: "pack-3-tuppers",
    producto: "Pack de 3 contenedores herméticos",
    categoria: "Cocina",
    descripcion_corta: "Aptos freezer y microondas · 750 ml, 1,2 L y 2 L",
    unidad_o_pack: "Pack x 3",
    aclaracion_precio: "Precio por el pack de 3",
    precio: 9800,
    foto: "",
    ilustracion: "tuppers",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Tapa roja", hex: "#D91E18", precio: 9800 },
      { nombre: "Tapa cristal", hex: "#D7DDE2", precio: 9800 },
      { nombre: "Tapa gris", hex: "#6E7378", precio: 9800 }
    ]
  },
  {
    id: "escurridor-platos",
    producto: "Escurridor de platos con bandeja",
    categoria: "Cocina",
    descripcion_corta: "Capacidad 14 platos + cubiertero desmontable",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 escurridor",
    precio: 13600,
    foto: "",
    ilustracion: "escurridor",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Negro", hex: "#222326", precio: 13600 },
      { nombre: "Gris", hex: "#8C9197", precio: 13600 },
      { nombre: "Rojo", hex: "#D91E18", precio: 13600 }
    ]
  },
  {
    id: "jarra-medidora",
    producto: "Jarra con tapa hermética 2 L",
    categoria: "Cocina",
    descripcion_corta: "Pico vertedor con traba · apta puerta de heladera",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 jarra",
    precio: 5400,
    foto: "",
    ilustracion: "jarra",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Tapa roja", hex: "#D91E18", precio: 5400 },
      { nombre: "Tapa blanca", hex: "#EFEFEA", precio: 5400 }
    ]
  },
  {
    id: "pack-6-vasos",
    producto: "Pack de 6 vasos irrompibles",
    categoria: "Cocina",
    descripcion_corta: "350 ml apilables · uso diario, patio o pileta",
    unidad_o_pack: "Pack x 6",
    aclaracion_precio: "Precio por el pack de 6",
    precio: 7200,
    foto: "",
    ilustracion: "vasos",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Surtidos", hex: "#D91E18", precio: 7200 },
      { nombre: "Cristal", hex: "#DDE3E8", precio: 7200 },
      { nombre: "Humo", hex: "#5A6066", precio: 7200 }
    ]
  },

  /* ===================== LIMPIEZA (4) ===================== */
  {
    id: "pack-3-baldes",
    producto: "Pack de 3 baldes reforzados",
    categoria: "Limpieza",
    descripcion_corta: "10 litros cada uno · manija firme y pico vertedor",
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
    id: "palangana-redonda",
    producto: "Palangana redonda reforzada",
    categoria: "Limpieza",
    descripcion_corta: "Borde ancho antideslizante · lavado y uso diario",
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
    id: "balde-mopa",
    producto: "Balde escurridor con mopa",
    categoria: "Limpieza",
    descripcion_corta: "Centrífugo 360° con cabo extensible + 2 repuestos",
    unidad_o_pack: "Kit completo",
    aclaracion_precio: "Precio por 1 kit completo",
    precio: 28500,
    foto: "",
    ilustracion: "mopa",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Rojo / Negro", hex: "#D91E18", precio: 28500 },
      { nombre: "Gris / Azul", hex: "#2D5D9B", precio: 28500 }
    ]
  },
  {
    id: "tacho-pedal",
    producto: "Tacho de basura con pedal 20 L",
    categoria: "Limpieza",
    descripcion_corta: "Tapa con cierre firme y aro sujetabolsa interior",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 tacho",
    precio: 17900,
    foto: "",
    ilustracion: "tacho",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Negro", hex: "#202124", precio: 17900 },
      { nombre: "Blanco", hex: "#F5F5F2", precio: 17900 },
      { nombre: "Gris", hex: "#7E848A", precio: 17900 }
    ]
  },

  /* ===================== ENVASES (3) ===================== */
  {
    id: "bidon-20l",
    producto: "Bidón vacío de 20 litros",
    categoria: "Envases",
    descripcion_corta: "Tapa a rosca hermética · agua o líquidos de limpieza",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 bidón vacío",
    precio: 11500,
    foto: "",
    ilustracion: "bidon",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Natural", hex: "#E4E6E2", precio: 11500 },
      { nombre: "Azul", hex: "#2B6CB0", precio: 11500 }
    ]
  },
  {
    id: "bidon-canilla",
    producto: "Bidón con canilla 10 litros",
    categoria: "Envases",
    descripcion_corta: "Boca ancha fácil de llenar · ideal camping o mesa",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 bidón con canilla",
    precio: 13400,
    foto: "",
    ilustracion: "bidon_canilla",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Natural", hex: "#E4E6E2", precio: 13400 },
      { nombre: "Celeste", hex: "#5A9FD4", precio: 13400 }
    ]
  },
  {
    id: "tambor-tapa",
    producto: "Tambor plástico con tapa y aro",
    categoria: "Envases",
    descripcion_corta: "Alta densidad con cierre metálico hermético",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 tambor vacío",
    precio: 34000,
    foto: "",
    ilustracion: "tambor",
    tipo_variante: "Tamaño",
    variantes: [
      { nombre: "60 litros", detalle: "Ø 40 × 62 cm", precio: 34000 },
      { nombre: "120 litros", detalle: "Ø 50 × 80 cm", precio: 56000 }
    ]
  },

  /* ===================== JARDÍN (2) ===================== */
  {
    id: "maceta-plato",
    producto: "Maceta redonda con plato",
    categoria: "Jardín",
    descripcion_corta: "Protección UV para intemperie · textura mate",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 maceta con plato",
    precio: 4800,
    foto: "",
    ilustracion: "maceta",
    tipo_variante: "Tamaño",
    variantes: [
      { nombre: "N° 22", detalle: "Ø 22 × 20 cm", precio: 4800 },
      { nombre: "N° 30", detalle: "Ø 30 × 27 cm", precio: 7900 },
      { nombre: "N° 38", detalle: "Ø 38 × 34 cm", precio: 12600 }
    ]
  },
  {
    id: "regadera-10l",
    producto: "Regadera con flor desmontable",
    categoria: "Jardín",
    descripcion_corta: "10 litros · doble asa ergonómica",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 regadera",
    precio: 9600,
    foto: "",
    ilustracion: "regadera",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Verde", hex: "#2A6B4A", precio: 9600 },
      { nombre: "Gris", hex: "#767B80", precio: 9600 },
      { nombre: "Rojo", hex: "#D91E18", precio: 9600 }
    ]
  },
  {
    id: "manguera-15m",
    producto: "Manguera reforzada con acoples",
    categoria: "Jardín",
    descripcion_corta: "1/2 pulgada antituerce · con pico regador",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 rollo con acoples",
    precio: 16900,
    foto: "",
    ilustracion: "manguera",
    tipo_variante: "Largo",
    variantes: [
      { nombre: "15 metros", precio: 16900 },
      { nombre: "25 metros", precio: 26400 }
    ]
  },
  {
    id: "pulverizador-2l",
    producto: "Pulverizador a presión 2 litros",
    categoria: "Jardín",
    descripcion_corta: "Boquilla regulable · riego o limpieza",
    unidad_o_pack: "Unidad",
    aclaracion_precio: "Precio por 1 pulverizador",
    precio: 8700,
    foto: "",
    ilustracion: "pulverizador",
    tipo_variante: "Color",
    variantes: [
      { nombre: "Verde", hex: "#2A6B4A", precio: 8700 },
      { nombre: "Rojo", hex: "#D91E18", precio: 8700 }
    ]
  }
];
