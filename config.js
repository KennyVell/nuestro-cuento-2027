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

  // La mamá de Cata: sale en el paseo de fotos, buscando su gallina
  mama: {
    name: "Doña Mery",
    skin: "#dfae88",
    hair: "#bdb9c1",         // sus canas
    hairStyle: "cortico",    // corto y suelto
    outfit: "chaqueta",      // chaqueta clara abierta, blusa de cebra y jeans
    outfitColor: "#d9cbb4",
    pantsColor: "#4a6384",
    ramo: true,              // con sus flores en la mano
    beard: false,
    glasses: false,
    accessory: "none"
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

  // La velada: sirve para cualquier lugar y cualquier día (en la casa, en un restaurante, donde sea).
  // El libro solo muestra mes y año; se toman solos al abrir la carta. Para fijarla: fecha: "2026-12-31"
  fecha: "",

  velada: [
    {
      icono: "💛",
      titulo: "Un lugar para dos",
      texto: "No importa dónde: si estamos los dos, ese es el lugar del cuento. Se guardan los celulares, se acaban los afanes y empieza la magia."
    },
    {
      icono: "📖",
      titulo: "La Reunión de las Estrellas",
      texto: "Abrimos este libro y escribimos 2027 entre los dos, capítulo por capítulo."
    },
    {
      icono: "🥂",
      titulo: "El banquete del reino",
      texto: "Algo rico para compartir y un brindis por lo que brilló en 2026 y por los sueños que acabamos de dibujar."
    },
    {
      icono: "📸",
      titulo: "El retrato de los héroes",
      texto: "Toda gran historia necesita pruebas. Nos tomamos las fotos de esta noche (se vale salir despeinados)."
    },
    {
      icono: "🤫",
      titulo: "El final secreto",
      texto: "Eso… todavía no se puede contar.",
      // Se abre solo cuando sellan el pacto al final del libro
      revela: {
        icono: "💌",
        titulo: "El final secreto: un vale",
        texto: "Vale por la próxima cita: tú escoges el plan, el día y el antojo… yo pongo todo lo demás. Este cuento apenas va en el primer capítulo."
      }
    }
  ],

  // Retos para el álbum de fotos
  retos: [
    { icono: "🤳", texto: "Una selfie de los dos" },
    { icono: "🕯️", texto: "La velita prendida" },
    { icono: "🤝", texto: "Nuestras manos" },
    { icono: "🌹", texto: "Cata con su rosa" },
    { icono: "😝", texto: "La cara más chistosa" },
    { icono: "😘", texto: "Un besito" }
  ],

  // Desde este día se puede abrir la cápsula del tiempo
  capsula: "2027-12-01"
};
