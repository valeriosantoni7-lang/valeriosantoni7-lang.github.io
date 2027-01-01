/* Il regalo a chi sta per uscire (31/12/2026, Valerio: "un pop up se qualcuno prova ad uscire… come regalo").
   Una scheda piccola in basso, mai a tutta pagina, mai sul tasto indietro (regole di Google sui pop-up).
   La carica script.js dopo qualche secondo, una volta ogni 60 giorni per persona, mai a chi ha già la guida.
   Prova a mano: aggiungere ?regalo=guida oppure ?regalo=riga all'indirizzo. */
(function () {
  'use strict';
  var prova = (location.search.match(/[?&]regalo=(guida|riga)/) || [])[1];
  var robots = document.querySelector('meta[name="robots"]');
  if (!prova && robots && /noindex/.test(robots.content)) return;

  var path = location.pathname, en = document.documentElement.lang === 'en';
  // Chi guarda il CV o i servizi: una riga riscritta. Tutti gli altri: la guida, nella lingua del sito.
  var suCV = /^\/negozio\/(cv-pack|revisione-cv|esempio-revisione|call)|curriculum|colloquio|lettera|generatore-prompt-cv|^\/prompt\//.test(path);
  function quale() { en = document.documentElement.lang === 'en'; return prova || (suCV ? 'riga' : 'guida'); }

  var T = {
    it: {
      chiudi: 'Chiudi', no: 'No, grazie',
      gTit: 'Portati via <em>la guida</em>', gTxt: '16 pagine: permessi, dove cercare, CV, stipendi e netto 2027. Gratis, ti arriva per email.',
      gLab: 'La tua email', gPh: 'nome@email.com', gBtn: 'Mandamela',
      gPic: 'Poi qualche email con strumenti gratuiti e al massimo una newsletter al mese. Ti cancelli con un clic. Confermi di avere almeno 16 anni. <a href="/privacy">Privacy</a>.',
      gErr: 'Controlla l\'indirizzo email e riprova, oppure scrivimi a <a href="mailto:ciao@valerioswiss.com?subject=Guida%20gratuita">ciao@valerioswiss.com</a>.',
      rTit: 'Una riga del tuo CV, <em>riscritta gratis</em>',
      rPrima: 'Mi occupo dell\'analisi dei dati di vendita e della creazione di report', rDopo: 'Ho costruito in Power BI 4 dashboard, usate da vendite e logistica',
      rLab: 'La riga del tuo CV che ti convince meno', rPh: 'Incolla qui la riga che ti convince meno', rBtn: 'Mandala a Valerio',
      rPic: 'Si apre la tua email, già scritta. Ti rispondo io. Niente nomi di clienti o colleghi. <a href="/privacy">Privacy</a>.',
      rVuoto: 'Incolla prima una riga del tuo CV.',
      rFatto: 'La tua email è pronta: manca solo Invia. Se non si è aperta, scrivimi a <a href="mailto:ciao@valerioswiss.com">ciao@valerioswiss.com</a>.',
      ogg: 'Una riga del mio CV', corpo: 'Ciao Valerio,\n\nquesta è la riga:\n\n', coda: '\n\nIl ruolo a cui punto:\n'
    },
    en: {
      chiudi: 'Close', no: 'No, thanks',
      gTit: 'Take <em>the guide</em> with you', gTxt: '16 pages: permits, where to look, CV, salaries and 2027 net pay. Free, by email.',
      gLab: 'Your email', gPh: 'name@email.com', gBtn: 'Send it to me',
      gPic: 'Then a few emails with free tools and at most one newsletter a month. Unsubscribe with one click. You confirm you are at least 16. <a href="/privacy">Privacy</a>.',
      gErr: 'Check your email address and try again, or write to me at <a href="mailto:ciao@valerioswiss.com?subject=Free%20guide">ciao@valerioswiss.com</a>.',
      rTit: 'One line of your CV, <em>rewritten for free</em>',
      rPrima: 'I am responsible for analysing sales data and creating reports', rDopo: 'Built 4 dashboards in Power BI, used by sales and logistics',
      rLab: 'The line of your CV you like least', rPh: 'Paste the line you like least', rBtn: 'Send it to Valerio',
      rPic: 'Your email opens, already written. I reply myself. No names of clients or colleagues. <a href="/privacy">Privacy</a>.',
      rVuoto: 'Paste a line of your CV first.',
      rFatto: 'Your email is ready: just press Send. If it did not open, write to me at <a href="mailto:ciao@valerioswiss.com">ciao@valerioswiss.com</a>.',
      ogg: 'One line of my CV', corpo: 'Hi Valerio,\n\nthis is the line:\n\n', coda: '\n\nThe role I am aiming for:\n'
    }
  };
  var ML = { it: 'https://assets.mailerlite.com/jsonp/2683285/forms/200487535580809020/subscribe', en: 'https://assets.mailerlite.com/jsonp/2683285/forms/208479576933795149/subscribe' }; // gli stessi moduli di /negozio/guida
  var box = null, visto = false, tornaA = null;

  function segna(giorni) { try { localStorage.setItem('regaloFino', String(Date.now() + giorni * 864e5)); } catch (e) {} }

  function chiudi() {
    if (!box) return;
    var b = box; box = null;
    document.removeEventListener('keydown', tasto);
    document.removeEventListener('langchange', lingua);
    b.classList.remove('su');
    setTimeout(function () { b.remove(); }, 200);
    if (tornaA && b.contains(document.activeElement)) tornaA.focus({ preventScroll: true });
  }
  function tasto(e) { if (e.key === 'Escape') chiudi(); }
  function lingua() { if (box) disegna(box); }

  function disegna(b) {
    var q = quale(), t = T[en ? 'en' : 'it'];
    b.className = 'regalo regalo-' + q + (b.classList.contains('su') ? ' su' : '');
    b.innerHTML =
      '<button type="button" class="rg-x" aria-label="' + t.chiudi + '">×</button>' +
      (q === 'guida'
        ? '<img class="rg-foto" src="/assets/products/guida-regalo.webp" width="96" height="128" alt=""/>' +
          '<div class="rg-t"><h2 id="rg-tit">' + t.gTit + '</h2><p>' + t.gTxt + '</p></div>' +
          '<form novalidate><label class="rg-lab" for="rg-c">' + t.gLab + '</label>' +
          '<div class="rg-riga"><input type="email" id="rg-c" name="email" autocomplete="email" required placeholder="' + t.gPh + '"/><button type="submit">' + t.gBtn + '</button></div>'
        : '<div class="rg-t"><h2 id="rg-tit">' + t.rTit + '</h2><p class="rg-prima"><s>' + t.rPrima + '</s></p><p class="rg-dopo">' + t.rDopo + '</p></div>' +
          '<form novalidate><label class="rg-lab" for="rg-c">' + t.rLab + '</label>' +
          '<textarea id="rg-c" rows="2" maxlength="600" placeholder="' + t.rPh + '"></textarea><button type="submit">' + t.rBtn + '</button>') +
      '<p class="rg-msg" role="alert" hidden></p><p class="rg-pic">' + (q === 'guida' ? t.gPic : t.rPic) + '</p></form>';
    b.querySelector('.rg-x').addEventListener('click', chiudi);
    b.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); (q === 'guida' ? guida : riga)(b, t); });
  }

  function avviso(b, html) { var m = b.querySelector('.rg-msg'); m.innerHTML = html; m.hidden = false; }

  function guida(b, t) {
    var c = b.querySelector('#rg-c'), btn = b.querySelector('form button');
    if (!c.value || !c.checkValidity()) { avviso(b, t.gErr); c.focus(); return; }
    var d = new FormData();
    d.append('fields[email]', c.value.trim()); d.append('ml-submit', '1'); d.append('anticsrf', 'true');
    btn.disabled = true;
    fetch(ML[en ? 'en' : 'it'], { method: 'POST', body: d }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.success) throw new Error('ml');
      segna(3650);
      location.href = '/negozio/grazie-guida?da=regalo';
    }).catch(function () { btn.disabled = false; avviso(b, t.gErr); });
  }

  function riga(b, t) {
    var c = b.querySelector('#rg-c'), v = c.value.trim();
    if (!v) { avviso(b, t.rVuoto); c.focus(); return; }
    segna(365);
    avviso(b, t.rFatto);
    location.href = 'mailto:ciao@valerioswiss.com?subject=' + encodeURIComponent(t.ogg) + '&body=' + encodeURIComponent(t.corpo + v + t.coda);
  }

  // La stessa cosa già sotto gli occhi, un campo in uso o il menu aperto: meglio stare zitti
  function occupato() {
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName)) return true;
    if (document.querySelector('dialog[open]')) return true;
    if (document.body.classList.contains('menu-open') || document.getElementById('lang-notice')) return true;
    return Array.prototype.some.call(document.querySelectorAll('form.gf, .cal-embed, #cal-embed'), function (f) {
      var r = f.getBoundingClientRect(); return r.height > 0 && r.top < innerHeight && r.bottom > 0;
    });
  }

  function mostra() {
    if (visto || (!prova && occupato())) return;
    visto = true;
    if (!prova) segna(60);
    tornaA = document.activeElement;
    box = document.createElement('aside');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'false');
    box.setAttribute('aria-labelledby', 'rg-tit');
    disegna(box);
    document.body.appendChild(box);
    document.addEventListener('keydown', tasto);
    document.addEventListener('langchange', lingua);
    box.getBoundingClientRect();
    box.classList.add('su');
  }

  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/regalo.css?v=1';
  css.onload = function () {
    if (prova) { mostra(); return; }
    var inizio = Date.now(), fondo = 0;
    function letto() { return (scrollY + innerHeight) / document.documentElement.scrollHeight; }
    // Computer: il cursore esce dall'alto, verso le schede o la barra dell'indirizzo
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.addEventListener('mouseout', function (e) {
        if (!e.relatedTarget && e.clientY <= 0 && Date.now() - inizio > 5000) mostra();
      });
    }
    // Telefono: dopo aver letto almeno un terzo, risale in fretta (è il gesto per tornare alla barra del browser)
    else {
      var da = scrollY, quando = Date.now(), prima = da, ultimo = quando;
      addEventListener('scroll', function () {
        var y = scrollY, ora = Date.now();
        fondo = Math.max(fondo, letto());
        if (y >= prima || ora - ultimo > 300) { da = prima = y; quando = ultimo = ora; return; } // scende, o si era fermato: si riparte da qui
        prima = y; ultimo = ora;
        var su = da - y;
        if (su > innerHeight * .6 && su / (ora - quando + 1) > .9 && fondo > .33 && ora - inizio > 5000) mostra();
      }, { passive: true });
    }
  };
  document.head.appendChild(css);
})();
