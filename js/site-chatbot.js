(function () {
  'use strict';

  var DEFAULT =
    'Solo puedo orientarte con lo que aparece en este sitio web de SecureForce (Inicio, Servicios, Nosotros, Blog y Contacto). Para una cotización formal usa la página Contacto, el teléfono o WhatsApp que allí se indican.';

  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/ñ/g, 'n')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function has(t, words) {
    for (var i = 0; i < words.length; i++) {
      if (t.indexOf(words[i]) !== -1) return true;
    }
    return false;
  }

  var RULES = [
    {
      words: ['hola', 'buenos dias', 'buenas tardes', 'buenas noches', 'hey', 'saludos'],
      reply:
        'Hola. Soy el asistente de este sitio: respondo solo con la información publicada en secureforce.mx. Puedes preguntarme por servicios, contacto, certificaciones o cómo navegar las páginas.',
    },
    {
      words: ['gracias', 'muchas gracias'],
      reply: 'De nada. Si necesitas algo más del sitio, escribe otra pregunta.',
    },
    {
      words: ['contacto', 'telefono', 'teléfono', 'whatsapp', 'correo', 'email', 'ubicacion', 'ubicación', 'direccion', 'dirección', 'insurgentes', 'cdmx', 'escribir', 'llamar'],
      reply:
        'En la web figura: teléfono +52 55 1234 5678, correo contacto@secureforce.mx, WhatsApp enlazado desde la cabecera y el pie, y oficina de referencia en Av. Insurgentes Sur 1234, CDMX. La sección detallada está en la página «Contacto» (contacto.html).',
    },
    {
      words: ['cotizacion', 'cotización', 'cotizar', 'presupuesto', 'precio', 'precios', 'costo', 'costos', 'tarifa', 'cuanto cuesta', 'cuánto cuesta'],
      reply:
        'El sitio indica que el costo depende de guardias, turnos, zona y riesgo, y que SecureForce cotiza tras visita técnica; no hay tarifa única publicada. Para avanzar, usa el formulario o datos de la página Contacto.',
    },
    {
      words: ['vigilancia', 'guardias', 'custodia', 'vigilante'],
      reply:
        '«Servicios» describe vigilancia presencial con guardias certificados, supervisión y enlaces a cotización. Es el primer bloque de servicios en servicios.html.',
    },
    {
      words: ['cctv', 'camara', 'cámara', 'videovigilancia', 'monitoreo'],
      reply:
        'Hay un apartado de CCTV y videovigilancia en la página Servicios, con enfoque en monitoreo y fachadas/entornos urbanos. Revísalo en servicios.html.',
    },
    {
      words: ['escolta', 'ejecutiv', 'proteccion personal', 'protección personal', 'convoy'],
      reply:
        'La escolta ejecutiva se describe en Servicios: rutas, comunicación con centro de control y protocolos en sedes. Más detalle en servicios.html y artículos relacionados en el Blog.',
    },
    {
      words: ['perimetro', 'perímetro', 'malla', 'cerca', 'acceso vehicular'],
      reply:
        'Seguridad perimetral (cercas, mallas, control de accesos) está en la página Servicios, sección correspondiente.',
    },
    {
      words: ['emergencia', 'ambulancia', 'unidad movil', 'móvil', 'alarma', 'panico', 'pánico'],
      reply:
        'En Servicios se explica la respuesta a emergencias con unidades desde centros de control; en las preguntas frecuentes del mismo sitio se menciona un tiempo orientativo de salida de unidad móvil cuando la alerta está validada. Comprueba el texto exacto en servicios.html.',
    },
    {
      words: ['consultoria', 'consultoría', 'riesgo', 'riesgos', 'vulnerabilidad', 'diagnostico', 'diagnóstico'],
      reply:
        'La consultoría de riesgos (diagnóstico, roadmap, taller ejecutivo) está descrita al final de los servicios en servicios.html.',
    },
    {
      words: ['servicio', 'servicios', 'que ofrecen', 'qué ofrecen', 'ofrecen'],
      reply:
        'Las seis líneas del sitio son: vigilancia, CCTV, escolta ejecutiva, seguridad perimetral, respuesta a emergencias y consultoría de riesgos. Están desarrolladas en servicios.html.',
    },
    {
      words: ['iso', 'certificacion', 'certificación', 'staspe', 'primeros auxilios'],
      reply:
        'El sitio menciona certificación ISO 9001, registro ante la STASPE y capacitación en primeros auxilios (por ejemplo en Nosotros y en metadatos del inicio).',
    },
    {
      words: ['historia', 'fundacion', 'fundación', '2009', 'anos', 'años', 'experiencia', 'quienes son', 'quiénes son', 'nosotros'],
      reply:
        'En «Nosotros» se indica trayectoria desde 2009, cultura operativa y métricas publicadas en la web (empleados, clientes, ciudades). Abre nosotros.html.',
    },
    {
      words: ['ciudad', 'ciudades', 'cobertura', 'donde operan', 'dónde operan', 'mexico', 'méxico'],
      reply:
        'La web indica operación en 28 ciudades de México, citando entre ellas CDMX, Guadalajara, Monterrey, Puebla y Querétaro (texto tipo llms / pie de sitio).',
    },
    {
      words: ['empleados', 'personal', 'guardias', '1200', 'clientes', '500'],
      reply:
        'Los textos del sitio citan cifras orientativas: más de 1.200 guardias certificados y más de 500 clientes corporativos activos (revisa la página de inicio y Nosotros).',
    },
    {
      words: ['blog', 'articulo', 'artículo', 'nota', 'notas'],
      reply:
        'El Blog recoge artículos temáticos sobre seguridad privada en México. La lista y extractos están en blog.html.',
    },
    {
      words: ['pagina', 'página', 'paginas', 'páginas', 'seccion', 'sección', 'menu', 'menú', 'navegar', 'enlace'],
      reply:
        'Este sitio tiene cinco páginas principales enlazadas en el menú: Inicio (index.html), Servicios, Nosotros, Blog y Contacto.',
    },
    {
      words: ['que es secureforce', 'qué es secureforce', 'secureforce', 'quien es secureforce', 'quién es secureforce'],
      reply:
        'SecureForce se presenta como empresa mexicana de seguridad privada con operación nacional y servicios corporativos. El resumen comercial está en index.html.',
    },
    {
      words: ['clima', 'futbol', 'fútbol', 'politica', 'política', 'bitcoin', 'código', 'codigo', 'programar', 'receta'],
      reply: DEFAULT,
    },
  ];

  function replyFor(userText) {
    var t = normalize(userText);
    if (!t) return 'Escribe una pregunta sobre el contenido del sitio (por ejemplo: servicios, contacto o blog).';
    var j;
    for (j = 0; j < RULES.length; j++) {
      if (has(t, RULES[j].words)) return RULES[j].reply;
    }
    return DEFAULT;
  }

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) {
      var k;
      for (k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
      }
    }
    return e;
  }

  function mount() {
    if (document.getElementById('site-chatbot-widget')) return;

    if (!document.getElementById('site-chatbot-layout-css')) {
      var css = document.createElement('style');
      css.id = 'site-chatbot-layout-css';
      css.textContent =
        '#site-chatbot-widget.site-chatbot-widget{' +
        'position:fixed;' +
        'z-index:60;' +
        'font-family:inherit;' +
        /* Encima del FAB de WhatsApp (w-14/h-14 = 3.5rem): mismos breakpoints que en HTML */
        'bottom:calc(5rem + 3.5rem + 0.75rem + env(safe-area-inset-bottom,0px));' +
        'right:calc(1rem + env(safe-area-inset-right,0px));' +
        '}' +
        '@media (min-width:768px){' +
        '#site-chatbot-widget.site-chatbot-widget{' +
        'bottom:calc(1.5rem + 3.5rem + 0.75rem + env(safe-area-inset-bottom,0px));' +
        'right:calc(1.5rem + env(safe-area-inset-right,0px));' +
        '}' +
        '}';
      document.head.appendChild(css);
    }

    var wrap = el('div', 'site-chatbot-widget', { id: 'site-chatbot-widget', lang: 'es-MX' });

    var toggle = el(
      'button',
      'flex items-center justify-center w-14 h-14 rounded-full border-2 border-gold bg-black/90 text-gold shadow-lg hover:bg-gold hover:text-black transition-colors focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-black',
      { type: 'button', 'aria-expanded': 'false', 'aria-controls': 'site-chatbot-panel', title: 'Ayuda sobre el sitio' }
    );
    toggle.innerHTML =
      '<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>';

    var panel = el(
      'div',
      'hidden flex flex-col w-[min(100vw-2rem,22rem)] max-h-[min(70vh,28rem)] rounded-xl border border-white/15 bg-dark-2/95 backdrop-blur-xl shadow-2xl overflow-hidden',
      { id: 'site-chatbot-panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'site-chatbot-title' }
    );
    panel.style.marginBottom = '0.75rem';

    var head = el('div', 'flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-black/40');
    var title = el('h2', 'font-display text-lg tracking-wide text-white', { id: 'site-chatbot-title' });
    title.textContent = 'Ayuda del sitio';
    var sub = el('p', 'text-[10px] text-white/45 uppercase tracking-widest mt-0.5');
    sub.textContent = 'Solo información publicada aquí';
    var titleCol = el('div', '');
    titleCol.appendChild(title);
    titleCol.appendChild(sub);
    var closeBtn = el(
      'button',
      'text-white/50 hover:text-gold p-1 rounded transition-colors text-xl leading-none',
      { type: 'button', 'aria-label': 'Cerrar chat' }
    );
    closeBtn.innerHTML = '&times;';
    head.appendChild(titleCol);
    head.appendChild(closeBtn);

    var log = el('div', 'flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm min-h-[12rem]');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');

    function addBubble(text, who) {
      var row = el('div', who === 'user' ? 'flex justify-end' : 'flex justify-start');
      var b = el(
        'div',
        who === 'user'
          ? 'max-w-[92%] rounded-2xl rounded-br-md bg-gold/20 text-white/95 px-3 py-2 border border-gold/30'
          : 'max-w-[92%] rounded-2xl rounded-bl-md bg-white/5 text-white/85 px-3 py-2 border border-white/10'
      );
      b.textContent = text;
      row.appendChild(b);
      log.appendChild(row);
      log.scrollTop = log.scrollHeight;
    }

    addBubble(
      'Hola. Pregúntame sobre el contenido de este sitio: servicios, contacto, blog y el resto de secciones publicadas aquí.',
      'bot'
    );

    var chips = el('div', 'flex flex-wrap gap-2 px-4 pb-2');
    var suggestions = ['Servicios', 'Contacto y teléfono', 'Blog', 'Certificaciones'];
    suggestions.forEach(function (label) {
      var c = el(
        'button',
        'text-xs px-2.5 py-1 rounded-full border border-white/15 text-white/70 hover:border-gold/50 hover:text-gold transition-colors',
        { type: 'button' }
      );
      c.textContent = label;
      c.addEventListener('click', function () {
        input.value = label;
        send();
      });
      chips.appendChild(c);
    });

    var form = el('form', 'flex gap-2 p-3 border-t border-white/10 bg-black/30');
    var input = el('input', 'flex-1 min-w-0 bg-white/5 border border-white/15 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-1 focus:ring-gold');
    input.setAttribute('type', 'text');
    input.setAttribute('maxlength', '240');
    input.setAttribute('placeholder', 'Pregunta sobre el sitio…');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-label', 'Tu pregunta');
    var sendBtn = el(
      'button',
      'shrink-0 border border-gold text-gold text-sm px-3 py-2 rounded-lg hover:bg-gold hover:text-black transition-colors',
      { type: 'submit' }
    );
    sendBtn.textContent = 'Enviar';
    form.appendChild(input);
    form.appendChild(sendBtn);

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(chips);
    panel.appendChild(form);

    wrap.appendChild(panel);
    wrap.appendChild(toggle);
    document.body.appendChild(wrap);

    var open = false;
    function setOpen(v) {
      open = v;
      panel.classList.toggle('hidden', !v);
      toggle.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) {
        setTimeout(function () {
          input.focus();
        }, 0);
      } else input.blur();
    }

    function send() {
      var raw = input.value;
      var q = raw.trim();
      if (!q) return;
      input.value = '';
      addBubble(q, 'user');
      addBubble(replyFor(q), 'bot');
    }

    toggle.addEventListener('click', function () {
      setOpen(!open);
    });
    closeBtn.addEventListener('click', function () {
      setOpen(false);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      send();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
