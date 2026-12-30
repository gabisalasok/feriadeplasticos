/*
 * Configuración de Feria de Plásticos — MASCARDI (Formosa, Argentina)
 */
window.MASCARDI_CONFIG = {
  businessName: "Feria de Plásticos",
  brandName: "MASCARDI",
  location: "Formosa",

  // Número oficial de WhatsApp del negocio (formato internacional, solo dígitos)
  whatsappNumber: "5493704515351",
  whatsappDisplay: "3704 515351",

  // Opciones de entrega (sin preselección por defecto)
  deliveryOptions: [
    {
      id: "retiro",
      label: "Retiro en el local",
      hint: "Sin costo de envío",
      requiresAddress: false
    },
    {
      id: "envio",
      label: "Envío a domicilio",
      hint: "Coordinamos entrega por WhatsApp",
      requiresAddress: true
    }
  ],

  // Medios de pago
  paymentOptions: [
    "Efectivo",
    "Transferencia",
    "Tarjeta / QR",
    "Lo defino por WhatsApp"
  ]
};
