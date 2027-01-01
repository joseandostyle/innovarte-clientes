/* Mensajes del asistente y del formulario, de usted. El motor los lee una sola vez, al arrancar: así los cambios del panel siguen llegando a la web. */
(() => {
  let t = {
    hola: 'Hola. ¿En qué podemos ayudarle?', gracias: 'A usted. Si le queda alguna duda, aquí estamos.', nose: 'Ese dato no lo tenemos aquí. Se lo dicen en la tienda', enEl: 'en el ', re: { persona: 'humano|hablar con|llamar|telefono|^(?!.*(\\bbano|duch|baner|aseo|mayor|movilidad|discapacidad)).*\\bpersonas?\\b' }, pregunta: 'Escriba su pregunta',
    falta: 'Falta rellenar este campo.', demo: 'Web de demostración: esto no se ha enviado a nadie. Así le llegaría la petición a Reformas Juan López.',
    errores: { nombre: 'Escriba su nombre.', telefono: 'Escriba un teléfono de 9 cifras para poder llamarle.', correo: 'Ese correo no parece completo.', acepto: 'Marque la casilla para que podamos contestarle.', asunto: 'Elija el tipo de obra.' }
  };
  Object.defineProperty(window.DATOS, 'interfaz', { enumerable: false, configurable: true, get() { const x = t; t = undefined; return x; } });
})();
