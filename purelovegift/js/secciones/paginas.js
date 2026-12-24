/* Envíos, devoluciones, contacto y legales. Lo marcado con [POR CONFIRMAR] hay que rellenarlo antes de abrir.
   Son borradores: los textos legales debe revisarlos la gestoría o un abogado. */
(() => { const t = PLG.tienda, X = '[POR CONFIRMAR]';
PLG.paginas = {
  envios: ['Envíos', [
    ['¿A dónde enviáis?', 'A la península. A Canarias, Ceuta y Melilla no enviamos por ahora. Baleares: ' + X + '.'],
    ['¿Cuánto tarda?', 'De 2 a 5 días laborables: 1 o 2 para preparar el pedido y de 1 a 3 de transporte. Los fines de semana y los festivos no cuentan.'],
    ['¿Llega para San Valentín?', 'El 14 de febrero cae en domingo, así que tiene que estar en casa el viernes 12. Último día para pedir: ' + X + '.'],
    ['¿Cuánto cuesta?', 'Coste del envío: ' + X + '. Lo verás siempre antes de pagar.'],
    ['¿Va envuelto para regalo?', 'No. Llega en su caja de envío y sin papel de regalo. Los ramos ya vienen con su papel y su lazo.'],
    ['¿Se puede pagar al recibirlo?', 'No, el pago se hace al comprar.'],
    ['¿Y la dedicatoria?', 'Es digital, no viaja en el paquete. La guardas como imagen al terminar la compra.']]],
  devoluciones: ['Devoluciones', [
    ['Tienes 14 días', 'Desde que recibes el pedido puedes cambiar de idea sin explicar por qué.'],
    ['Cómo se hace', 'Escríbenos a ' + t.correo + ' con tu número de pedido y te decimos a dónde enviarlo. Quién paga el envío de vuelta: ' + X + '.'],
    ['Lo que no se puede devolver', 'La ley deja fuera los productos precintados que, por higiene, no se pueden devolver una vez abiertos. Qué artículos de baño entran aquí: ' + X + '.'],
    ['Si llega roto o no es lo que pediste', 'Mándanos una foto y lo arreglamos. La garantía legal de los productos nuevos es de tres años.']]],
  contacto: ['Contacto', [
    ['Correo', t.correo], ['WhatsApp', t.whatsapp], ['Instagram', '<a href="' + t.instagram + '" target="_blank" rel="noopener">@purelovegift</a>'], ['Horario de respuesta', X]]],
  condiciones: ['Condiciones de compra', [
    ['Quién vende', 'Titular: ' + t.titular + '. NIF: ' + t.nif + '. Domicilio: ' + t.domicilio + '.'],
    ['Precios', 'En euros. Impuestos incluidos: ' + X + '. El coste del envío se muestra antes de pagar.'],
    ['Pago', 'Formas de pago: ' + X + '. El pago lo gestionará la plataforma de la tienda, nosotros no guardamos tu tarjeta.'],
    ['Entrega y devoluciones', 'Se aplican las páginas de <a href="#/envios">envíos</a> y <a href="#/devoluciones">devoluciones</a>.'],
    ['Reclamaciones', 'Primero escríbenos. Si no lo resolvemos, puedes acudir a la oficina de consumo de tu comunidad.']]],
  'aviso-legal': ['Aviso legal', [
    ['Titular de la web', t.titular + '. NIF: ' + t.nif + '. Domicilio: ' + t.domicilio + '. Correo: ' + t.correo + '.'],
    ['Uso', 'Los textos, las dedicatorias y las imágenes de esta web son de la tienda y no se pueden usar sin permiso.'],
    ['Ley aplicable', 'La española.']]],
  privacidad: ['Privacidad', [
    ['Responsable', t.titular + '. Contacto: ' + t.correo + '.'],
    ['Para qué usaremos tus datos', 'Para preparar tu pedido, enviarlo y atenderte. Publicidad, solo si dices que sí.'],
    ['Con quién se comparten', 'Proveedor que prepara el envío, transportista, plataforma de la tienda y pasarela de pago: ' + X + '.'],
    ['Cuánto se guardan', X],
    ['Tus derechos', 'Acceder, corregir, borrar, oponerte y llevarte tus datos. También puedes reclamar en la Agencia Española de Protección de Datos.'],
    ['En esta maqueta', 'No se recoge ningún dato. El carrito y el texto de tu dedicatoria se quedan en tu navegador.']]],
  cookies: ['Cookies', [
    ['Ahora mismo', 'Esta maqueta no usa cookies. Guarda el carrito en tu navegador para que no se pierda.'],
    ['Cuando abra la tienda', 'Las de medición y publicidad se pedirán con un aviso donde rechazar sea tan fácil como aceptar. Lista: ' + X + '.']]]
};
PLG.secciones.pagina = id => { const [titulo, bloques] = PLG.paginas[id]; const m = s => s.replace(/\[POR CONFIRMAR\]/g, '<mark>Por confirmar</mark>'); return `
<article class="ancho pagina"><h1>${titulo}</h1>${bloques.map(([a, b]) => `<section><h2>${a}</h2><p>${m(b)}</p></section>`).join('')}</article>`; };
})();
