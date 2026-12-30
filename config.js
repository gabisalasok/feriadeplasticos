/*
 * Configuración general de Feria de Plásticos — MASCARDI
 * Modificá estos valores sin tocar el resto del código.
 */
window.MASCARDI_CONFIG = {
  businessName: "Feria de Plásticos",
  brandName: "MASCARDI",
  location: "Formosa, Argentina",

  // Número real del negocio en formato internacional (sin +, espacios ni guiones)
  whatsappNumber: "5493704515351",
  // Número legible para mostrar en pantalla
  whatsappDisplay: "3704 515351",

  // Clave usada para guardar un número de prueba temporal en localStorage
  demoStorageKey: "mascardi_whatsapp_override",

  // Opciones de entrega (NO se preselecciona ninguna por defecto)
  deliveryOptions: [
    {
      id: "retiro",
      label: "Retiro en el local",
      hint: "Pasás a retirar tu pedido sin costo de envío",
      requiresAddress: false
    },
    {
      id: "envio",
      label: "Envío a domicilio",
      hint: "Coordinamos entrega y costo de envío por WhatsApp",
      requiresAddress: true
    }
  ],

  // Medios de pago disponibles
  paymentOptions: [
    "Efectivo",
    "Transferencia",
    "Tarjeta / QR",
    "Lo defino por WhatsApp"
  ],

  // Mensaje inicial para compartir en bio o redes
  bioGreeting: "Hola, quiero hacer un pedido en Feria de Plásticos MASCARDI"
};
