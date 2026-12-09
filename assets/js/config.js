// Datos del negocio en un solo sitio.
// [PROVISIONAL] = sacado de fuentes públicas (Infoguía, Instagram), sin confirmar con el negocio.
window.MM_CONFIG = {
  nombre: "Monte & Moro Autoservicios",
  ciudad: "Carora, Lara",
  whatsapp: "584129915358", // [PROVISIONAL] teléfono de la Sede Carrera 7 en Infoguía
  instagram: "https://www.instagram.com/montemoroautoservicios/",
  facebook: "https://www.facebook.com/profile.php?id=100065156304467",
  sedes: [
    { id: "14feb", nombre: "Av. 14 de Febrero", direccion: "Av. 14 de Febrero, Carora, Lara", telefono: "+58 252 422 0676",
      maps: "https://www.google.com/maps/search/?api=1&query=Monte+Moro+Autoservicios+Av+14+de+Febrero+Carora", horario: "" },
    { id: "portugal", nombre: "Carrera 7 Portugal", direccion: "Carrera 07 Portugal, Carora, Lara", telefono: "+58 412 991 5358",
      maps: "https://www.google.com/maps/search/?api=1&query=Monte+Moro+Autoservicios+Carrera+7+Portugal+Carora", horario: "" }
  ],
  // Aceites a granel vistos en sus tambores. «uso» y «para» son orientativos (conocimiento general, no del negocio).
  aceites: [
    { id: "o1540s", marca: "Oilven", sae: "15W40", tipo: "Semisintético", tambor: "#123a8c", punto: "#2B64AB",
      uso: "Gasolina y diésel, uso diario", para: ["carro", "camioneta", "diesel"],
      desc: "Multigrado versátil para el día a día: protege en el arranque y aguanta el calor." },
    { id: "o2050s", marca: "Oilven", sae: "20W50", tipo: "Semisintético", tambor: "#0f2f7a", punto: "#0A1E63",
      uso: "Clima cálido, motores con kilometraje", para: ["carro", "camioneta", "km"],
      desc: "Más cuerpo para motores que ya tienen sus kilómetros y trabajan con calor." },
    { id: "o2050m", marca: "Oilven", sae: "20W50", tipo: "Mineral", tambor: "#0c3f63", punto: "#0E5A73",
      uso: "Carros y camionetas de uso rudo", para: ["camioneta", "km"],
      desc: "Mineral de confianza para motores trabajadores y de mantenimiento sencillo." },
    { id: "l2050m", marca: "LMV", sae: "20W50", tipo: "Mineral", tambor: "#24287a", punto: "#4B3FA8",
      uso: "Motores de alto kilometraje", para: ["km", "carro"],
      desc: "Alternativa mineral para alargar la vida de motores veteranos." },
    { id: "odsl50", marca: "Oilven", sae: "DIESEL", sub: "SAE 50", tipo: "Monogrado diésel", tambor: "#18264a", punto: "#2A3446",
      uso: "Camiones y maquinaria de trabajo", para: ["diesel", "maquina"],
      desc: "Monogrado pensado para diésel de trabajo pesado: camiones, tractores y montacargas." }
  ],
  vehiculos: [
    { id: "carro", nombre: "Carro" }, { id: "camioneta", nombre: "Camioneta" }, { id: "km", nombre: "Alto kilometraje" },
    { id: "diesel", nombre: "Camión / diésel" }, { id: "maquina", nombre: "Maquinaria" }
  ],
  servicios: [
    { id: "cambio", nombre: "Cambio de aceite", sub: "Aceite + filtro", icono: "gota",
      ideal: "Cuando toque el cambio", incluye: "Aceite a granel o envasado y filtro", pago: "Contado o Cashea" },
    { id: "granel", nombre: "Aceite a granel", sub: "De la pipa a tu carro", icono: "pipa",
      ideal: "Ahorrar sin bajar la calidad", incluye: "Oilven o LMV, tú eliges los litros", pago: "Contado o Cashea" },
    { id: "filtros", nombre: "Filtros", sub: "Aceite, aire, gasolina", icono: "filtro",
      ideal: "Completar el mantenimiento", incluye: "Para carro, agrícolas y pesados", pago: "Contado o Cashea" },
    { id: "baterias", nombre: "Baterías", sub: "Para carro y moto", icono: "bateria",
      ideal: "Arranques flojos o batería vieja", incluye: "Húmedas, calcio, AGM/GEL y más", pago: "Contado o Cashea" },
    { id: "bombas", nombre: "Bombas de gasolina", sub: "No te quedes accidentado", icono: "bomba",
      ideal: "El carro se apaga o no arranca", incluye: "Bombas para varios modelos", pago: "Contado o Cashea" },
    { id: "lavado", nombre: "Lavado completo", sub: "Por dentro y por fuera", icono: "lavado",
      ideal: "Dejarlo como nuevo", incluye: "Lavado completo del vehículo", pago: "Contado o Cashea" },
    { id: "maquinaria", nombre: "Maquinaria", sub: "Aceites y filtros pesados", icono: "tractor",
      ideal: "Tractores, montacargas y camiones", incluye: "Diésel SAE 50 y filtros pesados", pago: "Contado o Cashea" }
  ],
  productos: [
    { id: "filtro", nombre: "Filtro de aceite", detalle: "Para tu modelo", tag: "Esencial", icono: "filtro" },
    { id: "bateria", nombre: "Batería", detalle: "Húmeda, calcio o AGM", tag: "Arranque", icono: "bateria" },
    { id: "bomba", nombre: "Bomba de gasolina", detalle: "Según modelo", tag: "Repuesto", icono: "bomba" },
    { id: "roshfrans", nombre: "Roshfrans Run-PWR 5W-30", detalle: "100 % sintético · 950 ml", tag: "Nuevo", icono: "botella" },
    { id: "transmision", nombre: "Aceite de transmisión", detalle: "80W-90 · 75W-90 · SAE 90", tag: "Caja", icono: "engranaje" }
  ],
  marcas: ["Oilven", "LMV", "Roshfrans", "Shell", "Castrol", "Bosch", "ACDelco", "NGK", "Titan", "Duncan", "Inca"]
};
window.MM_WA = function (texto) {
  return "https://wa.me/" + window.MM_CONFIG.whatsapp + "?text=" + encodeURIComponent(texto);
};
