/* Todo el contenido de la web. Lo edita el panel. */
window.DATOS = {
  slug: 'clinica-talaverano',
  empresa: {
    nombre: 'Clínica Talaverano', telefono: '966 61 52 00', whatsapp: '34605438845', correo: 'contacta@clinicatalaverano.com',
    direccion: 'Carrer del Salvador, 17', cp: '03203 Elche (Alicante)', mapa: 'Clínica Talaverano, Carrer del Salvador, 17, 03203 Elche',
    instagram: 'https://www.instagram.com/clinicatalaverano/', facebook: 'https://www.facebook.com/ClinicaTalaverano/',
    horario: [{ dias: 'Horario', horas: 'Llámanos para confirmarlo' }], tramos: {}
  },
  aviso: { activo: false, texto: 'Cerramos por Navidad y volvemos el 4 de enero', enlace: '#contacto' },
  portada: { titular: 'Clínica dental', frase: 'Más de 30 años de experiencia, en la calle Salvador.' },
  textos: {
    portada_2: 'en Elche',
    visita: 'Tu primera visita',
    paso_1: 'Consulta', paso_1_txt: 'Te preguntamos por tu salud y por el motivo de la visita.',
    paso_2: 'Exploración', paso_2_txt: 'Revisamos la boca, las encías y la mandíbula, con estudio radiográfico.',
    paso_3: 'Plan de tratamiento', paso_3_txt: 'Te explicamos el diagnóstico y las opciones, y decides tú.',
    trat: 'Tratamientos dentales',
    equipo: 'Nuestro equipo', equipo_txt: 'Profesionales especializados por área que estudian cada caso en equipo.',
    clinica: 'La clínica', clinica_txt: 'Dos plantas en la calle Salvador, abiertas en 2018, con interiorismo de Helena Valero.',
    dato_1: '+30', dato_1_txt: 'años de experiencia', dato_2: '+400', dato_2_txt: 'metros cuadrados', dato_3: '6', dato_3_txt: 'gabinetes', dato_4: '5,0', dato_4_txt: 'de nota en Google',
    sintomas: '¿Qué te pasa?', sintomas_txt: 'Busca tu caso y verás qué especialista lo trata.', otra: '¿No está en la lista? Escríbelo',
    casos: 'Casos reales', casos_txt: 'Antes y después de dos tratamientos. Cada caso es distinto.',
    opiniones: 'Opiniones de pacientes', preguntas: 'Preguntas frecuentes',
    premio: 'Premio Gaceta Dental 2024 al Mejor Trabajo en Comunicación y Marketing',
    contacto: 'Contacto', cierre: 'Pide tu primera visita', cierre_txt: 'Déjanos tu teléfono y te llamamos para concertar la cita.'
  },
  sintomas: [
    { que: 'Me sangran las encías', area: 'periodoncia', quien: ['dr-galo-conesa'] },
    { que: 'Me falta un diente o una muela', area: 'implantes', quien: ['dr-emilio-sanchez-talaverano'] },
    { que: 'Tengo los dientes torcidos', area: 'ortodoncia-invisible', quien: ['dra-olga-segarra', 'dra-esther-marin'] },
    { que: 'Quiero carillas o un blanqueamiento', area: 'estetica-dental', quien: ['dra-laura-sanchez'] },
    { que: 'Tengo una caries o sensibilidad', area: 'conservadora', quien: [] },
    { que: 'La visita es para un niño', area: 'odontopediatria', quien: [] }
  ],
  confianza: [{ cifra: '5,0', texto: 'de nota en Google' }],
  opiniones: [
    { texto: '30 años con vosotros lo dice todo, no? Muchas gracias a todo el equipo.', quien: 'Oscar Gm', cuando: 'reseña de Google, febrero de 2022' },
    { texto: 'Son muy puntuales y la clínica es muy moderna.', quien: 'María Hernandez', cuando: 'reseña de Google' },
    { texto: 'Muy profesionales, trato cercano y amable, muy recomendable, tanto para mayores como para los niños.', quien: 'Ana Box Morillo', cuando: 'reseña de Google, febrero de 2022' }
  ],
  preguntas: [
    { p: '¿Cómo es la primera visita?', r: 'Primero hablamos de tu estado de salud. Después se explora tu boca en detalle, con un estudio radiográfico, y se miran las encías y la articulación de la mandíbula. Con eso los especialistas hacen el diagnóstico y te proponen las opciones. [Prepara tu primera visita](#prepara).', claves: ['radiografia', 'radiografias', 'bruxismo', 'rechinan', 'rechino', 'aprieto los dientes', 'primera visita', 'primera consulta', 'primera cita', 'como es la visita', 'revision', 'chequeo', 'que me haran', 'pedir cita', 'cita', 'limpieza'] },
    { p: 'Me duele mucho, ¿qué hago?', r: 'Llámanos al 966 61 52 00 y cuéntanoslo: por aquí no podemos valorarlo. Si además te cuesta respirar o tragar, llama al 112.', claves: ['duele mucho', 'duele muchisimo', 'dolor fuerte', 'mucho dolor', 'urgencia', 'urgencias', 'urgente', 'hinchada', 'hinchado', 'hinchazon', 'flemon', 'fiebre', 'golpe', 'roto', 'rota', 'partido', 'no aguanto', 'insoportable', 'pus', 'absceso', 'no para de sangrar'] },
    { p: '¿Cuánto cuesta?', r: 'La clínica no publica precios: depende de lo que se vea en la valoración. Consúltanos en el 966 61 52 00 o por WhatsApp.', claves: ['precio', 'precios', 'cuanto cuesta', 'cuanto me cuesta', 'que cuesta', 'cuanto cuesta un', 'cuanto cuesta el', 'cuanto cuesta la', 'cuanto cuestan', 'cuestan los', 'cuestan las', 'cuestan mucho', 'cuestan mucho las', 'cuestan mucho los', 'costaria', 'cuanto vale', 'presupuesto', 'tarifa', 'caro', 'coste', 'financiar', 'financiacion', 'pagar a plazos'] },
    { p: '¿Trabajáis con seguros?', r: 'No lo tenemos publicado. Pregúntanos en el 966 61 52 00 o por WhatsApp.', claves: ['seguros', 'aceptais seguros', 'aseguradora', 'mutua', 'con seguro', 'que seguros', 'algun seguro', 'el seguro', 'mi seguro', 'tengo seguro', 'los seguros', 'seguro dental', 'seguro medico', 'seguros dentales', 'seguros medicos', 'seguro cubre', 'cubre', 'aseguradora', 'mutua', 'poliza'] },
    { p: 'Me da miedo el dentista', r: 'Díselo al llegar o al pedir la visita. Una paciente lo cuenta así en su reseña de Google: «Me daba un miedo terrible ir al dentista, pero en Clínica Talaverano me han hecho sentir muy cómoda y tranquila».', claves: ['miedo', 'panico', 'muchos nervios', 'tengo nervios', 'los nervios', 'nerviosa', 'nervioso', 'sudan las manos', 'lo paso mal', 'fobia', 'ansiedad', 'terror'] },
    { p: '¿Hacéis ortodoncia invisible?', r: 'Sí, con alineadores transparentes. También se trabaja con brackets estéticos y metálicos. Las ortodoncistas son la Dra. Olga Segarra y la Dra. Esther Marin. [Ver ortodoncia](#/tratamientos/ortodoncia-invisible).', claves: ['ortodoncia', 'invisalign', 'alineadores', 'brackets', 'aparato', 'dientes torcidos', 'apinados', 'mordida', 'enderezar'] },
    { p: '¿Ponéis implantes?', r: 'Sí, implantes y prótesis. De la cirugía se ocupa el Dr. Emilio Sánchez Talaverano, director médico. [Ver implantes](#/tratamientos/implantes).', claves: ['muelas del juicio', 'puente', 'implante', 'implantes', 'me falta un diente', 'me falta una muela', 'protesis', 'dentadura', 'cirugia', 'muela del juicio', 'diente perdido', 'zirconio'] },
    { p: 'Quiero carillas o un blanqueamiento', r: 'De la estética dental se ocupa la Dra. Laura Sánchez: carillas, coronas y blanqueamiento. [Ver estética dental](#/tratamientos/estetica-dental).', claves: ['carillas', 'carilla', 'blanqueamiento', 'blanquear', 'coronas', 'corona', 'funda', 'dientes amarillos', 'manchas', 'estetica', 'diseno de sonrisa', 'sonrisa'] },
    { p: 'Me sangran las encías', r: 'Conviene que te las vean. El periodoncista es el Dr. Galo Conesa. [Ver periodoncia](#/tratamientos/periodoncia).', claves: ['encias', 'encia', 'sangran', 'sangra', 'periodoncia', 'piorrea', 'periodontitis', 'gingivitis', 'curetaje', 'sarro', 'se me mueven los dientes', 'mal aliento'] },
    { p: '¿Atendéis a niños?', r: 'Sí, la clínica trabaja la odontopediatría, que es el área de los niños. Si hay que mover dientes, en la clínica también están las ortodoncistas. [Ver odontopediatría](#/tratamientos/odontopediatria).', claves: ['mi hij', 'mis hij', 'mi nin', 'nino', 'ninos', 'nina', 'hijo', 'hija', 'odontopediatra', 'odontopediatria', 'infantil', 'dientes de leche'] },
    { p: 'Tengo una caries', r: 'Eso lo ve la odontología conservadora, que arregla el diente para no perderlo. En la primera visita se explora y se te explican las opciones. [Ver conservadora](#/tratamientos/conservadora).', claves: ['hipersensibilidad', 'sensibilidad', 'caries', 'empaste', 'endodoncia', 'matar el nervio', 'matarme el nervio', 'el nervio', 'sensibilidad', 'muela picada', 'conservadora', 'me duele'] },
    { p: '¿Quién trabaja en la clínica?', r: 'La dirige Helena Quiles y el director médico es el Dr. Emilio Sánchez Talaverano. Hay especialistas en ortodoncia, encías y estética dental. [Ver el equipo](#equipo).', claves: ['equipo', 'doctor', 'doctora', 'dentistas', 'quien me atiende', 'especialista', 'director'] },
    { p: '¿A qué hora abrís?', r: 'Llámanos al 966 61 52 00 para confirmar el horario y buscarte hueco.', claves: ['horario', 'hora', 'abris', 'abierto', 'cerrais', 'sabado', 'cuando abris'] },
    { p: '¿Tenéis aparcamiento?', r: 'No lo tenemos publicado. Pregúntanos en el 966 61 52 00 o por WhatsApp.', claves: ['parking', 'aparcamiento', 'aparcar', 'donde aparco', 'garaje'] },
    { p: '¿Dónde estáis?', r: 'En Carrer del Salvador, 17, 03203 Elche. Es un bajo de la calle Salvador. [Cómo llegar](#contacto).', claves: ['donde', 'direccion', 'calle', 'llegar', 'mapa', 'ubicacion'] }
  ],
  asistente: { nombre: 'Clínica Talaverano', saludo: 'Hola. Pregúntame por la primera visita, los tratamientos o el equipo. No escribas datos médicos personales. Si te duele mucho, llámanos.', sugerencias: ['¿Cómo es la primera visita?', 'Me da miedo el dentista', '¿Hacéis ortodoncia invisible?'] },
  colecciones: {
    tratamientos: {
      nombre: 'Tratamientos', uno: 'tratamiento',
      campos: [['nombre', 'Nombre'], ['corto', 'Frase corta'], ['texto', 'Texto de la ficha', 'area'], ['incluye', 'Lista de la ficha', 'lista'], ['lista', 'Título de la lista'], ['quien', 'Quién lo lleva'], ['pie', 'Pie de la foto'], ['precio', 'Precio']],
      filas: [
        { id: 'ortodoncia-invisible', nombre: 'Ortodoncia invisible', corto: 'Alineadores transparentes que corrigen la posición de los dientes. También brackets estéticos y metálicos.', foto: 'escaner', fotos: ['escaner', 'caso-ortodoncia'], pie: 'Una explicación con el modelo y la dentadura en pantalla.', quien: 'Dra. Olga Segarra y Dra. Esther Marin, ortodoncistas', lista: 'Qué se suele corregir', incluye: ['Dientes apiñados', 'Espacios entre dientes', 'Mordida abierta', 'Mordida cruzada', 'Sobremordida'], precio: 'Consúltanos',
          texto: 'Los alineadores son fundas transparentes que van moviendo los dientes hasta su sitio. La clínica trabaja con Invisalign y también con brackets, estéticos o metálicos.\nEs para quien tiene los dientes torcidos, juntos o separados, o una mordida que no encaja.\nEmpieza por un estudio de tu boca. Con él, la ortodoncista te dice qué opciones tienes y lo decidís juntos.' },
        { id: 'implantes', nombre: 'Implantes', corto: 'Dientes fijos para recuperar los que faltan.', foto: 'cirugia', fotos: ['cirugia', 'caso-zirconio'], pie: 'Una intervención en la clínica.', quien: 'Dr. Emilio Sánchez Talaverano, cirugía y prótesis', lista: 'Qué pasa cuando falta un diente', incluye: ['Cuesta más masticar', 'Cambia la pronunciación', 'Los dientes de al lado se desplazan', 'Las piezas sanas cargan de más y pueden romperse'], precio: 'Consúltanos',
          texto: 'Un implante ocupa el lugar de la raíz que falta y sujeta un diente nuevo. Así recuperas la estética y la función de tu boca.\nEs para quien ha perdido una pieza o varias.\nEn la visita se hace un estudio radiográfico. Después el doctor te explica el plan y las opciones.' },
        { id: 'estetica-dental', nombre: 'Estética dental', corto: 'Carillas, coronas y blanqueamiento, después de estudiar tu boca.', foto: 'planificacion', fotos: ['planificacion', 'caso-zirconio'], pie: 'Una dentadura estudiada en pantalla.', quien: 'Dra. Laura Sánchez, estética dental', lista: 'Cómo se prepara', incluye: ['Radiografías y fotografías de la boca', 'Diseño de la sonrisa con un programa', 'Modelo 3D de tu dentadura', 'El tratamiento, en el orden que pide tu caso'], precio: 'Consúltanos',
          texto: 'Las carillas son láminas finas de porcelana que se pegan a la superficie del diente. Las coronas lo cubren entero.\nSe usan cuando hay manchas que no se van, dientes rotos, espacios o piezas con una forma distinta.\nPrimero se estudia y se diseña. El resultado depende de cómo está tu boca, y eso se ve en la valoración.' },
        { id: 'periodoncia', nombre: 'Periodoncia', corto: 'El cuidado de las encías: gingivitis y periodontitis, que muchos llaman piorrea.', foto: 'doctores', fotos: ['doctores', 'radiologia'], pie: 'Los casos se comentan en equipo.', quien: 'Dr. Galo Conesa, periodoncista', lista: 'Señales para venir', incluye: ['Las encías sangran al cepillarte o al comer', 'Están rojas o se retraen', 'Duele al masticar', 'Algún diente se mueve'], precio: 'Consúltanos',
          texto: 'La causan las bacterias que se acumulan entre la encía y el diente. Suele avanzar sin dolor, y en quien fuma puede no notarse.\nSe trata eliminando bacterias y sarro bajo la encía, con anestesia local. Si la infección es muy profunda, puede hacer falta una microcirugía.\nLa enfermedad es crónica: se mantiene estable con buena higiene y revisiones cada dos a seis meses.' },
        { id: 'conservadora', nombre: 'Conservadora', corto: 'Empastes y tratamientos para conservar el diente.', foto: 'gabinete', fotos: ['gabinete', 'radiologia'], pie: 'Uno de los seis gabinetes.', quien: 'Consúltanos', lista: 'Qué se mira en la primera visita', incluye: ['Tu estado de salud en general', 'La boca en detalle', 'Un estudio radiográfico', 'Las encías y la articulación de la mandíbula'], precio: 'Consúltanos',
          texto: 'Es la parte de la odontología que trata el diente para conservarlo.\nEs para quien tiene una caries, una molestia con el frío o una pieza rota.\nEn la visita se explora y se hace el diagnóstico. Si hay varias formas de arreglarlo, te las explican antes de decidir.' },
        { id: 'odontopediatria', nombre: 'Odontopediatría', corto: 'Odontología infantil, desde los primeros dientes.', foto: 'sala-espera-sofas', fotos: ['sala-espera-sofas', 'recepcion'], pie: 'La sala de espera.', quien: 'Consúltanos', lista: 'Qué contarnos antes de venir', incluye: ['La edad del niño', 'Si es su primera vez en el dentista', 'Qué habéis notado en casa', 'Si le da miedo'], precio: 'Consúltanos',
          texto: 'Es el área que cuida los dientes de los niños mientras cambian.\nSirve para una revisión, para una caries en un diente de leche o para saber si más adelante necesitará ortodoncia.\nSi hace falta mover dientes, en la misma clínica están las ortodoncistas.' }
      ]
    },
    equipo: {
      nombre: 'Equipo', uno: 'persona',
      campos: [['nombre', 'Nombre'], ['cargo', 'Cargo'], ['texto', 'Texto', 'area'], ['incluye', 'Formación', 'lista'], ['lleva', 'Qué lleva']],
      filas: [
        { id: 'dr-emilio-sanchez-talaverano', nombre: 'Dr. Emilio Sánchez Talaverano', cargo: 'Director médico. Cirugía y prótesis', foto: 'dr-emilio-sanchez', lleva: 'Implantes, cirugía y prótesis', texto: 'Fundó la clínica. Empezó en un local pequeño de la calle Ruperto Chapí, donde estuvo diez años, y después pasó a la calle Salvador.\nEs médico y odontólogo. También da clase.', incluye: ['Licenciado en Medicina y Cirugía', 'Licenciado en Odontología', 'Máster en Implantología y Rehabilitación Oral (ESORIB)', 'Máster en Oclusión y Rehabilitación Oral (ESORIB)', 'Profesor del Máster de Implantología Oral de la Universidad Miguel Hernández', 'Profesor del grado de Odontología de la CEU Cardenal Herrera en Elche'] },
        { id: 'helena-quiles', nombre: 'Helena Quiles', cargo: 'Directora', foto: 'helena-quiles', lleva: 'Dirección de la clínica', texto: 'Dirige la clínica y su equipo.', incluye: ['Licenciada en Administración y Dirección de Empresas (Universidad de Alicante)', 'Dirección y gestión de la clínica dental en la era digital (ESADE)', 'Experto en Dirección Comercial y Ventas (Universidad de Alicante)'] },
        { id: 'dra-laura-sanchez', nombre: 'Dra. Laura Sánchez', cargo: 'Estética dental', foto: 'dra-laura-sanchez', lleva: 'Carillas, coronas y blanqueamiento', texto: 'Odontóloga. Se ocupa de la estética dental.', incluye: ['Máster Universitario en Odontología Restauradora Estética Avanzada', 'Residencia clínica en Implantología Oral', 'Certificación Invisalign GO'] },
        { id: 'dra-olga-segarra', nombre: 'Dra. Olga Segarra', cargo: 'Ortodoncista', foto: 'dra-olga-segarra', lleva: 'Ortodoncia', texto: 'Odontóloga especializada en ortodoncia.', incluye: ['Grado en Odontología', 'Máster propio de especialización en Ortodoncia', 'Posgrado en ortodoncia, técnica Tweed', 'Máster oficial en Ortodoncia y Ortopedia Dentofacial'] },
        { id: 'dr-galo-conesa', nombre: 'Dr. Galo Conesa', cargo: 'Periodoncista', foto: 'dr-galo-conesa', lleva: 'Encías', texto: 'Se ocupa de las encías: gingivitis, periodontitis y su mantenimiento.', incluye: ['Licenciado en Odontología (Universidad de Murcia)', 'Máster en Periodoncia Integral', 'Máster en Cirugía Bucal, Periodoncia e Implantes (UCAV)', 'Curso modular de cirugía regenerativa y mucogingival'] },
        { id: 'dra-esther-marin', nombre: 'Dra. Esther Marin', cargo: 'Ortodoncista', foto: 'dra-esther-marin', lleva: 'Ortodoncia', texto: 'Ortodoncista de la clínica, junto a la Dra. Olga Segarra.', incluye: [] }
      ]
    },
    casos: {
      nombre: 'Casos', uno: 'caso', campos: [['nombre', 'Título'], ['texto', 'Explicación', 'area'], ['trata', 'Tratamiento']],
      filas: [
        { id: 'rehabilitacion-completa-zirconio', nombre: 'Rehabilitación completa en zirconio', foto: 'caso-zirconio', trata: 'Implantes, cirugía y prótesis', enlace: '#/tratamientos/implantes', texto: 'A la izquierda, cómo estaba la boca. A la derecha, después del tratamiento.\nLas dos fotos son las que publica la clínica. Cada boca es distinta y el plan se decide en la valoración.' },
        { id: 'ortodoncia-invisible', nombre: 'Ortodoncia invisible', foto: 'caso-ortodoncia', trata: 'Ortodoncia', enlace: '#/tratamientos/ortodoncia-invisible', texto: 'A la izquierda, antes de empezar, con un espacio entre los dientes de arriba. A la derecha, después.\nLas dos fotos son las que publica la clínica. Cada boca es distinta y el plan se decide en la valoración.' }
      ]
    }
  },
  peticion: {
    uno: 'petición de visita', titulo: 'Primeras visitas',
    estados: [['nueva', 'Nueva'], ['llamada', 'Llamada hecha'], ['citada', 'Con cita'], ['atendida', 'Atendida'], ['perdido', 'No sigue']],
    ejemplos: [
      { nombre: 'Ejemplo: Marta R.', telefono: '600 000 002', asunto: 'Ortodoncia invisible', campos: { 'Prefiere': 'Por la tarde' }, mensaje: 'Quiero saber si me valen los alineadores.' },
      { nombre: 'Ejemplo: Antonio P.', telefono: '600 000 003', asunto: 'Implantes', campos: { 'Prefiere': 'Por la mañana' }, mensaje: 'Me falta una muela de abajo.' },
      { nombre: 'Ejemplo: Lucía G.', telefono: '600 000 004', asunto: 'Odontopediatría', campos: { 'Prefiere': 'Por la tarde' }, mensaje: 'Primera visita de mi hija de 6 años.' }
    ]
  },
  resenas: { mensaje: 'Hola, {nombre}. Gracias por venir a Clínica Talaverano. Si te apetece contar cómo te fue, aquí puedes dejar tu reseña: {enlace}' }
};
