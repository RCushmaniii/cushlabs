// Spanish (es-MX) body copy for project pages, used wherever projectDetails.ts has no
// hand-written Spanish for that section.
//
// Each repo's PORTFOLIO.md is English only, so without an entry here the Spanish page
// falls back to the English problem, solution, features and results. That is how 22 of
// 37 Spanish pages ended up with a Spanish title over an English body (found 2026-12-18).
// Two more had hand-written entries that skip the challenge and results sections; their
// entries here hold only those sections.
//
// When a PORTFOLIO.md changes, update its entry here in the same session.
// tests/project-bodies-es.test.ts fails when any section would show in English, or when the number of features or results no longer matches the English source.
//
// Spanish standard: Mexican Professional Spanish (es-MX), "tú".

export interface EsProjectBody {
  problem?: string;
  solution?: string;
  features?: string[];
  results?: string[];
}

export const esProjectBodies: Record<string, EsProjectBody> = {
  "cushlabs-messenger-bot": {
    problem:
      "Los negocios que se anuncian en Facebook e Instagram reciben preguntas sobre precios, horarios y servicios a toda hora, en el idioma que hable cada cliente. Nadie vigila la bandeja las 24 horas, los clientes esperan respuestas rápidas, y una respuesta automática genérica, o un chatbot que inventa datos, cuesta ventas reales. La solución habitual de una agencia es hacer un bot por cliente: otro despliegue, otra app de Meta, otro ciclo de revisión y otra cosa que mantener. Eso no escala más allá de un par de clientes.",
    solution:
      "Un solo Cloudflare Worker atiende todas las páginas conectadas. Cada mensaje se dirige según la página a las instrucciones, las credenciales, los datos del negocio y el contenido de ese cliente, así que sumar un cliente es configurar y cargar contenido, no desplegar. Los saludos van a Claude Haiku y las preguntas reales a Claude Sonnet con contexto recuperado. Los datos duros (horarios, precios, dirección, liga para agendar) se guardan como registros estructurados que tienen prioridad, de modo que un cambio de precio es editar un campo y aplica desde el siguiente mensaje. En Instagram, el mismo asistente responde los comentarios en público y da seguimiento por mensaje directo; lo conectamos con cada cliente durante la configuración. Cuando alguien quiere hablar con una persona, el asistente guarda silencio y le avisa al negocio, que responde desde la bandeja de su página.",
    features: [
      "Responde en menos de 5 segundos, 24/7: noches, fines de semana y días festivos",
      "Español e inglés de forma automática, según el idioma en que escriba el cliente",
      "Responde solo con la información que el negocio aprueba y, si no está seguro, pasa la conversación al negocio",
      "Los horarios y precios salen directo del registro aprobado, guardados como datos y no como texto que la IA tenga que interpretar",
      "También en Instagram: el mismo asistente responde el comentario en público y luego da seguimiento por mensaje directo",
      "Entiende las fotos que mandan los clientes y envía menús, fotos de antes y después y otras imágenes en el chat",
      "Pasa la conversación a una persona con todo el contexto cuando el cliente lo pide, avisa al negocio por WhatsApp y después retoma por su cuenta",
      "Un Worker para muchas páginas: un cliente nuevo se da de alta con configuración, sin cambios de código ni otra revisión de Meta",
      "Un prospecto puede probarlo con sus propios precios y horarios, desde una liga privada, antes de conectar nada",
    ],
    results: [
      "2 páginas activas (New York English y CushLabs) atendidas desde un solo despliegue",
      "Más de 1,900 pruebas automatizadas, que cubren las decisiones del asistente y no solo las conexiones con las API",
      "Escenarios de control de calidad ejecutados en producción antes de activar a un cliente, incluido el aislamiento entre clientes",
      "Unos 50 segundos desde que se aprueba un cambio hasta que está en vivo, con validación de tipos y pruebas de por medio",
    ],
  },
  "cushlabs-connect": {
    problem:
      "Un negocio que vive de sus citas pierde dinero cada vez que alguien no llega. En México los clientes sí leen WhatsApp, pero enviar mensajes por la vía oficial es complicado: verificación del negocio, una cuenta de WhatsApp Business, plantillas que se aprueban una por una, la revisión de la app por parte de Meta y reglas que cambian con el tiempo. La mayoría de los negocios pequeños no logra pasar esos filtros, y la mayoría de los desarrolladores prefiere no intentarlo. La alternativa, un desarrollo por cliente, implica otro despliegue, otra revisión y otra cosa que mantener por cada negocio, y deja de ser rentable casi de inmediato.",
    solution:
      "CushLabs opera como Tech Provider de Meta para que los negocios no tengan que tocar la API de WhatsApp. Cada negocio conecta su propia cuenta de WhatsApp Business con Embedded Signup, un proceso alojado por Facebook que toma minutos y deja la cuenta y la relación con sus clientes en manos del negocio. A partir de ahí, un solo Cloudflare Worker envía los recordatorios y las confirmaciones a nombre de cada negocio, con los datos separados por cliente en D1 y una tarea programada que controla el horario de envío. Una sola app aprobada de Meta atiende a todos, así que sumar un negocio es configurar, no desplegar de nuevo ni pasar por otra revisión.",
    features: [
      "Revisión de la app aprobada por Meta en el primer envío: los dos permisos de WhatsApp tienen acceso avanzado",
      "Probado de principio a fin: una plantilla aprobada, enviada desde una cuenta real de WhatsApp Business a un teléfono real",
      "Cada negocio conecta su propia cuenta de WhatsApp con Embedded Signup y sigue siendo su dueño",
      "Una sola app aprobada de Meta atiende a todos los clientes: el alta es configuración, no otro despliegue ni otra revisión",
      "Los recordatorios y las confirmaciones salen solos en el horario programado, sin depender de que alguien se acuerde",
      "Parte de un sistema que ya funcionaba en producción, así que la versión para varios clientes arrancó sobre un comportamiento probado",
      "Embedded Signup probado de principio a fin: un portafolio comercial independiente creó su cuenta de WhatsApp, verificó su número y empezó a enviar el mismo día",
      "El acceso de cada cliente se renueva de forma programada, para que la conexión no caduque ni haya que pedirle que vuelva a conectarse",
      "El Google Calendar del cliente se convierte en su lista de citas, y su lista de pacientes puede llegar en una hoja de cálculo, para no capturar todo a mano",
      "Las respuestas no se pierden: una persona puede leer y contestar las conversaciones de WhatsApp desde una sola consola",
      "Cada mensaje se registra con lo que Meta cobró por él, por cliente y por categoría",
    ],
    results: [
      "Revisión de Meta superada en 16 días, aprobada en el primer envío",
      "Acceso avanzado de los dos permisos de WhatsApp confirmado en la Graph API, no solo en el panel",
      "Más de 400 pruebas automatizadas que cubren envíos, programación, bandeja de entrada y manejo de clientes",
      "Un Worker y una app aprobada de Meta para todos los clientes: ningún despliegue por cliente",
      "La caducidad del acceso a los 60 días se resuelve en el servidor: el plazo se renueva solo y el cliente ni se entera",
    ],
  },
  "biojalisco-species-id": {
    problem:
      "Quienes trabajan en conservación en Jalisco encuentran miles de especies en campo, pero no tienen herramientas de identificación rápida con datos verificados. GPT-4o Vision por sí solo suele confundir especies cuando no conoce el lugar. No había una herramienta que reuniera visión con IA, datos regionales, verificación taxonómica global y el estado de conservación propio de México (NOM-059, especies endémicas) en un solo proceso.",
    solution:
      "BioJalisco encadena cinco fuentes de datos independientes en un solo proceso de identificación. Toma las coordenadas GPS de los metadatos de la foto (y luego las elimina por privacidad), ubica el lugar exacto y le da ese contexto a GPT-4o Vision, para que la identificación parta de lo que vive en la región y no de especies parecidas de otras partes del mundo. Después, GBIF aporta la taxonomía verificada y el estado de la UICN, y CONABIO/EncicloVida agrega los datos de México: si es endémica, si está protegida por la NOM-059 y sus nombres en lenguas indígenas. Las etiquetas de dato verificado separan con claridad las fuentes oficiales del contenido generado con IA, y la app puede funcionar con solo una clave de OpenAI.",
    features: [
      "Proceso con cinco API: contexto de iNaturalist, GPT-4o Vision, verificación con GBIF, datos de EncicloVida/CONABIO y geocodificación inversa con Nominatim",
      "Lectura del GPS en los metadatos EXIF para identificar según el lugar (caso comprobado: con las coordenadas correctas, pasó de colibrí pico ancho a colibrí canela)",
      "Geocodificación inversa con Nominatim de OpenStreetMap: país, estado, región, municipio y ciudad visibles en las fuentes de datos",
      "Estado en la Lista Roja de la UICN y taxonomía verificados con GBIF, no generados por la IA",
      "Datos de México tomados de CONABIO: especie endémica, nativa o exótica, protección de la NOM-059 y nombres en lenguas indígenas",
      "Dos modos de consulta: Explorar muestra descripción, hábitat y especies similares; Investigar muestra taxonomía, conservación y fuentes de datos",
      "Bilingüe (español e inglés), con tema claro y oscuro, galería de observaciones de la comunidad y eliminación de metadatos EXIF por privacidad",
      "Funciona con solo una clave de OpenAI y se enriquece al conectar los servicios opcionales",
    ],
    results: [
      "Las cinco API entregan taxonomía verificada, estado de la UICN y datos de conservación de la NOM-059",
      "La ubicación EXIF ya corrigió una identificación equivocada (de colibrí pico ancho a colibrí canela)",
      "Taxonomía y estado de la UICN tomados de GBIF y CONABIO, no de suposiciones de la IA",
      "Un mismo resultado sirve tanto a quien explora por gusto como a quien investiga",
      "En producción y funcional desde cualquier celular con cámara; la configuración mínima es una clave de OpenAI",
    ],
  },
  "cushlabs-investment-model": {
    problem:
      "Las plataformas de las casas de bolsa te dicen qué tienes, pero no qué hacer después. Y las herramientas de IA que lo intentan pueden inventar un precio, un porcentaje o un rendimiento que no tienes cómo auditar.",
    solution:
      "Apoyo para decidir, construido al revés de lo habitual. Cada monto, cada porcentaje y cada límite se calcula con código determinista y probado, y el modelo de lenguaje se reserva para el criterio: nunca produce un número que defina un monto en dólares. Concilia una cuenta real de E*TRADE al centavo, compara planes de asignación contra tu efectivo disponible y tu concentración actual, y da seguimiento a un 401(k) que se actualiza a mano. Son tres pantallas sobre una misma base confiable.",
    features: [
      "Concilia con la casa de bolsa al centavo: el costo real se obtiene de E*TRADE con una integración propia de OAuth 1.0a, sin captura manual",
      "Tres pantallas integradas en una app: seguimiento diario sin IA, mesa de decisión con varios planes y monitor del 401(k) de Fidelity",
      "Concentración medida de dos formas: cada plan como parte del efectivo nuevo y como parte de toda la cuenta",
      "46 pruebas unitarias deterministas; la IA queda fuera de cualquier cálculo de dinero",
      "Costo de IA al mínimo: $0 en el seguimiento diario y una sola llamada a Opus, con caché, para el análisis a fondo",
      "Demo pública e interactiva (seguimiento, mesa de decisión y 401(k)) con datos ficticios y sin iniciar sesión",
    ],
    results: [
      "46 pruebas unitarias deterministas; la IA queda fuera de cualquier cálculo de dinero",
      "Concilia con la casa de bolsa al centavo: el costo se obtiene de E*TRADE, sin captura manual",
      "Tres pantallas integradas en una app: seguimiento diario, mesa de decisión y monitor del 401(k)",
      "$0 en el seguimiento diario; una sola llamada a Opus, con caché, para el análisis a fondo",
    ],
  },
  "ai-idea-validator": {
    problem:
      "Muchos emprendedores pasan meses construyendo ideas fáciles de reemplazar, porque las herramientas de validación tradicionales no miden qué tan defendible es un negocio. La autoevaluación tampoco detecta el exceso de optimismo: es común calificar alta la ventaja competitiva mientras se describe un producto que el cliente puede cambiar sin costo.",
    solution:
      "Una evaluación estructurada de 23 preguntas en cuatro secciones mide la defensibilidad desde varios ángulos, y cada pregunta apunta a una causa documentada de fracaso. GPT-4o-mini compara las calificaciones que te pones con lo que escribes para señalar contradicciones concretas y exceso de optimismo. Después entrega uno de cuatro veredictos honestos (KILL, FLIP, BUILD o BET), con nivel de confianza y una explicación detallada. Toda la experiencia está en español e inglés, y un método sin conexión entrega un veredicto aunque no haya acceso a la API.",
    features: [
      "Evaluación de defensibilidad con 23 preguntas en 4 secciones y detección de contradicciones con IA",
      "4 veredictos honestos (KILL, FLIP, BUILD, BET) con nivel de confianza y explicación detallada",
      "La IA compara la autoevaluación numérica con las respuestas escritas para detectar el exceso de optimismo",
      "Español e inglés en toda la herramienta, incluidos los veredictos y el análisis que genera la IA",
      "Método de respaldo sin conexión: entrega un veredicto aunque no haya acceso a la API",
      "Análisis con GPT-4o-mini en menos de 3 segundos",
    ],
    results: [
      "Una evaluación honesta de la defensibilidad en menos de 3 segundos",
      "La detección de contradicciones encuentra el exceso de optimismo que la autoevaluación deja pasar",
      "App en Next.js 15 con la IA en el servidor, para que las claves de OpenAI no lleguen al navegador",
      "No almacena nada: sin cuentas, bases de datos, cookies ni analíticas",
    ],
  },
  "cushlabs-ai-marketing": {
    problem:
      "Una auditoría de marketing es cara ($2,000 a $10,000 USD) y lenta (de 1 a 3 semanas). Las agencias pequeñas y los profesionales independientes no pueden competir a ese precio. Los métodos ya existen: listas de CRO, rúbricas de SEO, plantillas de análisis competitivo. Pero aplicarlos a mano en seis áreas de marketing toma decenas de horas por cliente. Esta suite convierte esos métodos en comandos repetibles y con calificación para Claude Code.",
    solution:
      "La suite lleva métodos de marketing probados a las definiciones de skills de Claude Code, así que el análisis sigue una metodología escrita y no un criterio improvisado. Una auditoría completa lanza cinco subagentes en paralelo, y cada uno califica su área de 0 a 100. Cada comando produce un entregable listo para el cliente: reportes con calificación, propuestas con niveles de precio, secuencias de correo y calendarios de contenido. Se instala con un solo comando, sin claves de API ni servicios externos.",
    features: [
      "15 comandos de marketing disponibles como slash commands en Claude Code",
      "Auditoría completa de un sitio web con 5 subagentes que trabajan en paralelo",
      "Calificación ponderada en 6 áreas, con estimaciones del impacto en ingresos",
      "Reportes en PDF listos para el cliente, con indicadores, gráficas y la imagen de tu marca",
      "Secuencias de correo, campañas de anuncios y calendarios de contenido de 30 días generados en minutos",
    ],
    results: [
      "Una auditoría de marketing completa en minutos, en lugar de las 1 a 3 semanas habituales",
      "Un análisis consistente y calificado en 6 áreas de marketing para cada cliente",
      "Entregables en Markdown y PDF que no necesitan más formato",
      "Secuencias de correo, campañas de anuncios y calendarios de contenido de 30 días cuando los necesites",
    ],
  },
  "ai-build-vs-outsource": {
    problem:
      "Quienes dirigen operaciones en empresas en crecimiento deciden entre construir o subcontratar con intuición, hojas de cálculo incompletas y discusiones que dan vueltas. No había una herramienta que reuniera una calificación ponderada, un modelo de costos en tiempo real y un resultado fácil de compartir con el consejo directivo.",
    solution:
      "Un conjunto de herramientas interactivas que cambia las suposiciones por análisis con datos. Un marco de 20 criterios ponderados compara construir contra subcontratar en cinco categorías, y un simulador de costos operativos muestra los costos escalonados que suelen quedar ocultos. Todo se comparte con una liga, porque el estado completo viaja en la URL.",
    features: [
      "20 criterios ponderados en 5 categorías (financiera, operativa, estratégica, control y riesgo), con veredicto en tiempo real",
      "Simulador de costos operativos con tres capas (fijos, variables y escalonados) y análisis de punto de equilibrio",
      "6 escenarios de decisión y 5 de crecimiento ya configurados para comparar alternativas con rapidez",
      "Estado completo en la URL: comparte la herramienta tal como la dejaste para una presentación",
      "Español e inglés, tema claro y oscuro, y formato listo para imprimir",
    ],
    results: [
      "20 criterios ponderados en 5 categorías de decisión",
      "6 escenarios de decisión y 5 de crecimiento ya configurados",
      "Todo se comparte con una liga, sin necesidad de backend",
    ],
  },
  "ai-filesense": {
    problem:
      "La mayoría de las personas tiene miles de documentos repartidos entre el Escritorio, Documentos y Descargas, sin ningún orden. Acomodarlos a mano toma horas y casi todos abandonan a los pocos minutos. Las soluciones en la nube piden subir archivos sensibles a servidores ajenos, y las herramientas de IA existentes exigen claves de API y comandos de terminal que dejan fuera a quien no es técnico.",
    solution:
      "Una app ligera para Windows (unos 5 MB) que usa Claude Haiku para leer el contenido de los documentos y clasificarlos en un sistema de 12 carpetas. Los archivos no salen del equipo: la IA recibe solo fragmentos breves de texto. No hay nada que configurar, porque la clave de API la pone el desarrollador y quien la usa nunca abre una terminal ni una consola.",
    features: [
      "Clasificación con IA según el contenido: lee PDF, DOCX, PPTX y TXT, no solo el nombre del archivo",
      "Todo se puede deshacer: un archivo o la sesión completa, incluso después de reiniciar la app",
      "Los archivos dudosos van a Revisión para que decida una persona, en lugar de acomodarse a la fuerza",
      "Privacidad primero: los archivos se quedan en tu equipo, la IA recibe solo fragmentos de 300 caracteres y hay protección contra inyección de instrucciones",
      "Sin configuración: la clave de API ya está incluida, no hay cuentas y tienes 10 análisis gratis",
    ],
    results: [
      "$0.0015 USD por archivo clasificado",
      "Unos 5 minutos desde la instalación hasta tener todo en orden",
      "12 categorías de carpetas universales",
      "10 análisis gratis por persona, controlados desde el servidor",
    ],
  },
  "freelance-income-planner": {
    problem:
      "A quien trabaja por su cuenta le cuesta saber cuánto dinero le va a quedar. Con horas variables, impuestos que cambian, gastos del negocio y cobros en otra moneda, es casi imposible responder «¿me alcanza para este estilo de vida?» sin una hoja de cálculo. Las herramientas que existen piden crear una cuenta, mandan tus datos a un servidor o no manejan varias monedas.",
    solution:
      "Una calculadora de ingresos bilingüe que funciona por completo en el navegador. Escribe tu tarifa, tus horas, tus impuestos y tus gastos, y ve al instante lo que de verdad te llevas a casa. Maneja 9 combinaciones de monedas (USD, MXN y EUR), proyecta tres escenarios con temporadas altas y bajas, y te dice con honestidad cuando los números no dan. Sin cuenta, sin base de datos y sin cookies.",
    features: [
      "Proyección de ingresos en tiempo real con el desglose a la vista: los números cambian mientras escribes",
      "Dos monedas a la vez, con 9 combinaciones (USD, MXN y EUR) y conversión en ambos sentidos",
      "Tres escenarios (pesimista, realista y optimista) con gráficas mensuales y cálculo de cuánto tiempo te dura tu reserva",
      "Ningún dato sale del navegador: todo se calcula y se guarda en tu equipo",
      "Interfaz en español e inglés, con formato de números según el idioma",
    ],
    results: [
      "Responde «¿cuánto me queda de verdad?» en menos de 30 segundos",
      "151 casos límite validados en el motor de cálculo",
      "9 combinaciones de monedas (USD, MXN y EUR)",
      "Ningún dato transmitido: todo el cálculo ocurre en el navegador",
    ],
  },
  "ai-webscraper": {
    problem:
      "Las organizaciones necesitan conocer la salud de su sitio web: ligas rotas, metadatos de SEO faltantes, contenido pobre y problemas de accesibilidad. Pero las herramientas empresariales cuestan miles de dólares al año, y las auditorías manuales no escalan.",
    solution:
      "Automatiza el rastreo, el análisis y el reporte en un solo proceso, y agrega recomendaciones escritas con IA, a una fracción de lo que cobran las suites empresariales. Le das un dominio y devuelve los problemas agrupados y priorizados, con un resumen ejecutivo que puede usar alguien sin perfil técnico.",
    features: [
      "Más de 1,150 páginas rastreadas y analizadas por sesión, en menos de 2 segundos por página",
      "11 categorías de problemas de SEO detectadas de forma automática en cada rastreo",
      "Reportes con GPT-4 que incluyen resumen ejecutivo y recomendaciones concretas",
      "Sistema de acceso por niveles, listo para ofrecerse como SaaS",
    ],
    results: [
      "Más de 1,150 páginas rastreadas y analizadas por sesión, en menos de 2 segundos por página",
      "11 categorías de problemas de SEO detectadas de forma automática en cada rastreo",
      "Reportes con GPT-4 que incluyen resumen ejecutivo y recomendaciones concretas",
      "Sistema de acceso por niveles, listo para ofrecerse como SaaS",
    ],
  },
  "expat-driver-license-prep": {
    problem:
      "A los extranjeros que hablan inglés les cuesta aprobar el examen de licencia de otro país por la terminología legal y técnica en un idioma que no dominan. Los recursos que existen están dispersos, desactualizados y casi nunca son bilingües. ExpatDrive ofrece bancos de preguntas verificados por estado, con buenas traducciones, repetición espaciada y guías paso a paso del trámite.",
    solution:
      "ExpatDrive presenta las 103 preguntas oficiales de Jalisco con traducciones cuidadas, explicaciones en los dos idiomas y vocabulario que enseña la respuesta y el idioma a la vez. Un sistema de repetición espaciada SM-2 mide el dominio de cada pregunta y programa los repasos en el momento adecuado, mientras un panel de avance señala las categorías débiles. Las guías por estado cubren documentos, costos, pasos en la oficina y qué esperar el día del examen. Gracias a un esquema de contenido estándar, agregar otra región es cargar contenido, sin cambiar código.",
    features: [
      "103 preguntas oficiales de Jalisco traducidas, explicadas y verificadas en los dos idiomas",
      "Varias formas de estudiar: exámenes de práctica, tarjetas con repetición espaciada SM-2 y ejercicios de vocabulario",
      "Arquitectura de contenido que crece a otros países y estados sin cambiar código",
      "Guías del trámite con documentos, costos, pasos y consejos para extranjeros",
      "Preparado para una segunda fase con CDMX, Nuevo León y Quintana Roo",
    ],
    results: [
      "Un solo lugar en vez de estudiar entre foros, archivos PDF y videos",
      "La repetición espaciada dedica el tiempo a lo que falta aprender, no a lo que ya se domina",
      "La presentación bilingüe enseña la respuesta correcta y el vocabulario del día del examen",
      "Las guías resuelven la duda de qué llevar antes de presentarse al examen",
    ],
  },
  "stock-alert": {
    problem:
      "Quienes operan en bolsa necesitan vigilar varias acciones a la vez, pero no pueden pasar el día frente a la pantalla. Las opciones que existen son demasiado complejas, cobran suscripciones caras o no tienen notificaciones móviles confiables que de verdad se vean.",
    solution:
      "Una app de escritorio para Windows que vigila precios de acciones en tiempo real y manda alertas por notificación de Windows y por WhatsApp cuando un precio cruza los límites que definiste. Trabaja en silencio desde la bandeja del sistema y no cobra suscripción.",
    features: [
      "Seguimiento en tiempo real de hasta 15 acciones, con intervalos configurables y detección automática del horario de mercado",
      "Alertas por varios canales: notificaciones de Windows con sonido y mensajes de WhatsApp a través de la API oficial de Meta",
      "Un monitor en la nube, en Cloudflare Workers, revisa los precios cada 5 minutos en horario de mercado: las alertas llegan aunque la computadora esté apagada",
      "Notificaciones agrupadas: varias alertas se combinan en una sola por cada revisión",
      "Interfaz en español e inglés, con precios en dólares o pesos y tipo de cambio en vivo",
      "Corre en segundo plano desde la bandeja del sistema: alerta aunque la ventana esté cerrada e inicia junto con Windows",
    ],
    results: [
      "Alertas en menos de 2 segundos desde que se detecta el cambio de precio",
      "15 acciones vigiladas a la vez en el plan gratuito",
      "Control de 60 llamadas por minuto para aprovechar al máximo la API de Finnhub",
    ],
  },
  "cushlabs-sticker-gen": {
    problem:
      "Le pides a una IA una planilla de stickers y te la entrega con gusto, pero cada uno viene pegado a un fondo de cuadritos falso, con un contorno blanco del mismo color que todo lo que lo rodea, y WhatsApp no acepta nada de eso. Tampoco hay un botón de «enviar a WhatsApp». Pasar de «qué lindos quedaron» a «ya los tengo en mis chats» resultó ser un camino sorprendentemente largo, así que construí una pequeña fábrica que lo recorre completo.",
    solution:
      "En vez de pelear por borrar el fondo, el proceso conserva solo el dibujo y le traza un contorno nuevo y limpio, así que los cuadritos y las sombras se quedan fuera. Detecta por sí solo la cuadrícula, mantiene los detalles de cada sticker (corazones, zzz, confeti, textos) junto al personaje correcto y empaqueta todo en una app que se instala con un toque, que WhatsApp acepta y que se actualiza cuando agregas un paquete. De la planilla de la IA a tus chats pasan unos cinco minutos.",
    features: [
      "18 paquetes y 216 stickers publicados a partir de planillas de IA, todos recortados sin máscaras manuales",
      "Funciona con caricatura, emblemas oscuros y arte fotorrealista, en cuadrículas de 3×4 y 4×3 que detecta solo",
      "Contornos tipo troquel generados con transformadas de distancia, después de comprobar que separar por color no era viable",
      "App de Android firmada (un solo APK con todos los paquetes), distribuida por GitHub Releases para evitar bloqueos de descarga",
      "Sitio bilingüe (inglés y español de México) con un carrusel por paquete, SEO completo y unos 5 minutos para publicar un paquete nuevo",
    ],
    results: [
      "18 paquetes y 216 stickers en producción",
      "Unos 5 minutos por paquete nuevo, de la planilla de la IA a listo para instalar",
      "Recorte automatizado por completo, sin máscaras manuales",
    ],
  },
  "comp-plan-simulator": {
    problem:
      "Las empresas de venta directa dependen de su plan de compensación, pero la mayoría diseña los cambios con hojas de cálculo e intuición. Subir 2 puntos la comisión del nivel de líderes puede sonar inofensivo hasta que se come $200,000 USD de margen al año, y nadie ve ese efecto hasta que ya es tarde.",
    solution:
      "Un simulador interactivo que funciona en el navegador y permite configurar dos planes de compensación lado a lado, con 45 variables, para ver al instante el impacto financiero en indicadores, cascadas de ingresos, distribución de pagos y curvas de punto de equilibrio. Todo se comparte con una liga, sin backend.",
    features: [
      "45 variables interactivas (18 por plan y 9 de la red) que recalculan las finanzas en tiempo real",
      "Comparación lado a lado del plan actual y el propuesto, con 6 indicadores y las diferencias en dólares y en porcentaje",
      "Gráficas de cascada de ingresos, distribución de pagos y cruce del punto de equilibrio",
      "Escenario completo en una liga, para revisarlo con tu equipo",
      "Español e inglés, tema claro y oscuro, y 4 escenarios ya configurados",
    ],
    results: [
      "45 variables interactivas que recalculan en menos de un segundo",
      "4 formas de ver los datos: cascada, barras apiladas, líneas con cruce y tabla comparativa",
      "Todo se comparte con una liga: sin backend y sin exponer datos",
    ],
  },
  "ai-portfolio": {
    problem:
      "Mantener un portafolio repartido en decenas de repositorios de GitHub es un problema de gestión de contenido. Las descripciones, las tecnologías y el estado de cada proyecto quedan dispersos entre archivos README y configuraciones, sin un lugar que los reúna. Un sitio de portafolio aparte termina desactualizado frente al trabajo real.",
    solution:
      "Cada repositorio es dueño de su ficha de portafolio: un archivo PORTFOLIO.md en la raíz, con control de versiones y junto al código que describe. Un script en TypeScript obtiene y procesa cada archivo con la API de GitHub, lo valida con un esquema de Zod y genera un solo JSON estático; los errores y avisos se reportan como issues de GitHub sin duplicarse. La búsqueda, los filtros y el orden viven en la URL para poder compartir cada vista, y Next.js sirve páginas estáticas sin llamadas a API en tiempo de ejecución.",
    features: [
      "Más de 35 proyectos reunidos desde repositorios de GitHub en una sola interfaz con filtros",
      "Búsqueda, filtro por categoría y orden en el navegador, todo en una URL para compartir",
      "Sin llamadas a API en tiempo de ejecución: páginas totalmente estáticas",
      "Contenido administrado con archivos PORTFOLIO.md junto al código fuente",
      "Los errores y avisos de la sincronización se reportan como issues de GitHub, sin duplicados y con cierre automático",
      "Vitrina de proyectos destacados en un orden elegido a mano",
      "Modo oscuro que respeta la preferencia del sistema",
    ],
    results: [
      "Más de 35 proyectos por categoría, con búsqueda, filtros y orden al instante",
      "Sin llamadas a API en tiempo de ejecución: páginas totalmente estáticas",
      "Una vitrina de los proyectos más fuertes, con su explicación detallada",
      "Vistas filtradas que puedes guardar o compartir con una liga",
    ],
  },
  "ai-scrabble-practice": {
    problem:
      "Las herramientas para practicar Scrabble son demasiado simples (solo verifican palabras) o demasiado potentes (resuelven el tablero), y ninguna ayuda a mejorar de verdad. Quien juega termina saltando entre sitios para validar, resolver anagramas y descubrir palabras, sin una práctica estructurada.",
    solution:
      "Cinco herramientas comparten un diccionario de 370 mil palabras y una misma interfaz: validador, buscador de palabras, anagramas, Magic Search y el juego de práctica. Así, toda la sesión ocurre en una sola app. Magic Search usa GPT-4o-mini para convertir una búsqueda en lenguaje común en una lista de palabras validadas y con puntaje, y el juego de práctica tiene rondas con tiempo, fichas realistas y pistas con IA cuando las pides. Las claves de acceso se quedan en el servidor, y toda la app está en español e inglés.",
    features: [
      "Diccionario de 370,105 palabras con validación en menos de un milisegundo",
      "Anagramas resueltos en menos de 500 ms con 7 fichas, incluidos los comodines",
      "5 herramientas de práctica en una sola interfaz bilingüe",
      "Búsqueda de palabras en lenguaje natural con IA y práctica con tiempo y pistas",
      "Pruebas de extremo a extremo con Playwright en todas las funciones y los dos idiomas",
    ],
    results: [
      "Cinco herramientas de práctica reunidas en una app, sin saltar de un sitio a otro",
      "Validación en menos de un milisegundo y anagramas en menos de 500 ms",
      "Diccionario en el navegador con 370 mil entradas y búsqueda inmediata",
      "Pruebas de extremo a extremo en funciones, modo oscuro, español e inglés",
    ],
  },
  "marble-does-not-yield": {
    problem:
      "Un texto literario largo y bilingüe necesita un sitio que esté al servicio de la narración y no del framework. Las bibliotecas de traducción completas agregan peso a un sitio de dos idiomas, los servicios de streaming complican una narración en audio opcional, y la accesibilidad se vuelve esencial cuando el texto pide atención sostenida.",
    solution:
      "Una app de Next.js con enfoque estático en la que cada decisión técnica cuida la lectura. Traducción propia, con JSON para las etiquetas y Markdown para la prosa; audio leído por el autor con un solo botón de reproducir y pausar; animaciones guiadas por el scroll que respetan la preferencia de movimiento reducido, y 104 kB de JavaScript en la primera carga gracias a React Server Components.",
    features: [
      "Traducción con arquitectura propia: JSON para etiquetas y Markdown para la prosa, con cambio de idioma sin ningún framework",
      "Narrativa guiada por el scroll, con transiciones de color en varias etapas (3.5 s) que respetan la preferencia de movimiento reducido",
      "Cumplimiento WCAG AAA: contraste adecuado, HTML semántico y soporte de movimiento reducido para un contenido que exige concentración",
      "104 kB de JavaScript en la primera carga, con generación estática y React Server Components",
      "Seis iteraciones de diseño, de un reproductor de audio complejo a un solo botón: una muestra de criterio y mesura",
    ],
    results: [
      "104 kB de JavaScript en la primera carga",
      "Cumplimiento WCAG AAA en los dos idiomas",
      "Seis iteraciones de diseño documentadas de principio a fin",
      "Sitio bilingüe completo sin depender de ningún framework de traducción",
    ],
  },
  "cushlabs-image-portfolio": {
    problem:
      "Compartir una colección de fotos no debería requerir un CMS ni una cuenta en redes sociales. La mayoría de las galerías tienen funciones de sobra o son demasiado básicas para verse profesionales. Esta app ofrece una vitrina privada, minimalista y de alta calidad, en la que subes fotos con solo arrastrarlas, se convierten a WebP, se comparten por WhatsApp y todo se siente como una app nativa.",
    solution:
      "Una galería enfocada en hacer bien cuatro cosas (mostrar, navegar, subir y compartir) y privada gracias a Clerk, con inicio de sesión social y un proceso claro para solicitar acceso. El diseño parte de un fondo oscuro, con animaciones sutiles que dejan las imágenes al frente. Cada foto se convierte a WebP en el servidor con Sharp: un lote de 80 MB en PNG baja a menos de 3 MB sin pérdida visible. Desde la vista ampliada puedes compartir con el menú nativo del celular o por WhatsApp en la computadora.",
    features: [
      "Galería en mosaico y en cuadrícula, con transiciones animadas",
      "Vista a pantalla completa que se recorre con el dedo, el teclado o clics",
      "Arrastra y suelta para subir, con conversión automática a WebP y avance por archivo",
      "Acceso con Clerk y cuentas de Google, Apple o Facebook",
      "Compartir por WhatsApp y con el menú nativo desde la vista ampliada",
      "Se instala como app (PWA) en el celular y en la computadora",
    ],
    results: [
      "La conversión a WebP reduce más de 90% el espacio (de 80 MB a menos de 3 MB)",
      "Inicio de sesión con un toque mediante Google, Apple o Facebook, sin crear otra cuenta",
      "Se instala como app en Android y iOS",
      "Arquitectura limpia, con pocas dependencias y sin base de datos",
    ],
  },
  "ai-filesense-website": {
    problem:
      "Muchos desarrolladores independientes y negocios pequeños publican una app de escritorio y no tienen nada más: nadie los encuentra, nada genera confianza, no hay versión en otro idioma, ni soporte, ni forma de convertir visitas en usuarios. Una liga de descarga sin contexto no convence.",
    solution:
      "Un sitio bilingüe de marketing y soporte con 17 páginas que cubre todo lo que hay entre «hice una app» y «tengo un negocio»: optimizado para buscadores, pensado para convertir, con un sistema de contacto que funciona y un centro de ayuda completo.",
    features: [
      "17 páginas en 7 secciones: el recorrido completo, de la página de inicio a los términos de servicio",
      "Bilingüe desde el primer día (inglés y español de México), con rutas por idioma y alternativas hreflang en el sitemap",
      "Captura de contactos en funcionamiento: Zod, React Hook Form, Server Actions, Resend y protección contra spam",
      "Centro de ayuda completo: guía de inicio, 11 preguntas frecuentes y formulario de contacto validado",
      "SEO de producción: metadatos dinámicos, sitemap automático, tarjetas Open Graph y URL canónicas",
    ],
    results: [
      "17 páginas en 7 secciones que cubren todo el ciclo del producto",
      "Lighthouse: 100 en rendimiento, 100 en buenas prácticas, 92 en SEO y 92 en accesibilidad",
      "FCP de 0.3 s, LCP de 0.4 s y TBT de 0 ms, sin saltos de diseño",
      "Sitemap automático con alternativas hreflang para más de 30 URL por idioma",
    ],
  },
  "ai-stock-alert-website": {
    problem:
      "Los negocios que lanzan software se topan con el mismo obstáculo: el sitio web. Una agencia cobra de $10,000 a más de $50,000 USD y tarda semanas. Las plantillas se ven genéricas. El segundo idioma siempre queda para después, y el SEO, los datos estructurados y la accesibilidad se omiten por completo.",
    solution:
      "Un sitio de marketing bilingüe listo para producción que cubre todo lo que necesita un lanzamiento de SaaS: 9 páginas en 18 rutas por idioma, con SEO, datos estructurados, animaciones, tema claro y oscuro, pruebas de extremo a extremo y despliegue estático en la red de Netlify.",
    features: [
      "9 páginas en 2 idiomas: 18 rutas con URL propia por idioma mediante next-intl",
      "SEO desde el primer día: sitemap dinámico con alternativas hreflang, datos estructurados JSON-LD y metadatos por página",
      "23 pruebas de extremo a extremo con Playwright sobre navegación, cambio de idioma, tema y diseño adaptable",
      "Generación estática: sin costo de servidor, con cargas en menos de un segundo desde la red global de Netlify",
      "Formulario de contacto en funcionamiento (Formspree, react-hook-form y Zod), temas claro y oscuro y animaciones al hacer scroll",
    ],
    results: [
      "9 páginas en 2 idiomas: 18 rutas",
      "23 pruebas de extremo a extremo con Playwright",
      "Totalmente estático: $0 de costo de servidor",
      "Cargas en menos de un segundo desde la CDN",
    ],
  },
  "nextjs-react-agency-starter": {
    problem:
      "La mayoría de las plantillas web se pasan de complejas, con abstracciones impuestas, o se quedan cortas y omiten lo esencial para producción. Los desarrolladores de agencia pierden tiempo rehaciendo lo mismo en cada proyecto: formularios, gestión de contenido, SEO y modo oscuro.",
    solution:
      "Una base de Next.js lista para producción, con un sistema de interfaz unificado, blog y casos de estudio en MDX, y un flujo de contacto completo con validación en Zod y envío de correo con Resend. Clónala, adáptala a la marca y publícala: sin textos de relleno ni pendientes.",
    features: [
      "Sistema de interfaz coherente, con piezas de diseño (Container, Section, Stack) y componentes reutilizables",
      "Contenido en MDX para blog y casos de estudio: agregas un archivo, sin CMS ni base de datos",
      "Flujo de contacto de producción: React Hook Form, validación con Zod, Server Actions y correo con Resend",
      "SEO desde la base: sitemap y robots.txt automáticos, datos estructurados, Open Graph y Twitter Cards",
      "Modo oscuro que recuerda tu elección, accesibilidad WCAG AA y más de 90 puntos en Lighthouse",
    ],
    results: [
      "Más de 90 puntos de rendimiento en Lighthouse desde el inicio",
      "Sin base de datos: el contenido vive en archivos MDX",
      "Formulario de contacto completo, con validación y envío de correo",
    ],
  },
  "biojalisco-pitch": {
    problem:
      "Quienes investigan y conservan la biodiversidad del occidente de México tienen mucho conocimiento científico, pero un alcance limitado: su trabajo cubre una fracción de los más de 80,000 km² de Jalisco. BioJalisco propone cerrar esa brecha con ciencia ciudadana y tecnología, pero la visión necesitaba una presentación convincente para sumar aliados y socios.",
    results: [
      "Presentación completa en español e inglés, en una sola liga fácil de compartir",
      "El identificador de especies permite probar al momento la IA real de GPT-4o Vision",
      "Sitio de alto impacto publicado sin React, sin proceso de compilación y sin CMS",
      "La optimización de imágenes redujo el peso total de 16.8 MB a 1.3 MB (92% menos)",
    ],
  },
  "react-vite-tailwind-base": {
    problem:
      "Empezar un proyecto de React implica 1 o 2 días de configuración que no se cobran (TypeScript, Tailwind, componentes, rutas, revisión de código, formato y alias de rutas) antes de escribir la primera función. La mayoría de las plantillas lo resuelve con una estructura vacía que deja a cada quien adivinando cómo integrar las piezas.",
    results: [
      "De cero a funcionando en menos de 5 minutos, con 3 comandos",
      "Más de 17 componentes accesibles de ShadCN UI ya configurados",
      "1 o 2 días menos de configuración por proyecto",
      "Todas las dependencias fijadas en versiones estables de febrero de 2026",
    ],
  },
  "cushlabs-games": {
    problem:
      "Cada niño quiere «su» versión del juego: uno pide fantasmas, otro ajedrez, y los parientes, doctores. Hacer un juego distinto por tema multiplica los errores y el trabajo de equilibrar la dificultad. CushLabs Games separa la mecánica del aspecto visual, así que todos los temas comparten un mismo motor ya probado, y una base común les da a todos los juegos los mismos menús accesibles, soporte para control y modos para dos jugadores.",
    features: [
      "Diez juegos completos y treinta y seis temas sobre una misma base",
      "Dos jugadores en línea en todos los juegos con un código de cuatro letras, además de teclado, pantalla táctil y control",
      "Unos 20 kB de JavaScript comprimido por página de juego, sin solicitudes a terceros",
      "Política de seguridad de contenido estricta, verificada por una prueba que falla ante cualquier error de consola o de CSP",
    ],
  },
};

/** Returns the es-MX body for a project, or null when it has none. */
export function getEsProjectBody(name: string): EsProjectBody | null {
  return esProjectBodies[name] ?? null;
}
