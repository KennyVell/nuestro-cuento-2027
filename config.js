// ✨ Configuración del cuento ✨
// Aquí se personaliza todo: nombres, cómo se ven los personajes y el plan de la velada.
// Cuando lleguen las fotos, ajustamos los colores y peinados de "el" y "ella".
window.STORY_CONFIG = {
  titulo: "Nuestro Cuento 2027",

  el: {
    name: "Él",
    skin: "#e2b08a",
    hair: "#2b1d16",
    hairStyle: "short",      // short | long | curly | bun | curlyLong
    outfit: "suit",          // suit | dress
    outfitColor: "#2f4b84",
    pantsColor: "#22263b",
    shirtColor: "#fff8ec",
    accentColor: "#c9405e",  // corbata
    beard: false,
    glasses: false
  },

  ella: {
    name: "Ella",
    skin: "#f1c6a3",
    hair: "#5b3322",
    hairStyle: "long",
    outfit: "dress",
    outfitColor: "#d9577f",
    beard: false,
    glasses: false,
    accessory: "flower"      // flower | none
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
