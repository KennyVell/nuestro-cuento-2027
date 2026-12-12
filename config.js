// ✨ Configuración del cuento ✨
// Aquí se personaliza todo: nombres, cómo se ven los personajes y el plan de la velada.
// Cuando lleguen las fotos, ajustamos los colores y peinados de "el" y "ella".
window.STORY_CONFIG = {
  titulo: "Nuestro Cuento 2027",

  el: {
    name: "Kenny",
    skin: "#b87c5a",
    hair: "#1b110c",
    hairStyle: "curlyFringe", // short | long | longMiddle | curly | curlyTop | curlyFringe | bun | curlyLong
    outfit: "suit",          // suit | dress
    outfitColor: "#22242b",  // chaqueta negra
    pantsColor: "#2b2f3a",
    shirtColor: "#c2bf9f",   // camisa caqui
    tie: false,
    beard: true,
    earring: false,
    earringColor: "#eef3f8",  // arete de brillante
    glasses: false
  },

  ella: {
    name: "Cata",
    skin: "#f6d6bf",
    hair: "#3f261a",
    hairEnds: "#a8714a",     // puntas más claras
    hairStyle: "longMiddle",
    outfit: "dress",
    outfitColor: "#93a487",  // verde salvia
    beard: false,
    glasses: false,
    accessory: "flower"      // flower | none
  },

  // La moto: Suzuki V-Strom 160 blanca
  moto: {
    color: "#f7f8fa",
    accent: "#1f3a8a",
    accent2: "#c8102e",
    cascoEl: "#26272c",
    cascoElla: "#f4f1ec",
    destino: "Entrerríos",
    texto: "Y un día, la burrita tomó el camino hacia las montañas del norte, con Cata bien abrazada a Kenny (un poquito por amor y otro poquito por susto) y el viento frío colándose por los cascos. Allá, entre neblina, potreros y vacas curiosas, los esperaba Entrerríos: la finca, la familia, el lugar donde empezó la historia de ella. Fue apenas el primer viaje de carretera… al mapa todavía le quedan muchos caminos por recorrer juntos."
  },

  // El primer libro: el que Cata hizo a mano (frases de sus páginas)
  primerLibro: {
    inicio: "Hace un tiempo, Cata hizo a mano un libro de páginas negras y letra blanquita. Empezaba el día en que Kenny decidió ser «el hombre más valiente y sincero del mundo» y Cata se animó a «arrojar todos sus miedos al vacío». Este es el segundo tomo… y esta vez lo escribimos a cuatro manos.",
    final: "…sin importar que sea un día soleado o la noche más oscura.",
    recuerdos: [
      { icono: "⚽", titulo: "Los partidos", texto: "…fueron a partidos…" },
      { icono: "✈️", titulo: "Los viajes", texto: "…viajaron…" },
      { icono: "🏍️", titulo: "La moto", texto: "…y montaron mucho en moto… aunque Cata tenía miedo." },
      { icono: "👕", titulo: "Iguales", texto: "…se vistieron igual…" },
      { icono: "📺", titulo: "Famosos", texto: "…salieron en televisión…" },
      { icono: "🦎", titulo: "Las iguanas", texto: "…fueron a ver iguanas…" },
      { icono: "🎓", titulo: "La U", texto: "…vivieron su último día en la U." },
      { icono: "💼", titulo: "A trabajar", texto: "…y empezaron a trabajar." },
      { icono: "🎤", titulo: "El primer concierto", texto: "…fueron a su primer concierto…" },
      { icono: "🍪", titulo: "Las galletas", texto: "…encontraron personajes iguales a ellos, hasta en las galletas." },
      { icono: "🎳", titulo: "Los bolos", texto: "…fueron a bolos…" },
      { icono: "🎆", titulo: "Año Nuevo", texto: "…celebraron juntos Año Nuevo." },
      { icono: "💒", titulo: "La boda", texto: "…y hasta fueron a una boda." },
      { icono: "🍦", titulo: "El helado", texto: "…con el amor que le tiene Kenny al helado de avellanas de C&W." },
      { icono: "💋", titulo: "El secreto", texto: "«Besitos en las pompis»" }
    ]
  },

  // La velada: miércoles 16 de diciembre de 2026. Kenny la recoge en la oficina (Cortezza, Las Palmas)
  fecha: "2026-12-16",
  hora: "5:00 p. m.",
  lugar: "Te recojo en la oficina (la burrita ya sabe el camino)",

  velada: [
    {
      hora: "5:00 p. m.",
      icono: "🏍️",
      titulo: "La princesa sale de la torre",
      texto: "Kenny y la burrita esperan a la salida de Cortezza. Se cierra el computador, se acaba la jornada: desde aquí, el único pendiente es soñar. Abrígate bien: arriba hace fresquito (y esta vez se vale abrazar fuerte sin susto).",
      mapa: "Edificio Cortezza Las Palmas Medellín"
    },
    {
      hora: "5:30 p. m.",
      icono: "🌅",
      titulo: "La Reunión de las Estrellas",
      texto: "Mesa junto a la ventana en Simah, al atardecer. Abrimos este libro y escribimos 2027 entre los dos, capítulo por capítulo.",
      mapa: "Simah restaurante Las Palmas Medellín"
    },
    {
      hora: "7:30 p. m.",
      icono: "🍷",
      titulo: "La cena del reino",
      texto: "Brindamos por lo que brilló en 2026 y por los sueños que acabamos de dibujar.",
    },
    {
      hora: "9:00 p. m.",
      icono: "🎄",
      titulo: "Paseo entre los Alumbrados",
      texto: "Bajamos a Parques del Río a caminar entre las luces de diciembre con el cuento ya sellado.",
      mapa: "Parques del Río Medellín"
    },
    {
      hora: "10:00 p. m.",
      icono: "🤫",
      titulo: "El final secreto",
      texto: "Eso… todavía no se puede contar."
    }
  ]
};
