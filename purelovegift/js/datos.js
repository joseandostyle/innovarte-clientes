/* TODO lo que se vende y se dice de los productos está en este archivo.
   Para cambiar el catálogo solo se toca aquí. Reglas:
   - destacado: el id del producto protagonista (portada, bloque grande y primero del catálogo).
   - provisional: true -> precio y fotos de muestra.   - ref: código del proveedor (no sale en la web).
   - '[POR CONFIRMAR]' -> no se sabe. En la web sale marcado en amarillo para que no se escape.
   - img vacía ('') -> la web pone un hueco neutro con «Foto pendiente».
   - variantes: cada una con su nombre y su foto.   - elegir: una lista (p. ej. el signo).
   - piezas: es un pack; la foto se monta sola con la de esos productos. */
const PC = '[POR CONFIRMAR]';
const ENTREGA = '2 a 5 días laborables en península';
const SIGNOS = ['Aries', 'Tauro', 'Géminis', 'Cáncer', 'Leo', 'Virgo', 'Libra', 'Escorpio', 'Sagitario', 'Capricornio', 'Acuario', 'Piscis'];
window.PLG = {
  tienda: { nombre: 'Pure Love Gift', instagram: 'https://www.instagram.com/purelovegift/', correo: PC, titular: PC, nif: PC, domicilio: PC, whatsapp: PC, moneda: 'EUR' },

  destacado: 'ramo', destacadoBoton: 'Ver el ramo',

  productos: [
    { id: 'ramo', ref: '', provisional: true, nombre: 'Ramo grande de flores de jabón', precio: 29.95, img: 'img/ramo-rojo.webp', color: '#F3B6C5',
      alt: 'Ramo de rosas rojas de jabón envuelto en papel granate con lazo de raso y una tarjeta en blanco',
      frase: 'Parecen rosas y son jabón. No hay que buscar jarrón ni acordarse de cambiarles el agua.',
      nombreVariante: 'Las flores',
      variantes: [
        { nombre: 'Rosas rojas', img: 'img/ramo-rojo.webp', color: '#F3B6C5' },
        { nombre: 'Rosas rosas', img: 'img/ramo-rosa.webp', color: '#AFD0E4', alt: 'Ramo de rosas de jabón de color rosa pálido con lazo de raso' },
        { nombre: 'Girasoles', img: 'img/ramo-girasoles.webp', color: '#AFD0E4', alt: 'Ramo de girasoles de jabón envuelto en papel dorado' }],
      lleva: ['Ramo de flores de jabón envuelto en papel', 'Cinta de raso con frase', 'Tarjeta de regalo'],
      detalles: { 'De qué son': 'Jabón. No son flores naturales', 'Frase de la cinta': PC, 'Número de flores': PC, 'Medidas': PC, 'Ingredientes': PC, 'Entrega': ENTREGA } },

    { id: 'ramo-en-caja', ref: '', provisional: true, nombre: 'Ramo de flores de jabón en caja', precio: 34.95, img: 'img/caja-roja.webp', color: '#ECC74F',
      alt: 'Ramo de flores rojas de jabón dentro de una caja alta de cartón',
      frase: 'Flores rojas de jabón, tumbadas en su caja. Se abre, se le hace la foto y, si se atreve, se baña con ellas.',
      lleva: ['Ramo de flores de jabón en tonos rojos', 'Su caja de cartón'],
      detalles: { 'De qué son': 'Jabón. No son flores naturales', 'Cómo se usan': 'Una o dos flores en el agua caliente de la bañera', 'Medidas': PC, 'Ingredientes': PC, 'Entrega': ENTREGA } },

    { id: 'tres-rosas', ref: '', provisional: true, nombre: 'Tres rosas de jabón en caja corazón', precio: 12.95, img: 'img/set3.webp', color: '#C3DAAF',
      alt: 'Tres rosas de jabón rojas y rosas en una caja transparente con forma de corazón y lazo rojo',
      frase: 'Un detalle pequeño que no parece comprado a las nueve menos cinco. Aunque lo sea.',
      lleva: ['Tres rosas de jabón', 'Caja con forma de corazón y lazo'],
      detalles: { 'De qué son': 'Jabón. No son flores naturales', 'Cómo se usan': 'Una o dos rosas en el agua caliente de la bañera', 'Medidas': PC, 'Ingredientes': PC, 'Entrega': ENTREGA } },

    { id: 'bombas', ref: '', provisional: true, nombre: 'Cinco bombas de baño de corazón', precio: 19.95, img: 'img/bombas.webp', color: '#A02236',
      alt: 'Cinco bombas de baño lilas con forma de corazón delante de una caja negra',
      frase: 'Cinco corazones para cinco baños. O para uno muy largo, con la puerta cerrada y sin preguntar qué hay de cenar.',
      lleva: ['Cinco bombas de baño con forma de corazón', 'Su caja'],
      detalles: { 'Peso': 'Unos 350 g en total', 'Vegano': 'Sí, según el fabricante', 'Aroma': PC, 'Ingredientes': PC, 'Entrega': ENTREGA } },

    { id: 'bomba-pulsera', ref: '', provisional: true, nombre: 'Bomba de baño con pulsera de cuarzo rosa', precio: 14.95, img: 'img/bomba-pulsera.webp', color: '#FBB394',
      alt: 'Bomba de baño rosa junto a su caja redonda de cartón y una pulsera de cuarzo rosa',
      frase: 'Primero el baño, luego la pulsera. Son dos regalos y solo has tenido que pensar uno.',
      lleva: ['Una bomba de baño', 'Una pulsera de cuarzo rosa', 'Su caja redonda'],
      detalles: { 'Peso de la bomba': '140 g', 'Talla de la pulsera': PC, 'Ingredientes': PC, 'Entrega': ENTREGA } },

    { id: 'vela-signo', ref: '', provisional: true, nombre: 'Vela de su signo con pulsera', precio: 24.95, img: 'img/vela.webp', color: '#1B2650',
      alt: 'Vela en vaso de cristal azul noche con una pulsera trenzada lila',
      frase: 'Para quien mira el horóscopo antes que tus mensajes. Una vela con su signo y una pulsera de piedras.',
      elegir: { nombre: 'Su signo', lista: SIGNOS },
      lleva: ['Vela en vaso de cristal, la de su signo', 'Pulsera de piedras'],
      detalles: { 'Duración': 'Unas 22 horas encendida', 'Piedras de cada signo': PC, 'Aroma': PC, 'Entrega': ENTREGA } },

    { id: 'pack-perdoname', ref: '', provisional: true, nombre: 'Pack «Perdóname»', precio: 39.95, piezas: ['ramo', 'tres-rosas'], color: '#F3B6C5',
      frase: 'El ramo grande de rosas rojas para abrir la conversación. Y tres rosas más, por si con el ramo no basta.',
      lleva: ['Ramo grande de rosas rojas de jabón', 'Tres rosas de jabón en caja corazón'],
      detalles: { 'De qué son': 'Jabón. No son flores naturales', '¿Llega todo junto?': PC, 'Medidas': PC, 'Entrega': ENTREGA } },

    { id: 'pack-sofa-banera', ref: '', provisional: true, nombre: 'Pack «Plan de sofá y bañera»', precio: 39.95, piezas: ['bombas', 'vela-signo'], color: '#A02236',
      frase: 'Bombas de baño, una vela encendida y el móvil en otra habitación. Lo del móvil corre de vuestra cuenta.',
      elegir: { nombre: 'El signo de la vela', lista: SIGNOS },
      lleva: ['Cinco bombas de baño de corazón', 'Vela de su signo con pulsera'],
      detalles: { 'Duración de la vela': 'Unas 22 horas encendida', '¿Llega todo junto?': PC, 'Ingredientes': PC, 'Entrega': ENTREGA } }

    /* Modelo para añadir uno nuevo (copiar fuera de estas barras y rellenar):
    ,{ id: 'mi-producto', ref: '', provisional: true, nombre: 'Nombre', precio: 19.95, img: '', color: '#BFD8EF', alt: 'Qué se ve en la foto',
      frase: 'Una o dos frases.', lleva: ['Lo que llega'], detalles: { 'Medidas': PC, 'Entrega': ENTREGA } } */
  ],

  /* Dedicatorias: son DIGITALES. No van dentro del paquete. */
  dedicatoria: { activa: true, comoLlega: 'Es digital y va incluida: al terminar la compra la guardas como imagen, para enviarla por WhatsApp o imprimirla. No viaja en el paquete.' },
  cartas: [
    { id: 'ti', para: 'Para ti', texto: 'Las rosas son de jabón. Lo que te quiero, no.', fondo: '#FFC4D3', tinta: '#7E0A1C' },
    { id: 'novia', para: 'Para mi novia', texto: 'Te quiero más que a la siesta. Y sabes perfectamente lo que significa la siesta para mí.', fondo: '#E3CDEB', tinta: '#4A1D5C' },
    { id: 'novio', para: 'Para mi novio', texto: 'Eres mi persona favorita. Incluso cuando me preguntas qué me pasa y te digo que nada.', fondo: '#BFD8EF', tinta: '#1C2E5A' },
    { id: 'mujer', para: 'Para mi mujer', texto: 'Te elegí un día. Y te sigo eligiendo todos, también los lunes.', fondo: '#FFB79C', tinta: '#6B1709' },
    { id: 'marido', para: 'Para mi marido', texto: 'Gracias por ser mi casa. Y por bajar la basura cuando te lo pido solo tres veces.', fondo: '#C5DBB2', tinta: '#1D402E' },
    { id: 'distancia', para: 'A distancia', texto: 'Nos separan los kilómetros. Los he contado y sobran todos.', fondo: '#3A0F1E', tinta: '#FFC4D3' },
    { id: 'perdon', para: 'Para pedir perdón', texto: 'Tenías razón. Guarda este mensaje: no sé cuándo volveré a escribirlo.', fondo: '#F6D25A', tinta: '#4A2805' }
  ],
  cartaPropia: { activa: true, id: 'propia', para: 'Solo para ti', maximo: 130, fondo: '#D3E5E1', tinta: '#173E3A', ejemplo: 'Escribe aquí lo que nunca le dices.' },

  /* «¿Qué ha pasado esta vez?». Si un producto se quita del catálogo, su situación desaparece sola. */
  situaciones: [
    { titulo: 'Se me ha olvidado el aniversario', consejo: 'Ramo grande para la puerta y tres rosas de refuerzo. La dedicatoria ya empieza por «Tenías razón».', producto: 'pack-perdoname', carta: 'perdon' },
    { titulo: 'Me ha dicho que no quiere nada', consejo: 'Es una trampa. Ramo grande, y que conste que lo dijo.', producto: 'ramo', carta: 'novia' },
    { titulo: 'Se fía más del horóscopo que de mí', consejo: 'La vela de su signo. Por una vez, los astros y tú de acuerdo.', producto: 'vela-signo', carta: 'novio' },
    { titulo: 'Solo coincidimos para dormir', consejo: 'Bañera, vela y una noche sin capítulos pendientes. El plan está hecho, faltáis vosotros.', producto: 'pack-sofa-banera', carta: 'marido' },
    { titulo: 'Estoy a final de mes', consejo: 'Tres rosas en una caja con forma de corazón. Nadie tiene por qué saber el precio.', producto: 'tres-rosas', carta: 'ti' }
  ],

  /* Respuestas del botón de ayuda. Solo cosas ciertas; los precios salen solos del catálogo. */
  ayuda: [
    { p: '¿Qué le regalo?', r: d => `Si dudas, el ${d.nombre(d.destacado)}: ${d.precio(d.destacado)}. Y en la portada tienes «¿Qué ha pasado esta vez?», que va al grano.`, enlace: ['Ver el destacado', '#/regalo/{destacado}'] },
    { p: '¿Son rosas de verdad?', r: () => 'No, son de jabón. No hay que regarlas.', enlace: ['Ver los regalos', '#/regalos'] },
    { p: '¿Cuánto tarda en llegar?', r: () => 'De 2 a 5 días laborables en península: 1 o 2 para prepararlo y de 1 a 3 de transporte. A Canarias, Ceuta y Melilla no enviamos por ahora.', enlace: ['Ver envíos', '#/envios'] },
    { p: '¿Qué es la dedicatoria?', r: () => 'Un texto que eliges o escribes tú. Es digital: al comprar la guardas como imagen para enviarla o imprimirla. No va dentro del paquete.', enlace: ['Ver las dedicatorias', '#/cartas'] },
    { p: '¿Y si no le gusta?', r: () => 'Tienes 14 días desde que lo recibes para devolverlo, con las excepciones que marca la ley.', enlace: ['Ver devoluciones', '#/devoluciones'] },
    { p: '¿Qué es lo más barato?', r: d => `${d.mayus(d.nombre(d.barato))}, ${d.precio(d.barato)}.`, enlace: ['Verlo', '#/regalo/{barato}'] }
  ]
};
