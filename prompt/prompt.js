/* Libreria di prompt: filtro del catalogo, testo che si compila, pulsante copia. Niente dati inviati. */
(function () {
  var EN = function () { return document.documentElement.dataset.lang === 'en'; };
  var $ = function (id) { return document.getElementById(id); };

  /* Catalogo: una pillola attiva alla volta, categoria nell'indirizzo (?cat=) */
  var box = $('cat-filter');
  if (box) {
    var pills = [].slice.call(box.querySelectorAll('.cat-pill'));
    var cards = [].slice.call(document.querySelectorAll('.pl-grid .pc'));
    var keys = pills.map(function (p) { return p.dataset.filter; });
    var show = function (cat, dillo) {
      if (keys.indexOf(cat) < 0) cat = 'tutti';
      var n = 0;
      cards.forEach(function (c) { var on = cat === 'tutti' || c.dataset.cat === cat; c.hidden = !on; if (on) n++; });
      pills.forEach(function (p) { p.setAttribute('aria-pressed', String(p.dataset.filter === cat)); });
      if (dillo) $('cat-status').textContent = n + ' prompt' + (EN() && n !== 1 ? 's' : '');
      return cat;
    };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.cat-pill');
      if (!b) return;
      var cat = show(b.dataset.filter, true);
      try {
        var u = new URL(location.href);
        if (cat === 'tutti') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (err) {}
    });
    var start = 'tutti';
    try { start = new URLSearchParams(location.search).get('cat') || 'tutti'; } catch (err) {}
    show(start, false);
    box.hidden = false;

    /* Frase in alto: tre cambi e si ferma, meno di 5 secondi */
    var giri = {
      it: [['Germania', 'Paesi Bassi', 'iniziare con l\'inglese'], ['Spagna', 'Irlanda', 'un affitto sostenibile'], ['Francia', 'Svizzera', 'il mio titolo di studio'], ['Germania', 'Paesi Bassi', 'iniziare con l\'inglese']],
      en: [['Germany', 'the Netherlands', 'starting in English'], ['Spain', 'Ireland', 'an affordable rent'], ['France', 'Switzerland', 'my degree'], ['Germany', 'the Netherlands', 'starting in English']]
    };
    var slot = [].slice.call(document.querySelectorAll('[data-giro]'));
    var passo = 0;
    var scrivi = function () { var g = giri[EN() ? 'en' : 'it'][passo]; slot.forEach(function (s, i) { s.textContent = g[i]; }); };
    document.addEventListener('langchange', scrivi);
    scrivi();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var t = setInterval(function () {
        if (passo >= 3) { clearInterval(t); return; }
        slot.forEach(function (s) { s.classList.add('via'); });
        setTimeout(function () { passo++; scrivi(); slot.forEach(function (s) { s.classList.remove('via'); }); }, 170);
      }, 1500);
    }
  }

  /* Pagina di un prompt */
  var dati = $('dati-prompt');
  if (!dati) return;
  var P = JSON.parse(dati.textContent);
  var foglio = $('foglio'), copia = $('copia'), campi = [].slice.call(document.querySelectorAll('[data-k]'));
  var pezzi = function () {
    var en = EN();
    return (en ? P.en : P.it).split(/(\{\w+\})/).map(function (x) {
      var m = /^\{(\w+)\}$/.exec(x);
      if (!m) return { t: x };
      var c = campi.filter(function (f) { return f.dataset.k === m[1]; })[0];
      var v = (c && c.value || '').trim();
      return v ? { t: v, c: 'pieno' } : { t: P.vuoti[m[1]][en ? 1 : 0], c: 'vuoto' };
    });
  };
  var disegna = function () {
    foglio.textContent = '';
    pezzi().forEach(function (p) {
      if (!p.c) { foglio.appendChild(document.createTextNode(p.t)); return; }
      var m = document.createElement('mark');
      m.className = p.c; m.textContent = p.t; foglio.appendChild(m);
    });
  };
  campi.forEach(function (c) { c.addEventListener('input', disegna); });
  document.addEventListener('langchange', disegna);
  disegna();

  var timer;
  var fatto = function (ok) {
    var en = EN();
    copia.textContent = ok ? (en ? 'Copied' : 'Copiato') : (en ? 'Select it' : 'Selezionalo');
    copia.classList.toggle('fatto', ok);
    $('copia-stato').textContent = ok ? (en ? 'Prompt copied' : 'Prompt copiato') : (en ? 'Copy failed: select the text by hand' : 'Copia non riuscita: seleziona il testo a mano');
    clearTimeout(timer);
    timer = setTimeout(function () { copia.textContent = EN() ? 'Copy' : 'Copia'; copia.classList.remove('fatto'); $('copia-stato').textContent = ''; }, 2000);
  };
  copia.addEventListener('click', function () {
    var testo = pezzi().map(function (p) { return p.t; }).join('');
    var riserva = function () {
      var a = document.createElement('textarea');
      a.value = testo; a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      a.remove(); fatto(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(testo).then(function () { fatto(true); }, riserva);
    else riserva();
  });
})();
