/* Datos de la web de Kalma Beauty Concept.
   La web y el panel leen de aquí. Lo que Eli cambia en el panel se guarda encima
   (en la demostración, en este dispositivo; instalada, en el servidor del salón).
   Precios y duraciones: los de su web actual, comprobados el 07/12/2026. */
window.KALMA_BASE = {
  salon: {
    nombre: 'Kalma Beauty Concept',
    telefono: '614 58 10 77',
    whatsapp: '34614581077',
    correo: 'kalmabeautyconcept@gmail.com',
    calle: 'Calle Martín de Torres, 4',
    ciudad: '03202 Elche',
    instagram: 'https://www.instagram.com/kalmabeautyconcept/'
  },
  aviso: { activo: true, texto: 'Navidad: tarjeta regalo de 100 € con 15 € más de regalo', enlace: '#vales' },
  portada: {
    titulo: 'Tu pelo,\nen calma.',
    frase: 'Peluquería, color, extensiones, uñas y estética, en Elche.',
    nota: '4,9', resenas: '151',
    espejo: [
      { foto: 'balayage-rubio-ondas', nombre: 'Balayage', precio: 'desde 65 €' },
      { foto: 'cobrizo-ondas', nombre: 'Cobrizo', precio: 'tinte desde 22 €' },
      { foto: 'recogido-novia', nombre: 'Recogido', precio: 'desde 45 €' },
      { foto: 'bob-degradado', nombre: 'Corte y color', precio: 'corte desde 15 €' }
    ]
  },
  equipo: [
    { id: 'eli', nombre: 'Eli', que: 'Color, mechas, extensiones y alisados' },
    { id: 'begona', nombre: 'Begoña', que: 'Manicura y pedicura' },
    { id: 'vanesa', nombre: 'Vanesa', que: 'Maderoterapia' }
  ],
  sobre: {
    titulo: 'Eli te escucha antes de tocarte el pelo',
    texto: 'Elisabet Almagro lleva más de veinticinco años con las tijeras y el color. Tuvo dos salones en Madrid antes de abrir Kalma en Elche. Aquí primero se habla de lo que quieres; después, se trabaja.',
    foto: 'eli'
  },
  familias: [
    { id: 'color', nombre: 'Color y mechas', foto: 'balayage-rubio-ondas', con: ['eli'] },
    { id: 'corte', nombre: 'Corte y peinado', foto: 'ondas-cortas', con: ['eli'] },
    { id: 'trat', nombre: 'Alisados y tratamientos', foto: 'liso-largo', con: ['eli'] },
    { id: 'ext', nombre: 'Extensiones', foto: 'fachada-extensiones', con: ['eli'] },
    { id: 'unas', nombre: 'Uñas', foto: 'unas-nude', con: ['begona'] },
    { id: 'mirada', nombre: 'Cejas, pestañas y facial', foto: '', con: [] },
    { id: 'cuerpo', nombre: 'Cuerpo y masajes', foto: '', con: [] }
  ],
  servicios: [
    ['balayage', 'color', 'Mechas balayage', 'desde 65 €', 120, '2 horas', 'balayage-rubio-ondas', 'Luz repartida a mano, como la pondría el sol, con un degradado que crece sin marcar raíz.'],
    ['babylights', 'color', 'Mechas babylights', 'desde 65 €', 90, '1 hora 30 minutos', 'babylights-liso', 'Mechas muy finas para aclarar con naturalidad, de raíz a puntas.'],
    ['contouring', 'color', 'Mechas contouring', 'desde 62 €', 120, '2 horas', 'balayage-miel', 'Luz alrededor de la cara para iluminar sin cambiar todo el color.'],
    ['tinte-raiz', 'color', 'Tinte en raíz y lavado', 'desde 22 €', 60, '1 hora', 'cobrizo-ondas', 'Cubre la raíz y las canas con el tono que ya llevas.'],
    ['tinte-ecologico', 'color', 'Tinte ecológico y lavado', 'desde 25 €', 60, '1 hora', 'cobrizo-perfil', 'Color con fórmula ecológica, más suave con el cuero cabelludo.'],
    ['bano-color', 'color', 'Baño de color', 'desde 22 €', 60, '1 hora', 'bob-borgona', 'Refresca el tono y el brillo entre tinte y tinte.'],
    ['decoloracion', 'color', 'Decoloración', 'desde 45 €', 90, '1 hora 30 minutos', 'bob-gris', 'Para aclarar varios tonos o preparar un color de fantasía, cuidando la fibra.'],
    ['corte', 'corte', 'Corte y lavado', 'desde 15 €', 40, 'de 30 a 50 minutos, según el largo', 'bob-degradado', 'Corte a tu medida con lavado. Pelo corto desde 15 €; medio y largo desde 18 €; extralargo desde 20 €.'],
    ['lavado-peinado', 'corte', 'Lavado y peinado', 'desde 12 €', 40, 'de 40 minutos a 1 hora', 'ondas-cortas', 'Desde 12 € con el pelo corto hasta 25 € con el pelo extralargo.'],
    ['ondas', 'corte', 'Ondas glam con plancha', 'desde 25 €', 45, '45 minutos a 1 hora', 'ondas-amarillo', 'Ondas marcadas que aguantan todo el día. Pelo medio desde 25 €, largo desde 30 €.'],
    ['semirecogido', 'corte', 'Semirecogido', 'desde 35 €', 55, '55 minutos', 'coleta-ondas', 'Para una boda, una cena o un evento, con el pelo medio suelto.'],
    ['recogido', 'corte', 'Recogido', 'desde 45 €', 70, '1 hora 10 minutos', 'recogido-novia', 'Recogidos de novia, madrina o invitada.'],
    ['comunion', 'corte', 'Peinado de comunión', '40 €', 60, '1 hora', '', 'Peinado delicado para el día de la comunión. La prueba, 30 €.'],
    ['infantil', 'corte', 'Corte infantil con lavado', 'desde 11 €', 30, '30 minutos', '', 'Con calma y paciencia para los más pequeños. Sin lavar, desde 8 €.'],
    ['caballero', 'corte', 'Corte de caballero con maquinilla', 'desde 8 €', 20, '15 a 20 minutos', '', 'Corte rápido y bien definido. Tinte de caballero, 20 €.'],
    ['keratina', 'trat', 'Alisado con keratina', 'desde 100 €', 150, '2 horas 30 minutos a 4 horas', 'liso-largo', 'Pelo suave, brillante y sin encrespamiento durante meses.'],
    ['vegano', 'trat', 'Alisado vegano con ácido hialurónico', 'desde 120 €', 210, '3 horas 30 minutos a 4 horas', 'babylights-liso', 'Alisado sin ingredientes de origen animal, con ácido hialurónico.'],
    ['botox', 'trat', 'Tratamiento botox capilar', 'desde 35 €', 45, '45 minutos a 1 hora 15 minutos', 'rubio-ondas', 'Rellena y repara la fibra: menos encrespamiento y más brillo.'],
    ['epres', 'trat', 'Reparación y brillo Eprés', 'desde 20 €', 20, '20 a 30 minutos', '', 'Tratamiento de reparación rápida con Eprés.'],
    ['hidratante', 'trat', 'Tratamiento exprés hidratante', 'desde 12 €', 30, '30 minutos', '', 'Hidratación rápida para el pelo seco.'],
    ['extensiones', 'ext', 'Extensiones adhesivas de pelo natural', 'Valoración gratis', 60, 'desde 1 hora; completas, de 2 h 30 min a 3 h', 'fachada-extensiones', 'De 30 a 60 cm, adhesivas y de pelo natural. Primero una valoración gratis en el salón y presupuesto a tu medida.'],
    ['manicura-semi', 'unas', 'Manicura semipermanente', 'desde 18 €', 45, '45 minutos', 'unas-nude', 'Cutículas y esmaltado semipermanente que dura semanas.'],
    ['manicura-expres', 'unas', 'Manicura exprés', 'desde 9 €', 20, '20 minutos', 'unas-coral', 'Uñas limpias, limadas y arregladas en poco tiempo.'],
    ['gel', 'unas', 'Uñas de gel', 'desde 35 €', 60, 'Te la confirmamos al reservar', '', 'Una opción menos dañina que los acrílicos o los geles duros.'],
    ['pedicura', 'unas', 'Pedicura completa', 'desde 21 €', 45, '45 minutos', '', 'Pies cuidados de verdad: durezas, uñas y esmalte.'],
    ['semi-pies', 'unas', 'Esmalte semipermanente en pies', 'desde 19 €', 60, '1 hora', '', 'Color que aguanta semanas en los pies.'],
    ['cejas', 'mirada', 'Diseño de cejas con cera', '6 €', 15, '15 minutos', '', 'Forma pensada para tu cara, con cera tibia.'],
    ['laminacion', 'mirada', 'Laminación de cejas', '25 €', 25, '25 minutos', '', 'Cejas peinadas, con más volumen y definición durante semanas.'],
    ['lifting', 'mirada', 'Lifting de pestañas', '30 €', 30, '30 minutos', '', 'Curva tus pestañas naturales, sin extensiones.'],
    ['pestanas', 'mirada', 'Extensiones de pestañas', 'de 35 a 50 €', 45, 'de 45 a 60 minutos, según el estilo', '', 'Whispi, mink o gradient volumen: te ayudamos a elegir.'],
    ['facial', 'mirada', 'Limpieza facial profunda', '60 €', 75, '1 hora 15 minutos', '', 'Exfoliación, extracción, mascarilla y masaje facial.'],
    ['maderoterapia', 'cuerpo', 'Maderoterapia', 'desde 35 €', 50, '50 minutos', '', 'Masaje con utensilios de madera que moldea y activa la circulación. Bono de 8 sesiones, 280 €; de 12 sesiones, 360 €.', ['vanesa']],
    ['presoterapia', 'cuerpo', 'Presoterapia', 'desde 9 €', 20, '20 minutos a 1 hora', '', 'Piernas más ligeras. Bono de 5 sesiones, 50 €; de 10 sesiones, 95 €.'],
    ['quiromasaje', 'cuerpo', 'Quiromasaje de 1 hora', '45 €', 60, '1 hora', '', 'Masaje completo para soltar tensiones y contracturas. De 30 minutos, 25 €; de 1 hora y media, 60 €.'],
    ['reflexologia', 'cuerpo', 'Reflexología podal de 1 hora', '45 €', 60, '1 hora', '', 'Presión en puntos reflejos de los pies para relajar a fondo. De 30 minutos, 25 €.']
  ].map(([id, fam, nombre, precio, min, dur, foto, texto, con]) => ({ id, fam, nombre, precio, min, dur, foto, texto, con: con || null, visible: true })),
  trabajos: [
    ['balayage-castano', 'Balayage sobre castaño', 'balayage'], ['bob-borgona', 'Media melena borgoña', 'bano-color'], ['coleta-burbujas', 'Coleta de burbujas', 'semirecogido'],
    ['ondas-cortas', 'Ondas en melena corta', 'ondas'], ['balayage-largo', 'Balayage en pelo largo', 'balayage'], ['bob-gris', 'Melena gris matizada', 'decoloracion'],
    ['cobrizo-perfil', 'Cobrizo con ondas', 'tinte-raiz'], ['unas-coral', 'Manicura en coral', 'manicura-expres'], ['balayage-ondas-2', 'Rubio con ondas', 'balayage'],
    ['liso-largo', 'Alisado', 'keratina'], ['coleta-ondas', 'Coleta con ondas', 'semirecogido'], ['babylights-liso', 'Babylights en liso', 'babylights']
  ].map(([foto, nombre, servicio]) => ({ foto, nombre, servicio })),
  productos: [
    { foto: 'productos/colour-protect-shampoo', nombre: 'Colour Protect Shampoo', marca: 'NVNT', precio: '26,30 €', para: 'Cuida el color recién hecho y le da brillo.' },
    { foto: 'productos/colour-protect-acondicionador', nombre: 'Colour Protect Conditioner', marca: 'NVNT', precio: '27,15 €', para: 'El acondicionador que acompaña al champú de color.' },
    { foto: 'productos/no-yellow-shampoo', nombre: 'No Yellow Toning Shampoo', marca: 'NVNT', precio: '26,30 €', para: 'Quita el tono amarillo de rubios y canas.' },
    { foto: 'productos/sos-hair', nombre: 'SOS Hair Saver Mask', marca: 'NVNT', precio: '31 €', para: 'Mascarilla para el pelo castigado.' },
    { foto: 'productos/heat-shield', nombre: 'Heat Shield Thermoprotector', marca: 'NVNT', precio: '25,95 €', para: 'Protege del calor de plancha y secador.' }
  ],
  marcas: 'También trabajamos con K18, Eprés y Casmara.',
  opiniones: [
    { texto: 'Cercanía y profesionalidad a partes iguales.' },
    { texto: 'Eli supo crear un ambiente realmente de calma.' },
    { texto: 'Mi peluquería de confianza… Eli da justo en el clavo.' }
  ],
  vales: {
    titulo: 'Regala una cita',
    texto: 'Se canjea en cualquier servicio del salón, con cita. Lo pides por WhatsApp y te lo preparamos para regalar.',
    promo: { activa: true, paga: 100, recibe: 115, texto: 'Esta Navidad, la tarjeta regalo de 100 € lleva 15 € más de regalo.' }
  },
  // horario por día de la semana (0 domingo … 6 sábado); vacío = cerrado
  horario: { 0: [], 1: [], 2: ['09:30', '20:00'], 3: ['09:30', '20:00'], 4: ['09:30', '20:00'], 5: ['09:30', '20:00'], 6: ['09:30', '14:00'] },
  cerrados: [] // días sueltos sin citas, 'AAAA-MM-DD'
};

/* Mezcla lo guardado desde el panel encima de lo de arriba */
window.KALMA = (function () {
  var base = JSON.parse(JSON.stringify(window.KALMA_BASE)), guardado = null;
  try { guardado = JSON.parse(localStorage.getItem('kalma-datos') || 'null'); } catch (e) { }
  if (guardado) for (var k in guardado) base[k] = guardado[k];
  return base;
})();
window.kalmaFoto = function (f) { return !f ? '' : /^(data:|https?:|\/)/.test(f) ? f : (window.KALMA_RAIZ || '') + 'web/' + (f.indexOf('/') > -1 ? f : 'fotos/' + f) + '.webp'; };
