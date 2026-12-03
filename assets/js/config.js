/* =========================================================
   JAC Express Sabaneta — datos del negocio (un solo archivo)
   Lo que está vacío ('') la web lo oculta o muestra
   «Información próximamente».
   ========================================================= */
window.JAC_CONFIG = {
  negocio: 'JAC Express Sabaneta',
  descripcion: 'Concesionario autorizado de JAC Motors Venezuela',
  // [PROVISIONAL] Número publicado por JAC Motors Venezuela en la nota de la
  // inauguración de esta sede. Confirmar si es el WhatsApp propio de la sede.
  whatsapp: '584245951236',
  telefonoNacional: '0800-5228952', // Línea nacional JAC (0800-JACVZLA)
  instagram: 'https://www.instagram.com/jacexpress.sabaneta',
  instagramUsuario: '@jacexpress.sabaneta',
  zona: 'Sector Sabaneta, Carora, estado Lara',
  direccion: '', // [PROVISIONAL] dirección exacta pendiente
  horario: '',   // [PROVISIONAL] horario pendiente
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=JAC+Express+Sabaneta+Carora+Lara',
  mapsEmbed: 'https://www.google.com/maps?q=JAC+Express+Sabaneta,+Carora,+Lara,+Venezuela&output=embed',
  rif: 'J-307623934',
  coords: { lat: 10.1722, lon: -70.0811 }, // Carora (para el clima en vivo)
  cuotaArranque: 999,

  modelos: [
    {
      id: 'titanio', nombre: 'Titanio', tipo: 'SUV · 7 puestos', usos: ['familia', 'campo'],
      lema: 'Una SUV para dominar cualquier terreno sin perder el control.',
      specs: [['Motor', '2.0 L Turbo'], ['Potencia', '231 Hp'], ['Torque', '380 Nm'], ['Caja', 'Automática 8V']],
      escena: 'titanio-lago',
      colores: [
        ['Gris Plomo', 'titanio-gris-plomo', '#5d6166'], ['Negro', 'titanio-negro', '#1b1c1e'],
        ['Plata', 'titanio-plata', '#b9bec4'], ['Blanco', 'titanio-blanco', '#eef0f1'],
        ['Rojo', 'titanio-rojo', '#b3161d'], ['Amarillo', 'titanio-amarillo', '#e9b51a'],
        ['Gris Cemento', 'titanio-gris-cemento', '#a4a7a8']
      ]
    },
    {
      id: 'aventura', nombre: 'Aventura Pro', tipo: 'Pickup 4x4 · Edición Limitada', usos: ['campo', 'trabajo'],
      lema: 'Winche, snorkel y suspensión reforzada para ir donde no llega el asfalto.',
      specs: [['Motor', '2.0 L Turbo'], ['Potencia', '231 Hp'], ['Torque', '380 Nm'], ['Tracción', '4x4']],
      escena: 'aventura-tepuy',
      colores: [
        ['Verde', 'aventura-verde', '#4b5a3c'], ['Negro', 'aventura-negro', '#1d1e20'],
        ['Gris Cemento', 'aventura-gris-cemento', '#b2b5b6'], ['Amarillo', 'aventura-amarillo', '#e8b417']
      ]
    },
    {
      id: 'venezolana', nombre: 'La Venezolana', apellido: "Pro Pal' Campo 4x4", tipo: 'Pickup de trabajo · 800 kg', usos: ['trabajo', 'campo'],
      lema: 'Hecha para las jornadas más duras del campo venezolano.',
      specs: [['Motor', '2.0 L Turbo'], ['Potencia', '188 Hp'], ['Torque', '320 Nm'], ['Caja', 'Manual 6V']],
      escena: 'venezolana-campo',
      colores: [
        ['Azul', 'venezolana-azul', '#1f63c4'], ['Blanco', 'venezolana-blanco', '#eef0f1'],
        ['Plata', 'venezolana-plata', '#b5b9bd'], ['Rojo', 'venezolana-rojo', '#b11a22']
      ]
    },
    {
      id: 'tepuy', nombre: 'Tepuy Pro', tipo: 'SUV · tecnología y confort', usos: ['familia', 'ciudad'],
      lema: 'Aventura y confort con techo panorámico y faros LED.',
      specs: [['Motor', '1.5 L Turbo'], ['Potencia', '181 Hp'], ['Torque', '300 Nm'], ['Caja', 'Automática DCT']],
      escena: 'tepuy-sabana',
      colores: [['Blanco', 'tepuy-blanco', '#eef0f1']]
    },
    {
      id: 'gx7', nombre: 'GX7', tipo: 'Sedán · conducción inteligente', usos: ['ciudad', 'familia'],
      lema: 'Rendimiento, confort y carácter para el día a día.',
      specs: [['Motor', '1.5 L Turbo'], ['Potencia', '180 Hp'], ['Torque', '210 Nm'], ['Caja', 'Automática 7 DCT']],
      escena: 'gx7-ciudad',
      colores: [['Rojo', 'gx7-rojo', '#c0161c']]
    }
  ]
};
