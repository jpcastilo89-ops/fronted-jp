/* Datos del negocio en un solo sitio.
   Lo que falta se deja vacío ("") y la web lo oculta o muestra "Información próximamente".
   [SIN CONFIRMAR] = sacado de fuentes públicas, pendiente de confirmar con el negocio. */
window.MADREVIEJA = {
  nombre: "Posada Madrevieja",
  fundacion: "1969",                       // [SIN CONFIRMAR]
  ciudad: "Carora, Lara",
  whatsapp: "584128504351",                 // [PROVISIONAL] número de su carta OlaClick
  telefonoVisible: "0412 850 4351",
  instagram: "https://www.instagram.com/posadamadrevieja",
  tiktok: "https://www.tiktok.com/@madreviejaposada",
  maps: "https://www.google.com/maps/place/Posada+MadreVieja/@10.1671643,-70.0768883,17z",
  direccion: "Av. Francisco de Miranda con Calle Cristo Rey, sector Santo Domingo, Carora, Lara", // [SIN CONFIRMAR]
  horario: "",                              // [PROVISIONAL] vacío → "Información próximamente"
  zonaHoraria: "America/Caracas",

  mensajes: {
    mesa: "Hola Madrevieja, quiero reservar mesa.\nDía: \nHora: \nPersonas: \nOcasión: \nNombre: ",
    habitacion: "Hola Madrevieja, quiero reservar habitación.\nPersonas: \nLlegada: \nNoches: \nNombre: ",
    celebracion: "Hola Madrevieja, quiero celebrar con ustedes.\nOcasión: \nDía: \nPersonas: \nNombre: ",
    general: "Hola Madrevieja, tengo una consulta."
  },

  /* "La casa a esta hora": cada momento cambia el ambiente y lo que se recomienda.
     No indica abierto/cerrado porque el horario no está confirmado. */
  momentos: {
    manana: {
      etiqueta: "Mañana",
      desde: 5, hasta: 11,
      frase: "Las brasas se encienden temprano. Crocantes de chicharrón, queso y suero para empezar el día.",
      fotos: [
        { src: "assets/img/manana-crocantes.webp", alt: "Crocantes de chicharrón con suero sobre un plato blanco" },
        { src: "assets/img/manana-queso-cardenal.webp", alt: "Queso cardenal dorado en salsa napolitana" },
        { src: "assets/img/manana-jardin.webp", alt: "Puerta abierta al jardín de Madrevieja con luz de día" }
      ]
    },
    mediodia: {
      etiqueta: "Mediodía",
      desde: 11, hasta: 16,
      frase: "Almuerzo de familia: la Tostada Caroreña, la sopa de la abuela y la parrilla en su punto.",
      fotos: [
        { src: "assets/img/mediodia-tostada-carorena.webp", alt: "Tostada Caroreña con caraotas, tajadas, papas y ensalada" },
        { src: "assets/img/mediodia-parrilla-mixta.webp", alt: "Parrilla con carne, chorizo, yuca y queso de res" },
        { src: "assets/img/mediodia-patio.webp", alt: "Patio con mesas de hierro bajo la parra" }
      ]
    },
    noche: {
      etiqueta: "Noche",
      desde: 16, hasta: 5,
      frase: "Brasa, jardín y sangría caroreña. Y si la sobremesa se alarga, aquí tienes dónde dormir.",
      fotos: [
        { src: "assets/img/noche-solomo.webp", alt: "Solomo a la brasa con queso de res a la plancha" },
        { src: "assets/img/noche-jardin.webp", alt: "Jardín de Madrevieja iluminado de noche" },
        { src: "assets/img/noche-dulce.webp", alt: "Postre de la casa con merengue" }
      ]
    }
  }
};
