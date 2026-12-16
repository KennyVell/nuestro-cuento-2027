# 📖 Nuestro Cuento 2027

Un libro de cuentos interactivo para la reunión de pareja de diciembre: recordar, soñar y planear 2027 juntos.

## Capítulos
- Portada
- Prólogo: una carta sellada (la invitación)
- Capítulo 0: El primer libro (recuerdos que se voltean)
- Capítulo I: Antes del viaje (preguntas para cada uno)
- Capítulo II: Una velita para 2027 (la velita, la rosa y el deseo)
- Capítulo III: El mapa de los sueños (sueños y plan al revés)
- Capítulo IV: Estrellas y nubes de 2026 (lo que brilló y lo que se nubló)
- Capítulo V: Los cinco reinos (cinco temas)
- Capítulo VI: Los pactos inquebrantables (lo no negociable de cada uno)
- Capítulo VII: Muchas aventuras más (la burrita rumbo a Entrerríos y cuatro aventuras con fecha)
- Capítulo VIII: La velada (sirve para cualquier lugar: en la casa, en un restaurante, donde sea)
- Capítulo IX: El álbum de esta cita (cámara con temporizador, polaroids con notica y collage para compartir)
- Capítulo X: La cápsula del tiempo (cartas selladas hasta diciembre de 2027)
- Epílogo: el pacto sellado (se puede imprimir o guardar como PDF)

## Detalles
- Páginas que giran como un libro; se pasan arrastrando con el dedo desde cualquier parte.
- Música de piano original y sonidos generados en el navegador (botón 🎵 para silenciar).
- El piano usa las grabaciones del [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) de Alexander Holm (licencia [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/)), que el navegador carga desde `tonejs.github.io`. Si no cargan, suena un piano sintetizado de respaldo.
- Cada sueño es una estrella: al cumplirlo se enciende en la constelación.
- Funciona sin internet después de la primera visita (`sw.js`).
- Pensado para iPad, y también se adapta a celulares.

## Personalizar
Todo está en `config.js`: nombres, cómo se ven los personajes, la moto, los recuerdos, la velada, los retos de fotos y la fecha de la cápsula. De la cita solo se muestran el mes y el año, que se toman solos al abrir la carta.

## La cartica con QR
`cartica/` es una hoja carta para imprimir por una sola cara y doblar dos veces (al 100 %, sin ajustar). Con `cartica/?digital` sale la versión para enviar por chat.

## Ensayo
Abriendo la página con `?ensayo` al final se puede probar todo sin guardar nada en el libro de verdad, y revisar que el dispositivo esté listo.

## Privacidad y respaldo
Lo que se escribe y las fotos quedan solo en el navegador donde se usa el libro (localStorage e IndexedDB). No se envía a ningún servidor. En el epílogo, «Guardar nuestro recuerdo» crea un archivo HTML con todo, que también sirve para recuperarlo.

Al cambiar cualquier archivo, hay que subir el número `?v=` en `index.html`: así se actualiza la copia sin internet.

## Despliegue
Sitio estático, sin compilación: GitHub Pages lo sirve desde la rama `main`.

En la portada, «Cambiar nuestro estilo» deja escoger los colores de la ropa y de la flor; quedan guardados en el dispositivo y en el archivo de recuerdo.
