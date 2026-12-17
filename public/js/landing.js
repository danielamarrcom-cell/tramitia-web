// Interacciones de la portada: caso paso a paso, etapas, figuras de «la necesidad», temas y barra inferior.
// Todo ocurre en el navegador; no envía nada a ningún servidor.
(function () {
  'use strict';
  var EN = document.documentElement.lang.indexOf('en') === 0;
  var TXT = {
    es: {
      noSolved: 'No se solucionó', solvedHere: 'Se solucionó aquí', here: 'Usted está aquí', notNeeded: 'No hizo falta', onlyIf: 'Solo si lo anterior no funciona',
      doneOnTime: 'La EPS cumplió a tiempo. No hizo falta ningún reclamo.', doneAt: function (n) { return 'Se solucionó en el paso ' + n + '. No hizo falta seguir.'; },
      next: 'Siguiente →', lastBtn: 'Así ayuda Tramitia →',
      story: [
        { n: 1.5, color: '#0a75b6', answer: '7,9 millones tienen 60 años o más.', detail: 'Son el 15 % del país.', src: 'Cada figura es uno de cada diez colombianos. DANE.' },
        { n: 7.4, color: '#0a7d69', answer: '7 de cada 10 habían ido a un servicio de salud en el último mes.', detail: 'El 85 % vive con más de una condición crónica. Por alguien de 75, el sistema paga casi 5 veces más que por un adulto joven.', src: 'Personas de 60+: encuesta SABE, Minsalud, 2015. Pago por persona: UPC 2026.' },
        { n: 3.7, color: '#8a5a00', answer: 'Casi 4 de cada 10 no usan internet.', detail: 'Y las EPS y las IPS ya atienden por apps y web. Para una cita en línea le pueden pedir:', src: 'Personas de 55 años o más. DANE, 2025. La lista es un ejemplo.', chips: true },
        { answer: 'Quien más necesita la salud es quien menos puede pedirla sin ayuda.', detail: 'Cuando nada funciona, queda la tutela.', src: 'Tutelas de 2025, de todas las edades. Defensoría del Pueblo.' }
      ],
      temas: {
        salud: ['Salud', 'Citas, medicamentos, autorizaciones, reclamos, quejas y tutelas.'],
        pension: ['Pensión', 'Historia laboral, solicitud de pensión y reclamos a su fondo.'],
        subsidios: ['Subsidios', 'Ayudas para personas mayores, Sisbén y reclamos sobre pagos.'],
        documentos: ['Documentos', 'Duplicado de la cédula, pasaporte y registro civil.'],
        servicios: ['Servicios públicos', 'Reclamos por facturas de agua, luz y gas.'],
        bancos: ['Bancos', 'Cobros no reconocidos y quejas ante la Superfinanciera.'],
        impuestos: ['Impuestos', 'RUT y declaración de renta, sin enredos.'],
        transito: ['Tránsito', 'Licencia de conducción, comparendos y certificados.']
      },
      entrar: function (tema, lista) { return 'Para <b>' + tema.toLowerCase() + '</b> hoy tendría que entrar a: <b>' + lista + '</b>.'; },
      empezar: 'Empezar ahora →', pronto: 'Pronto en Tramitia',
      partes: [['story', 'La historia'], ['one', 'El problema'], ['need', 'La necesidad'], ['maze', 'Un caso'], ['today', 'Lo que ya funciona'], ['roadmap', 'Hacia dónde va'], ['offline', 'Sin tecnología'], ['trust', 'Confianza'], ['fellowship', 'Lo que sigue'], ['who', 'Quién está detrás']],
      sigue: 'Sigue: ', arriba: '↑ Volver arriba'
    },
    en: {
      noSolved: 'Not solved', solvedHere: 'Solved here', here: 'You are here', notNeeded: 'Not needed', onlyIf: 'Only if the previous step fails',
      doneOnTime: 'The EPS delivered on time. No claim was needed.', doneAt: function (n) { return 'Solved at step ' + n + '. No need to go further.'; },
      next: 'Next →', lastBtn: 'See how Tramitia helps →',
      story: [
        { n: 1.5, color: '#0a75b6', answer: '7.9 million people are 60 or older.', detail: 'That is 15% of the country.', src: 'Each figure is one in ten Colombians. DANE.' },
        { n: 7.4, color: '#0a7d69', answer: '7 in 10 had used a health service in the last month.', detail: '85% live with more than one chronic condition. For someone aged 75, the system pays almost 5 times more than for a young adult.', src: 'People 60+: SABE survey, Ministry of Health, 2015. Payment per person: UPC 2026.' },
        { n: 3.7, color: '#8a5a00', answer: 'Almost 4 in 10 do not use the internet.', detail: 'And EPS and IPS already serve people by app and web. To book an online appointment they may ask for:', src: 'People aged 55 or older. DANE, 2025. The list is an example.', chips: true },
        { answer: 'Those who need health care most are those who can least ask for it without help.', detail: 'When nothing works, there is the tutela.', src: 'Tutelas in 2025, all ages. Defensoría del Pueblo.' }
      ],
      temas: {
        salud: ['Health', 'Appointments, medicines, authorizations, claims, complaints and tutelas.'],
        pension: ['Pensions', 'Work history, pension applications and claims to your fund.'],
        subsidios: ['Subsidies', 'Benefits for older people, Sisbén and payment claims.'],
        documentos: ['Documents', 'ID card duplicate, passport and civil registry.'],
        servicios: ['Utilities', 'Claims about water, power and gas bills.'],
        bancos: ['Banks', 'Unrecognized charges and complaints to the banking regulator.'],
        impuestos: ['Taxes', 'RUT and income tax return, without the tangle.'],
        transito: ['Traffic', 'Driver\'s license, fines and certificates.']
      },
      entrar: function (tema, lista) { return 'For <b>' + tema.toLowerCase() + '</b> today you would have to log in to: <b>' + lista + '</b>.'; },
      empezar: 'Start now →', pronto: 'Soon on Tramitia',
      partes: [['story', 'The story'], ['one', 'The problem'], ['need', 'The need'], ['maze', 'A case'], ['today', 'What works today'], ['roadmap', 'Where it goes'], ['offline', 'Without technology'], ['trust', 'Trust'], ['fellowship', 'What comes next'], ['who', 'Who is behind it']],
      sigue: 'Next: ', arriba: '↑ Back to top'
    }
  };
  var T = TXT[EN ? 'en' : 'es'] || TXT.es;
  var $ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var byId = function (id) { return document.getElementById(id); };
  function choose(buttons, panels, i) {
    buttons.forEach(function (b, n) { b.setAttribute('aria-pressed', String(n === i)); });
    panels.forEach(function (p, n) { p.hidden = n !== i; });
  }

  // Caso paso a paso
  var items = $('.route li'), done = byId('done'), back = byId('back'), restart = byId('restart');
  if (items.length) {
    var current = 0, solved = false;
    var render = function (move) {
      items.forEach(function (li, i) {
        var failed = i < current, here = i === current;
        li.className = failed ? 'failed' : here ? (solved ? 'solved' : 'current') : 'todo';
        li.querySelector('.dot').textContent = failed ? '✕' : here && solved ? '✓' : i + 1;
        li.querySelector('.state').textContent = failed ? T.noSolved : here ? (solved ? T.solvedHere : T.here) : (solved ? T.notNeeded : T.onlyIf);
        li.querySelector('.body').hidden = !(here && !solved);
      });
      done.hidden = !solved;
      byId('donetext').textContent = current === 0 ? T.doneOnTime : T.doneAt(current + 1);
      back.hidden = restart.hidden = current === 0 && !solved;
      if (move) (solved ? done : items[current]).scrollIntoView({ block: solved ? 'center' : 'start' });
    };
    $('[data-answer]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.answer === 'yes') solved = true; else current++;
        render(true);
      });
    });
    back.addEventListener('click', function () { if (solved) solved = false; else current--; render(true); });
    restart.addEventListener('click', function () { current = 0; solved = false; render(true); });
    render(false);
  }

  // Etapas, trimestres y formas de hacerlo
  [['[data-stage]', '[data-stagepanel]'], ['[data-q]', '[data-qpanel]'], ['[data-modo]', '[data-modopanel]']].forEach(function (par) {
    var b = $(par[0]), p = $(par[1]);
    b.forEach(function (el, i) { el.addEventListener('click', function () { choose(b, p, i); }); });
  });

  // Figuras de «la necesidad»
  var people = byId('people');
  if (people) {
    var shape = '<circle cx="20" cy="12" r="10"/><path d="M4 66V40c0-10 7-15 16-15s16 5 16 15v26h-9V48h-2v18H15V48h-2v18z"/>';
    people.innerHTML = Array.from({ length: 10 }, function (_, i) {
      return '<svg viewBox="0 0 40 68"><linearGradient id="g' + i + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="0"><stop/><stop stop-color="#d5dee8"/></linearGradient><g fill="url(#g' + i + ')">' + shape + '</g></svg>';
    }).join('');
    byId('cuatro').innerHTML = Array.from({ length: 4 }, function (_, i) {
      return '<svg viewBox="0 0 40 68" fill="' + (i ? '#d5dee8' : '#0a75b6') + '">' + shape + '</svg>';
    }).join('');
    var story = T.story, more = byId('more'), qs = $('[data-q4]'), at = 0;
    var show = function (i) {
      at = i;
      var s = story[i], last = i === story.length - 1;
      qs.forEach(function (b, n) { b.setAttribute('aria-pressed', String(n === i)); });
      people.hidden = last;
      byId('bignum').hidden = !last;
      byId('chips').hidden = !s.chips;
      byId('futuro').hidden = i !== 0;
      if (!last) {
        people.querySelectorAll('svg').forEach(function (svg, n) {
          var part = Math.max(0, Math.min(1, s.n - n));
          var cut = part === 0 ? 0 : part === 1 ? 1 : (4 + 32 * part) / 40;
          var stops = svg.querySelectorAll('stop');
          stops.forEach(function (st) { st.setAttribute('offset', cut); });
          stops[0].setAttribute('stop-color', s.color);
        });
        people.setAttribute('aria-label', s.answer);
      }
      ['answer', 'detail', 'src'].forEach(function (k) { byId(k).textContent = s[k]; });
      more.textContent = last ? T.lastBtn : T.next;
    };
    qs.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    more.addEventListener('click', function () {
      if (at === story.length - 1) byId('today').scrollIntoView(); else show(at + 1);
    });
    show(0);
  }

  // La luz de cada tarjeta sigue al cursor
  $('.landing .hero .opciones a, .landing .luz, .landing .toca').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Un solo lugar
  var entrar = byId('entrar'), detalle = byId('detalle');
  if (entrar && detalle) {
    var tema = function (k) {
      $('[data-cat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === k)); });
      var suyos = $('[data-de]').filter(function (li) { var s = li.dataset.de === k; li.classList.toggle('on', s); li.classList.toggle('off', !s); return s; });
      entrar.innerHTML = T.entrar(T.temas[k][0], suyos.map(function (li) { return li.textContent; }).join(', '));
      detalle.innerHTML = '<b>' + T.temas[k][0] + '</b><p>' + T.temas[k][1] + '</p>' +
        (k === 'salud' ? '<a class="btn primary" href="/salud/">' + T.empezar + '</a>' : '<span class="tag plan">' + T.pronto + '</span>');
    };
    $('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { tema(b.dataset.cat); }); });
    tema('salud');
  }

  // Avance y siguiente parte
  var barra = byId('barra'), siguiente = byId('siguiente'), avance = byId('avance'), video = document.querySelector('.videobox--historia'), historia = byId('story');
  if (barra && siguiente && avance && video && historia) {
    var destino = 'story';
    var seguir = function () {
      var tope = document.documentElement.scrollHeight - innerHeight;
      avance.style.width = (tope ? Math.min(100, scrollY / tope * 100) : 0) + '%';
      var v = video.getBoundingClientRect();
      var viendo = Math.min(v.bottom, innerHeight) - Math.max(v.top, 0) > v.height * 0.5;
      barra.hidden = viendo || historia.getBoundingClientRect().top > innerHeight * 0.6 || document.querySelector('.pie') && document.querySelector('.pie').getBoundingClientRect().top < innerHeight * 0.5;
      var s = T.partes.filter(function (p) { var e = byId(p[0]); return e && e.getBoundingClientRect().top > 120; })[0];
      destino = s ? s[0] : '';
      siguiente.textContent = s ? T.sigue + s[1] + ' ↓' : T.arriba;
    };
    siguiente.addEventListener('click', function () { if (destino) byId(destino).scrollIntoView(); else scrollTo(0, 0); });
    addEventListener('scroll', seguir, { passive: true });
    addEventListener('resize', seguir);
    seguir();
  }
})();
