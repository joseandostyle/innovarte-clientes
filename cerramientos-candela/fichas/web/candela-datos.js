/* Todo lo que se ve en la web de Cerramientos Candela.
   El panel guarda los cambios encima (en la demostración, en este navegador).
   Datos comprobados el 08/12/2026: ficha de Google, su web y su Facebook. */
window.CANDELA_BASE = {
  empresa: {
    nombre: 'Cerramientos Candela',
    telefono: '966 61 53 70',
    whatsapp: '34627785970',
    correo: 'candela@cerramientoscandela.com',
    direccion: 'Partida Altabix, 55',
    cp: '03207 Elche (Alicante)',
    mapa: 'Partida+Altabix+55,+03207+Elche',
    instagram: 'https://www.instagram.com/cerramientoscandela/',
    facebook: 'https://www.facebook.com/cerramientoscandela',
    horario: [
      { dias: 'Lunes a jueves', horas: '8:00 a 14:00 y 15:00 a 19:00' },
      { dias: 'Viernes', horas: '8:00 a 14:00' },
      { dias: 'Sábado y domingo', horas: 'Cerrado' }
    ],
    // para «abierto ahora»: 0 domingo … 6 sábado; tramos en minutos
    tramos: { 1: [[480, 840], [900, 1140]], 2: [[480, 840], [900, 1140]], 3: [[480, 840], [900, 1140]], 4: [[480, 840], [900, 1140]], 5: [[480, 840]] }
  },
  aviso: { activo: false, texto: '', enlace: '#presupuesto' },
  portada: {
    titular: 'Exteriores para todo el año',
    frase: 'Cortinas de cristal, pérgolas, techos, ventanas y toldos, en Elche.',
    lamas: 'Así trabaja una bioclimática: giras las lamas y decides cuánta luz y cuánto aire entra.'
  },
  confianza: [
    { cifra: '4,4', texto: 'en Google, con 169 reseñas' },
    { cifra: '+15', texto: 'años montando en Elche y alrededores' },
    { cifra: 'Lumon', texto: 'distribuidores oficiales de sus cortinas de cristal' }
  ],
  productos: [
    {
      id: 'cortinas-de-cristal', nombre: 'Cortinas de cristal', corto: 'Cierras la terraza sin perder la vista.',
      foto: 'p-cortinas', fotos: ['p-cortinas', 'p-cortinas-2', 'obra-cortina-pergola'],
      texto: 'Paneles de cristal sin perfiles verticales que se pliegan o corren hacia un lado. Cerradas, la terraza se usa en invierno; abiertas, casi no se ven. Somos distribuidores oficiales de Lumon.',
      tipos: ['Plegables', 'Correderas', 'Cerramiento de porche'],
      visualizar: 'cortina'
    },
    {
      id: 'pergolas-bioclimaticas', nombre: 'Pérgolas bioclimáticas', corto: 'Lamas que giran: sol, sombra o lluvia.',
      foto: 'p-bioclimatica', fotos: ['p-bioclimatica', 'obra-pergola-terraza', 'obra-bioclimatica', 'obra-pergola-lamas', 'p-pergocan'],
      texto: 'Techo de lamas de aluminio orientables. Las abres para que corra el aire y las cierras para la lluvia. Se pueden cerrar los lados con estores o cortinas de cristal.',
      tipos: ['Bioclimática de lamas', 'Pergocán', 'Panel sándwich'],
      visualizar: 'pergola'
    },
    {
      id: 'techos-fijos-y-retractiles', nombre: 'Techos fijos y retráctiles', corto: 'Techo de cristal o de lona que se recoge.',
      foto: 'p-techos', fotos: ['p-techos', 'obra-techo-cristal', 'p-techo-plano', 'p-techo-inclinado'],
      texto: 'Techos de cristal fijos, techos que se abren y pérgolas de lona de techo plano o inclinado. Para patios, áticos y porches.',
      tipos: ['Techo fijo de cristal', 'Space Lounge', 'Techo plano retráctil', 'Techo inclinado retráctil'],
      visualizar: 'techo'
    },
    {
      id: 'ventanas', nombre: 'Ventanas de aluminio y PVC', corto: 'Que no entre el ruido ni el frío.',
      foto: 'p-ventanas-alu', fotos: ['p-ventanas-alu', 'obra-ventanas', 'p-ventanas-pvc', 'obra-contraventanas'],
      texto: 'Ventanas y puertas de aluminio y de PVC, correderas o abatibles, y contraventanas. Se miden en tu casa.',
      tipos: ['Aluminio', 'PVC', 'Puertas correderas', 'Contraventanas'],
      visualizar: 'ventanas'
    },
    {
      id: 'toldos-y-estores', nombre: 'Toldos y estores', corto: 'Sombra donde la necesitas.',
      foto: 'p-toldos', fotos: ['p-toldos', 'p-toldo-vertical', 'p-toldo-vela', 'p-estores', 'obra-toldo-terraza'],
      texto: 'Toldos de brazo, verticales y vela, y estores para cerrar los lados de una pérgola.',
      tipos: ['Toldos de brazo', 'Toldos verticales', 'Toldos vela', 'Estores'],
      visualizar: 'toldo'
    },
    {
      id: 'barandillas-y-carpinteria', nombre: 'Barandillas y carpintería metálica', corto: 'Cristal, acero e hierro, a medida.',
      foto: 'obra-barandilla-piscina', fotos: ['obra-barandilla-piscina', 'obra-barandilla-fachada', 'p-mamparas'],
      texto: 'Barandillas de cristal (también para piscinas), de acero inoxidable y de hierro; mamparas y suelo técnico para oficinas y pérgolas para parkings.',
      tipos: ['Barandillas de cristal', 'Acero inoxidable', 'Mamparas de oficina', 'Pérgolas de parking'],
      visualizar: 'barandilla'
    }
  ],
  obras: [
    { foto: 'obra-pergola-terraza', titulo: 'Pérgola de lamas en terraza de ático' },
    { foto: 'obra-cortina-pergola', titulo: 'Cortina de cristal bajo pérgola' },
    { foto: 'obra-pergola-lamas', titulo: 'Pérgola de lamas antracita con estores' },
    { foto: 'obra-atico-techo', titulo: 'Techo para un ático' },
    { foto: 'obra-toldo-terraza', titulo: 'Toldo y barandilla de cristal' },
    { foto: 'obra-ventanas', titulo: 'Ventanas y puertas de aluminio' },
    { foto: 'obra-techo-cristal', titulo: 'Techo de cristal' },
    { foto: 'obra-barandilla-fachada', titulo: 'Barandillas de cristal en fachada' }
  ],
  pasos: [
    { titulo: 'Ven a la exposición o llámanos', texto: 'Ves los productos montados y nos cuentas qué quieres hacer.' },
    { titulo: 'Vamos a medir', texto: 'Un técnico va a tu casa, mira el sitio y toma medidas.' },
    { titulo: 'Te mandamos el presupuesto', texto: 'Por escrito, con lo que lleva cada cosa.' },
    { titulo: 'Fabricamos y montamos', texto: 'A tu medida y con nuestro equipo de montaje.' }
  ],
  opiniones: [
    { texto: 'Contratamos a Cerramientos Candela para colocar un techo de paneles en una terraza bastante grande en San Vicente y desde el primer momento sorprende la formalidad y profesionalidad de sus empleados.', quien: 'Reseña de Google', cuando: 'noviembre de 2026' },
    { texto: 'El cerramiento ha quedado absolutamente espectacular, con unos acabados de auténtico 10. Se nota el cuidado por cada detalle.', quien: 'Reseña de Google', cuando: 'agosto de 2026' },
    { texto: 'Cuando fuimos a su exposición y Ernesto nos enseñó y aconsejó, nos fuimos con la sensación de que era el sitio acertado.', quien: 'Miguel, en Google', cuando: '2025' }
  ],
  visualizador: {
    limite: 5,
    productos: [
      { id: 'pergola', nombre: 'Pérgola bioclimática' },
      { id: 'cortina', nombre: 'Cortina de cristal' },
      { id: 'techo', nombre: 'Techo retráctil' },
      { id: 'toldo', nombre: 'Toldo vertical' },
      { id: 'ventanas', nombre: 'Ventanas' },
      { id: 'barandilla', nombre: 'Barandilla de cristal' }
    ],
    colores: [
      { id: 'blanco', nombre: 'Blanco', hex: '#F2F2EF' },
      { id: 'antracita', nombre: 'Antracita', hex: '#383E42' },
      { id: 'gris-plata', nombre: 'Gris plata', hex: '#A5A8A6' },
      { id: 'negro', nombre: 'Negro', hex: '#151515' },
      { id: 'bronce', nombre: 'Bronce', hex: '#6B5A45' },
      { id: 'madera', nombre: 'Imitación madera', hex: '#8A5A36' }
    ]
  }
};
