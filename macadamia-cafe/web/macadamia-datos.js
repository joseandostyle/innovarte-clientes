/* Todo lo que se ve en la web de Macadamia Café (Elche).
   El panel guarda los cambios encima (en la demostración, en este navegador).
   Comprobado el 14/12/2026: su carta (imágenes de macadamiacafeelche.es, mayo-junio 2025),
   sus fichas de Google (cafetería y Macadamia&Go), su Instagram @macadamiacafelche y Glovo.
   Alérgenos (letras; null = no salen en su carta, se pregunta en tienda): h huevo · p pescado · g gluten · f frutos secos · l lácteos · s sulfitos · j soja
   Precios de «Para llevar»: los de su carta cuando el producto está en ella; si no, ver
   producto/fuentes/origen-fotos.md (algunos salen de Glovo y hay que confirmarlos). */
window.MACA_BASE = {
  empresa: {
    nombre: 'Macadamia Café',
    desde: 2021,
    instagram: 'https://www.instagram.com/macadamiacafelche/',
    glovo: 'https://glovoapp.com/es/es/elche/stores/macadamia-and-go-elche',
    whatsapp: '', // no tienen un móvil publicado: cuando lo den, el botón aparece solo
    cafe: {
      nombre: 'Macadamia Café',
      que: 'Cafetería: desayunos, almuerzos y meriendas, en sala o en la terraza',
      direccion: 'Plaça del Pont, 1',
      cp: '03204 Elche',
      telefono: '865 55 07 76',
      mapa: 'Plaça+del+Pont+1,+03204+Elche',
      nota: '4,7', resenas: '1.104',
      horario: [{ dias: 'Lunes a sábado', horas: '7:30 a 21:00' }, { dias: 'Domingo', horas: '8:00 a 21:00' }],
      tramos: { 0: [[480, 1260]], 1: [[450, 1260]], 2: [[450, 1260]], 3: [[450, 1260]], 4: [[450, 1260]], 5: [[450, 1260]], 6: [[450, 1260]] }
    },
    go: {
      nombre: 'Macadamia & Go',
      que: 'Tienda y obrador para llevar: aquí recoges tu pedido',
      direccion: 'Carrer Santa Anna, 5',
      cp: '03204 Elche',
      telefono: '966 09 25 16',
      mapa: 'Carrer+Santa+Anna+5,+03204+Elche',
      nota: '4,9', resenas: '18',
      horario: [{ dias: 'Lunes a viernes', horas: '9:00 a 17:00' }, { dias: 'Sábado y domingo', horas: '9:00 a 14:00' }],
      tramos: { 0: [[540, 840]], 1: [[540, 1020]], 2: [[540, 1020]], 3: [[540, 1020]], 4: [[540, 1020]], 5: [[540, 1020]], 6: [[540, 840]] }
    }
  },
  aviso: { activo: false, texto: '' },
  pedidos: {
    abiertos: true,
    minutosPreparacion: 30,     // para hoy, la primera hora libre es dentro de 30 minutos
    diasVista: 13,              // cuántos días se pueden elegir en el calendario
    cerrados: ['2026-12-25', '2027-01-01'], // los marca el panel (la cafetería cierra esos días)
    pago: 'Pagas al recogerlo, en la tienda (efectivo o tarjeta).'
  },
  // tarjeta de fidelización (la de la tarjeta de papel de Rubén). Reglas POR CONFIRMAR con Macadamia
  tarjeta: {
    nombre: 'Cliente Cremoso',
    sellos: 10,
    premio: 'un café o un producto artesanal, a elegir'
  },
  opiniones: [
    { texto: 'Un buen lugar para desayunar a pocos pasos del centro de Elche. Personal muy atento y rápido.', quien: 'Laura L.', donde: 'cafe' },
    { texto: 'Pedimos tostada de atún, tomate y aguacate, con un pan crujiente, y un cruasán relleno de crema de pistacho espectacular.', quien: 'Yasmina M.', donde: 'cafe' },
    { texto: 'Productos de excelente calidad y sabor inigualable.', quien: 'Reseña en Google', donde: 'go' }
  ],
  // ---------- lo que se pide para llevar (Macadamia & Go) ----------
  // caja: puede ir en «Crea tu caja»; color: el fondo de su ficha y de su casilla
  productos: [
    { id: 'croissant-pistacho', nombre: 'Croissant pistacho', grupo: 'Croissants rellenos', precio: 3.00, al: 'hgfl', foto: 'fotos/v2/croissant-pistacho.webp', recorte: 'recortes/croissant-pistacho.webp', color: '#DDE5C2', tinta: '#4C5A22', caja: true, desc: 'Relleno de crema de pistacho y con pistacho por encima.', etiquetas: ['Crema de pistacho', 'Pistacho troceado'] },
    { id: 'croissant-kinder', nombre: 'Croissant Kinder', grupo: 'Croissants rellenos', precio: 3.00, al: 'hgflj', foto: 'fotos/v2/croissant-kinder.webp', recorte: 'recortes/croissant-kinder.webp', color: '#F4DFC6', tinta: '#7A4313', caja: true, desc: 'Kinder por dentro y crema Kinder por fuera.', etiquetas: ['Crema Kinder', 'Kinder Bueno'] },
    { id: 'croissant-chocolate', nombre: 'Croissant de chocolate', grupo: 'Croissants rellenos', precio: 2.80, al: 'hgflj', foto: 'fotos/v2/croissant-choco.webp', recorte: 'recortes/croissant-choco.webp', color: '#E6D0C2', tinta: '#4A2614', caja: true, desc: 'Relleno de chocolate, con hilos de chocolate y trozos por encima.', etiquetas: ['Chocolate', 'Masa de mantequilla'] },
    { id: 'croissant-choco-blanco', nombre: 'Croissant de chocolate blanco', grupo: 'Croissants rellenos', precio: 3.00, al: null, foto: 'fotos/v2/croissant-choco-blanco.webp', recorte: 'recortes/croissant-choco-blanco.webp', color: '#F3ECE1', tinta: '#6B4B2A', caja: true, desc: 'Chocolate blanco por dentro y por fuera.', etiquetas: ['Chocolate blanco'] },
    { id: 'croissant-lotus', nombre: 'Croissant Lotus', grupo: 'Croissants rellenos', precio: 3.00, al: 'hglj', desc: 'Con crema de galleta Lotus.' },
    { id: 'croissant-kitkat', nombre: 'Croissant Kitkat y Nutella', grupo: 'Croissants rellenos', precio: 3.00, al: 'hgfl', desc: 'Nutella y Kitkat.' },
    { id: 'croissant-oreo', nombre: 'Croissant Oreo y choco blanco', grupo: 'Croissants rellenos', precio: 3.00, al: 'hgflj', desc: 'Oreo y chocolate blanco.' },
    { id: 'cookie-tres-chocolates', nombre: 'Cookie tres chocolates', grupo: 'Cookies rellenas', precio: 3.00, al: null, foto: 'fotos/v2/cookie-tres-chocolates.webp', recorte: 'recortes/cookie-tres-chocolates.webp', color: '#E3CFC5', tinta: '#3F2216', caja: true, desc: 'Masa de cacao, trozos de chocolate con leche e hilos de chocolate blanco.', etiquetas: ['Rellena', 'Tres chocolates'] },
    { id: 'cookie-kinder', nombre: 'Cookie Kinder', grupo: 'Cookies rellenas', precio: 3.00, al: null, foto: 'fotos/v2/cookie-kinder.webp', recorte: 'recortes/cookie-kinder.webp', color: '#F2E3CB', tinta: '#7A4313', caja: true, desc: 'Rellena y cubierta de crema Kinder, con Kinder Bueno.', etiquetas: ['Rellena', 'Kinder Bueno'] },
    { id: 'cookie-pistacho', nombre: 'Cookie pistacho', grupo: 'Cookies rellenas', precio: 3.00, al: null, foto: 'fotos/v2/cookie-pistacho.webp', recorte: 'recortes/cookie-pistacho.webp', color: '#E1E9C9', tinta: '#4C5A22', caja: true, desc: 'Rellena de crema de pistacho y con pistacho troceado por encima.', etiquetas: ['Rellena', 'Pistacho'] },
    { id: 'cookies-and-cream', nombre: 'Cookies and cream', grupo: 'Cookies rellenas', precio: 3.00, al: null, foto: 'fotos/v2/cookies-and-cream.webp', recorte: 'recortes/cookies-and-cream.webp', color: '#E5E2DE', tinta: '#2E2A27', caja: true, desc: 'Con galleta Oreo por dentro y por encima.', etiquetas: ['Rellena', 'Oreo'] },
    { id: 'cookie-sin-gluten', nombre: 'Cookie original sin gluten', grupo: 'Sin gluten', precio: 4.00, al: null, foto: 'fotos/v2/cookie-original-sg.webp', desc: 'La cookie de siempre, sin gluten.', sinGluten: true },
    { id: 'cookie-frutos-rojos', nombre: 'Cookie de frutos rojos sin gluten', grupo: 'Sin gluten', precio: 4.00, al: null, foto: 'fotos/v2/cookie-frutos-rojos-sg.webp', desc: 'Roja, con hilos de chocolate blanco. Sin gluten.', sinGluten: true },
    { id: 'brownie-sin-gluten', nombre: 'Brownie de chocolate sin gluten', grupo: 'Sin gluten', precio: 4.00, al: null, foto: 'fotos/v2/brownie-sg.webp', desc: 'Brownie de chocolate con nueces, sin gluten.', sinGluten: true },
    { id: 'tarta-queso', nombre: 'Mini tarta de queso', grupo: 'Tartas de queso', precio: 7.00, al: null, foto: 'fotos/v2/cheesecake-original.webp', recorte: 'recortes/cheesecake-original.webp', desc: 'La tarta de queso de la casa, en tamaño individual.' },
    { id: 'tarta-queso-kinder', nombre: 'Mini tarta de queso Kinder', grupo: 'Tartas de queso', precio: 7.50, al: null, foto: 'fotos/v2/cheesecake-kinder.webp', desc: 'Tarta de queso con crema Kinder.' },
    { id: 'croissant-mantequilla', nombre: 'Croissant de mantequilla', grupo: 'Bollería', precio: 1.50, al: 'hglj', foto: 'fotos/v2/croissant-mantequilla.webp', desc: 'El croissant sin relleno.' },
    { id: 'napolitana', nombre: 'Napolitana de chocolate', grupo: 'Bollería', precio: 1.70, al: 'hgflj' },
    { id: 'cinnamon-roll', nombre: 'Cinnamon roll', grupo: 'Bollería', precio: 2.50, al: 'glj' },
    { id: 'berlina', nombre: 'Berlina rellena', grupo: 'Bollería', precio: 2.80, al: 'glfh' },
    { id: 'coca-pizza', nombre: 'Coca pizza de york y queso', grupo: 'Salado', precio: 3.00, al: null, foto: 'fotos/v2/coca-pizza.webp', desc: 'Coca de masa fina con tomate, york y queso.' },
    { id: 'flauta-barbacoa', nombre: 'Flauta de pulled pork barbacoa', grupo: 'Salado', precio: 3.00, al: null, foto: 'fotos/v2/taco-pulled-pork.webp', desc: 'Hojaldre relleno de cerdo desmigado con salsa barbacoa.' },
    { id: 'empanadilla-cabra', nombre: 'Empanadilla de york y queso de cabra', grupo: 'Salado', precio: 2.00, al: null, foto: 'fotos/v2/empanadilla-york-cabra.webp', desc: 'Con semillas por encima.' },
    { id: 'aguja-atun', nombre: 'Aguja de atún y tomate', grupo: 'Salado', precio: 2.50, al: null, foto: 'fotos/v2/aguja-atun.webp', desc: 'Hojaldre relleno de atún y tomate, con sésamo.' },
    { id: 'cafe-con-leche', nombre: 'Café con leche', grupo: 'Café para llevar', precio: 1.60, al: 'l', foto: 'fotos/v2/cafe-con-leche.webp' },
    { id: 'cortado', nombre: 'Cortado', grupo: 'Café para llevar', precio: 1.40, al: 'l', foto: 'fotos/v2/cortado.webp' },
    { id: 'bombon', nombre: 'Café bombón', grupo: 'Café para llevar', precio: 1.60, al: 'l', foto: 'fotos/v2/bombon.webp' },
    { id: 'americano', nombre: 'Americano', grupo: 'Café para llevar', precio: 1.40, al: '' }
  ],
  // ---------- la carta de la cafetería (tal cual su carta) ----------
  carta: [
    { id: 'cafes', nombre: 'Cafés', items: [
      ['Solo', 1.30], ['Americano', 1.40], ['Cortado', 1.40, 'l'], ['Café con leche', 1.60, 'l'], ['Café con leche doble carga', 2.20, 'l'],
      ['ColaCao o Nesquik', 1.90, 'l'], ['Bombón', 1.60, 'l'], ['Espresso doble', 1.80], ['Carajillo quemado', 1.60], ['Vaso de leche', 1.50, 'l']] },
    { id: 'especiales', nombre: 'Cafés especiales', nota: '+0,10 € con leche vegetal', items: [
      ['Capuchino', 1.90, 'l', 'Espresso, crema de leche, cacao o canela'],
      ['Mocaccino', 4.00, 'fl', 'Sirope de chocolate, espresso, crema de leche y nata montada'],
      ['Especial Macadamia', 3.00, 'fl', 'Leche condensada, licor de macadamia, espresso y leche espumada'],
      ['Café Baileys', 3.50, 'l', 'Licor Baileys, café y crema de leche'],
      ['Irlandés', 4.50, 'l', 'Café, whisky y nata']] },
    { id: 'matchas', nombre: 'Matchas', nota: 'Todos los matchas son sin azúcar. Leche +0,50 €; avena o soja +0,60 €; almendra +0,70 €', items: [
      ['Matcha original premium', 3.50, '', '100 % natural'], ['Matcha de piña', 3.50], ['Matcha de vainilla', 3.50], ['Matcha de coco', 3.50], ['Matcha de cacao', 3.50],
      ['Matcha de canela', 3.50], ['Matcha de fresa', 3.50], ['Matcha de arándanos', 3.50], ['Matcha de granada', 3.50], ['Matcha de mango', 3.50]] },
    { id: 'tes', nombre: 'Tés e infusiones', nota: 'Infusiones: +0,60 € leche vegetal, +0,50 € infusión extra', items: [
      ['Verde Sencha Uji', 2.00, '', 'Té verde sencha de cultivo ecológico'],
      ['Rojo de frutas del bosque', 2.00, '', 'Té rojo con arándanos, cerezas y aroma natural de frutas del bosque'],
      ['Rojo canela y limón', 2.00, '', 'Té rojo con trozos de canela, jengibre y un toque de chile'],
      ['Blanco mandarina y canela', 2.00, 'f', 'Pai Mu Tan, té verde, almendra, canela, lemongrass, pétalos de rosa y gajos de naranja'],
      ['Negro pakistaní', 2.00, '', 'Tés negros con canela, cardamomo, clavo, jengibre y cilantro'],
      ['Negro toffe', 2.00, 'f', 'Té negro con trocitos de toffe y aroma de caramelo y pralinés'],
      ['Verde kukicha chai', 2.00, 'f', 'Sin cafeína. Té verde, cardamomo, canela, jengibre y un toque de chile'],
      ['Rooibos cardamomo naranja', 2.00, '', 'Sin cafeína. Cardamomo, canela, corteza de naranja y trocitos de chocolate blanco'],
      ['Rooibos Nutella', 2.00, 'f', 'Sin cafeína. Trocitos de Nutella con leche y aroma de avellana'],
      ['Manzanilla', 1.40], ['Poleo', 1.40], ['Tila', 1.40]] },
    { id: 'smoothies', nombre: 'Smoothies naturales', items: [
      ['Caribean Passion', 4.50, '', 'Piña, mango y papaya'], ['Berries Paradise', 4.50, '', 'Fresa, arándanos, cereza y mango'],
      ['Delicia Mix', 4.50, '', 'Mango, plátano, açaí y arándanos'], ['Vitality', 4.50, '', 'Fresa y plátano'],
      ['Tropical', 4.50, '', 'Mango, piña, kiwi y melón'], ['Colada Jungle', 4.50, '', 'Plátano, piña y coco'],
      ['Ginger Boost', 4.50, '', 'Jengibre, zanahoria, pera y manzana'], ['Dragon Mix', 4.50, '', 'Pitaya, fresa y mango']] },
    { id: 'frio', nombre: 'Granizados, batidos y helados', nota: 'Granizados: pequeño 2,50 €, grande 3,00 €', items: [
      ['Granizado de horchata', 2.50, '', 'Grande 3,00 €'], ['Granizado de limón', 2.50, '', 'Grande 3,00 €'], ['Granizado de café', 2.50, '', 'Grande 3,00 €'],
      ['Granizado de café descafeinado', 2.50, '', 'Grande 3,00 €'], ['Granizado de leche preparada', 2.50, 'l', 'Grande 3,00 €'], ['Granizado de cebada', 2.50, 'g', 'Grande 3,00 €'],
      ['Batido de Kinder', 5.00, 'fl'], ['Batido de chocolate', 5.00, 'fl'], ['Batido de Oreo', 5.00, 'gfl'], ['Batido de turrón', 5.00, 'fl'],
      ['Blanco y negro', 3.50, 'l'], ['Batido Pantera Rosa', 5.00, 'gl'],
      ['Tarrina de helado', 3.20, '', 'Mantecado, nata con Oreo, chocolate intenso, Kinder Bueno y turrón supremo. De marzo a octubre']] },
    { id: 'bolleria', nombre: 'Bollería', items: [
      ['Ensaimada', 1.50, 'gj'], ['Croissant', 1.50, 'hglj', '', 'croissant-mantequilla'], ['Napolitana de chocolate', 1.70, 'hgflj'], ['Mini croissant', 0.60, 'hglj'],
      ['Mini croissant de chocolate', 1.00, 'hgflj'], ['Mini napolitana de chocolate', 0.60, 'hglj'], ['Magdalenas', 0.70, 'hgl'], ['Tortell', 1.50, 'hglj'],
      ['Cinnamon roll', 2.50, 'glj'], ['Cookie', 1.80, 'glf'], ['Berlinas rellenas', 2.80, 'glfh']] },
    { id: 'rellenos', nombre: 'Croissants rellenos', items: [
      ['Croissant pistacho', 3.00, 'hgfl', '', 'croissant-pistacho'], ['Croissant Kinder y crema Kinder', 3.00, 'hgflj', '', 'croissant-kinder'],
      ['Croissant de chocolate', 2.80, 'hgflj', '', 'croissant-chocolate'], ['Croissant Kitkat y Nutella', 3.00, 'hgfl'],
      ['Croissant Oreo y choco blanco', 3.00, 'hgflj'], ['Croissant Lotus', 3.00, 'hglj']] },
    { id: 'tostadas', nombre: 'Tostadas', nota: 'Elige el pan y ponle lo que quieras: el precio se suma solo.', montador: 'tostada', items: [
      ['Croissant con mantequilla y mermelada', 2.80, 'hglj']] },
    { id: 'sandwiches', nombre: 'Sándwiches', items: [
      ['Mixto', 4.00, 'gl', 'Jamón york, queso y mantequilla'], ['Atún', 4.50, 'hpgl', 'Atún, pimiento asado y mayonesa'],
      ['Pollo', 4.50, 'hglj', 'Tiras de pollo, queso fundido y salsa césar'], ['Salmón', 5.00, 'pgl', 'Salmón, pimiento a tiras y crema de queso'],
      ['Donwich', 4.00, 'hglj', 'Donut casero relleno de jamón york y queso, terminado en la gofrera']] },
    { id: 'salado', nombre: 'Salado', items: [
      ['Olivas', 1.50], ['Patatas fritas de bolsa', 1.50], ['Empanadilla kebab', 2.30, 'g'], ['Empanadilla de pisto', 1.10, 'g'],
      ['Fajita de bacon y queso Philadelphia', 2.00, 'gl'], ['Pincho de tortilla', 2.50, 'h', 'Solo de jueves a domingo'],
      ['Croissant mixto', 3.00, 'hglj', 'Jamón york o serrano, queso y mantequilla'], ['Croissant de salmón', 3.80, 'hpglj', 'Salmón y crema de queso']] },
    { id: 'dulces', nombre: 'Gofres y tortitas', nota: 'Elige la base, la crema y los toppings: el precio se suma solo.', montador: 'gofre', items: [] },
    { id: 'refrescos', nombre: 'Refrescos', items: [
      ['Coca-Cola 350 ml', 2.30], ['Coca-Cola Zero 350 ml', 2.30], ['Aquarius limón o naranja', 2.30], ['Nestea', 2.30], ['Fanta limón o naranja', 2.30],
      ['Agua 50 cl', 1.50], ['Vichy Catalán', 2.30], ['Tónica', 2.00], ['Bitter Kas', 2.00], ['Tinto de verano', 2.50, 's']] },
    { id: 'cerveza', nombre: 'Cerveza', items: [
      ['Mahou 5 Estrellas 1/3', 2.50, 'g'], ['Mahou 5 Estrellas 1/5', 1.50, 'g'], ['Mahou sin alcohol 0,0', 2.50, 'g'], ['Alhambra Reserva 1925', 3.00, 'g'],
      ['Mahou Radler', 2.50, 'g'], ['Heineken', 2.50, 'g'], ['Radler', 2.50, 'g'], ['Estrella Galicia 1/5', 1.50, 'g']] },
    { id: 'copas', nombre: 'Copas y vino', items: [
      ['Seagram\'s', 7.00], ['Puerto de Indias', 7.00], ['Beefeater', 7.00], ['Ron Brugal', 7.00], ['Whisky (White Label o DYC)', 7.00],
      ['Chupito', 2.00], ['Copa o vaquerito', 4.00], ['Vermut rojo', 4.00, 's'], ['Vino', 3.00, 's']] }
  ],
  montadores: {
    tostada: {
      titulo: 'Monta tu tostada',
      bases: [['Pan blanco', 1.00, 'g'], ['Pan integral', 1.00, 'g'], ['Pan de cereales', 1.20, 'g'], ['Pan de espelta y centeno', 1.20, 'g']],
      grupos: [{ nombre: 'Ingredientes', varios: true, items: [
        ['AOVE', 0.30], ['Tomate', 0.30], ['Mantequilla', 0.20, 'l'], ['Mermelada', 0.30], ['Aguacate', 1.50], ['York', 0.70, 'l'], ['Serrano', 1.00],
        ['Pavo', 0.80, 'gl'], ['Queso en loncha', 0.60, 'l'], ['Queso manchego', 0.90, 'l'], ['Queso fresco', 1.00, 'l'], ['Atún', 1.00, 'p'],
        ['Anchoas', 1.20, 'p'], ['Salmón', 2.00, 'p'], ['Tortilla de patatas', 1.50, 'h']] }]
    },
    gofre: {
      titulo: 'Monta tu gofre o tus tortitas',
      bases: [['Gofre', 3.50, 'hgl'], ['Tortitas', 4.00, 'hgl']],
      grupos: [
        { nombre: 'Crema', varios: true, items: [['Crema Kinder', 0.50, 'fl'], ['Chocolate', 0.50, 'fl'], ['Dulce de leche', 0.50, 'l'], ['Chocolate blanco', 0.50, 'fl'], ['Nata', 1.00, 'l'], ['Crema de Lotus', 1.00, 'gl'], ['Crema de pistacho', 1.00, 'fl']] },
        { nombre: 'Toppings', varios: true, items: [['Oreo', 0.50], ['Cookies', 0.50], ['Filipinos', 0.50], ['Kit Kat', 1.00], ['Kinder Bueno', 1.00]] },
        { nombre: 'Helado', varios: true, items: [['Bola de mantecado', 1.50], ['Bola de nata', 1.50], ['Bola de chocolate', 1.50]] }]
    }
  }
};
