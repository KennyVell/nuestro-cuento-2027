// ✨ Configuración del cuento ✨
// Aquí se personaliza todo: nombres, cómo se ven los personajes y el plan de la velada.
// Cuando lleguen las fotos, ajustamos los colores y peinados de "el" y "ella".
window.STORY_CONFIG = {
  titulo: "Nuestro Cuento 2027",

  el: {
    name: "Kenny",
    skin: "#a66d4b",
    hair: "#1b110c",
    hairStyle: "curlyTop",   // short | long | longMiddle | curly | curlyTop | bun | curlyLong
    outfit: "suit",          // suit | dress
    outfitColor: "#d49a3a",  // chaqueta mostaza
    pantsColor: "#3b5478",   // jean
    shirtColor: "#ffffff",
    tie: false,
    beard: true,
    earring: true,
    glasses: false
  },

  ella: {
    name: "Cata",
    skin: "#f4d0b4",
    hair: "#8b5a3a",
    hairStyle: "longMiddle",
    outfit: "dress",
    outfitColor: "#c9553f",  // vestido rojo-terracota
    beard: false,
    glasses: false,
    accessory: "flower"      // flower | none
  },

  // El primer libro: el que Cata hizo a mano (frases de sus páginas)
  primerLibro: {
    inicio: "Hace un tiempo, Cata hizo a mano un libro de páginas negras y letra blanca. Empezaba el día en que Kenny decidió ser «el hombre más valiente y sincero del mundo» y Cata decidió «arrojar todos sus miedos al vacío». Este es el segundo tomo.",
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

  // La velada (fecha sugerida: jueves 17 de diciembre de 2026, entre semana hay menos gente en los alumbrados)
  fecha: "2026-12-17",
  hora: "4:30 p. m.",
  lugar: "Las Palmas, con Medellín a nuestros pies",

  velada: [
    {
      hora: "4:30 p. m.",
      icono: "🚗",
      titulo: "La subida a la montaña",
      texto: "Subimos por Las Palmas mientras la ciudad empieza a encender sus luces. Lleva chaqueta: arriba hace fresquito.",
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
