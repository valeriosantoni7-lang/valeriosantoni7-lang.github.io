/* "Mandalo a chi ci sta pensando": una riga sotto il risultato degli strumenti, con WhatsApp e il link.
   Il link si apre sullo stesso conto. Le cifre stanno dopo il # dell'indirizzo: quella parte il browser non la manda
   a nessun server, e qui si toglie subito dalla barra, prima che partano le statistiche. Niente viene salvato.
   Di partenza il link è senza cifre: ci vanno solo se chi manda mette la spunta. */
(function () {
  'use strict';
  var pagina = (location.pathname.match(/\/strumenti\/([a-z-]+)/) || [])[1];
  // testo del messaggio e punto della pagina dove va la riga; "campi" = lo strumento ha un conto da ritrovare
  var T = {
    'calcolatore-stipendio-netto': { dopo: '#res', campi: 1, salta: 'mensile', it: 'Quanto resta davvero di uno stipendio in Svizzera, Cantone per Cantone:', en: 'What you really take home from a Swiss salary, canton by canton:' },
    'confronto-offerte-lavoro': { dopo: '#res', campi: 1, it: 'Due offerte in Svizzera a confronto: quale ti lascia di più a fine mese?', en: 'Two Swiss job offers side by side: which one leaves you more each month?' },
    'stipendi-per-mestiere': { dopo: '#res', campi: 1, it: 'Quanto si guadagna in Svizzera con il tuo mestiere:', en: 'What your job pays in Switzerland:' },
    'calcolatore-franchigia': { dopo: '#res', campi: 1, it: 'Cassa malati: con quale franchigia spendi meno in un anno?', en: 'Swiss health insurance: which deductible costs you less over a year?' },
    'simulatore-pac': { dopo: '#res', campi: 1, it: 'Quanto diventa una cifra messa da parte ogni mese, costi compresi:', en: 'What a monthly amount can grow into, costs included:' },
    'generatore-cv-svizzero': { dopo: '#out', it: 'Mandi il CV in Svizzera? Questo ti prepara le istruzioni da dare all\'AI, gratis:', en: 'Sending your CV to Switzerland? This writes the AI prompts for you, free:' },
    'checklist-trasferimento-svizzera': { dopo: '#list', it: 'I 16 passi per trasferirsi in Svizzera, in ordine:', en: 'The 16 steps to move to Switzerland, in order:' }
  }[pagina];
  if (!T) return;

  // ---- 1. il conto arrivato col link: si legge e si toglie subito dall'indirizzo
  var arrivo = null;
  if (/^#[a-zA-Z]\w*=/.test(location.hash)) {
    arrivo = new URLSearchParams(location.hash.slice(1));
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* resta com'è */ }
  }

  var $ = function (id) { return document.getElementById(id); };
  var en = function () { return document.documentElement.dataset.lang === 'en'; };
  var pezzo = function (b) { return b.dataset.v || b.dataset.cur || b.dataset.paese || ''; };
  function campi() {   // solo campi con un nome, mai i testi liberi
    return [].filter.call(document.querySelectorAll('.card-box input[id], .card-box select[id]'), function (e) {
      return /^(number|range|checkbox|select-one)$/.test(e.type) && e.id !== T.salta;
    });
  }
  function gruppi() { return [].slice.call(document.querySelectorAll('.card-box .seg[id]')); }
  function stato() {
    var s = [];
    gruppi().forEach(function (g) { var b = g.querySelector('.on'); if (b) s.push([g.id, pezzo(b)]); });
    campi().forEach(function (e) { s.push([e.id, e.type === 'checkbox' ? (e.checked ? '1' : '0') : e.value]); });
    return s.filter(function (x) { return x[1] !== ''; });
  }
  // Si accettano solo campi che esistono già, numeri veri e voci già presenti nei menu.
  function riempi(p) {
    var mancano = 0;
    gruppi().reverse().forEach(function (g) {   // al contrario: il Paese del PAC cambia anche la valuta, che viene dopo
      var b = [].filter.call(g.querySelectorAll('button'), function (x) { return pezzo(x) === p.get(g.id); })[0];
      if (b && !b.classList.contains('on')) b.click();
    });
    campi().forEach(function (e) {
      var v = p.get(e.id); if (v === null) return;
      if (e.type === 'checkbox') { if (e.checked !== (v === '1')) { e.checked = v === '1'; e.dispatchEvent(new Event('change', { bubbles: true })); } return; }
      if (e.type === 'select-one') {
        if (![].some.call(e.options, function (o) { return o.value === v; })) { mancano++; return; }
      } else if (!/^\d{1,9}(\.\d{1,3})?$/.test(v)) return;
      if (e.value === v) return;
      e.value = v; e.dispatchEvent(new Event(e.type === 'select-one' ? 'change' : 'input', { bubbles: true }));
    });
    return mancano;
  }

  // ---- 2. la riga sotto il risultato
  var CSS = '.passa{margin:14px 0 4px;padding:14px 0 2px;font-family:var(--font)}' +
    '.passa p{margin:0 0 10px;font-size:16px;font-weight:600;line-height:1.35;color:var(--text)}' +
    '.passa-az{display:flex;flex-wrap:wrap;gap:10px}' +
    '.passa a,.passa button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:10px 16px;border-radius:10px;border:1.5px solid var(--border-h);background:transparent;color:var(--text);font:600 15px/1.2 var(--font);text-decoration:none;cursor:pointer;transition:border-color .15s,transform .15s}' +
    '@media(hover:hover){.passa a:hover,.passa button:hover{border-color:var(--text)}}' +
    '.passa a:active,.passa button:active{transform:scale(.97)}' +
    '.passa a:focus-visible,.passa button:focus-visible{outline:2px solid var(--text);outline-offset:3px}' +
    '.passa svg{width:18px;height:18px;flex:none}' +
    '.passa label{display:flex;align-items:center;gap:10px;min-height:44px;margin:4px 0 0;font-size:15px;font-weight:400;line-height:1.35;color:var(--text2);cursor:pointer}' +
    '.passa input{width:19px;height:19px;flex:none;margin:0;accent-color:#C81E28}' +
    '@media(prefers-reduced-motion:reduce){.passa a,.passa button{transition:none}}';
  var FUMETTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.5Z"/></svg>';
  var CATENA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>';
  var iniziale = '', box, wa, copia, spunta, riga, scritta, nota, torna;

  function link() {
    var base = location.origin + location.pathname;
    if (!T.campi || !spunta.checked) return base;
    var s = stato().map(function (x) { return x[0] + '=' + encodeURIComponent(x[1]); }).join('&');
    return s && s !== iniziale ? base + '#' + s : base;
  }
  function parole() {
    var E = en();
    riga.textContent = E ? 'Know someone who is thinking about it?' : 'Mandalo a chi ci sta pensando';
    if (!torna) scritta.textContent = E ? 'Copy the link' : 'Copia il link';
    if (nota) nota.textContent = E ? 'Include the numbers I entered' : 'Con i numeri che ho scritto';
    wa.setAttribute('aria-label', E ? 'Send on WhatsApp (opens a new tab)' : 'Manda su WhatsApp (si apre in una nuova scheda)');
  }
  function monta() {
    var posto = document.querySelector(T.dopo); if (!posto) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement('div'); box.className = 'passa';
    box.innerHTML = '<p></p><div class="passa-az"><a href="https://wa.me/" target="_blank" rel="noopener noreferrer">' + FUMETTO + 'WhatsApp</a><button type="button">' + CATENA + '<span aria-live="polite"></span></button></div>' +
      (T.campi ? '<label><input type="checkbox" autocomplete="off"/><span></span></label>' : '');
    riga = box.querySelector('p'); wa = box.querySelector('a'); copia = box.querySelector('button'); scritta = copia.querySelector('span');
    spunta = box.querySelector('input') || { checked: false }; nota = box.querySelector('label span');
    posto.insertAdjacentElement('afterend', box);
    wa.addEventListener('click', function () { wa.href = 'https://wa.me/?text=' + encodeURIComponent(T[en() ? 'en' : 'it'] + ' ' + link()); });
    wa.addEventListener('auxclick', function () { wa.href = 'https://wa.me/?text=' + encodeURIComponent(T[en() ? 'en' : 'it'] + ' ' + link()); });
    copia.addEventListener('click', function () {
      var l = link(), dico = function (t) { clearTimeout(torna); scritta.textContent = t; torna = setTimeout(function () { torna = 0; parole(); }, 2200); };
      (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { dico(en() ? 'Copied' : 'Copiato'); },
        function () { window.prompt(en() ? 'Copy the link' : 'Copia il link', l); });
    });
    document.addEventListener('langchange', parole); parole();
  }
  function parti() {
    monta();
    if (!T.campi || !box) return;
    // i menu si riempiono quando arrivano i dati: si aspetta che il conto sia pronto
    var giri = 0;
    (function prova() {
      var vuoti = campi().some(function (e) { return e.type === 'select-one' && !e.options.length; });
      if (vuoti && giri++ < 40) return setTimeout(prova, 150);
      iniziale = stato().map(function (x) { return x[0] + '=' + encodeURIComponent(x[1]); }).join('&');
      if (arrivo && riempi(arrivo)) setTimeout(function () { riempi(arrivo); }, 600);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', parti); else parti();
})();
