/* Il netto come immagine da mandare (valerioswiss.com).
   Disegna tutto nel browser su un canvas: nessun dato esce dal dispositivo finché la persona non lo manda da sé.
   Uso: Condividi.apri(dati), con dati = {
     cantone, lordo, netto, tredicesima (sì/no), profilo ("Single, senza figli · 25–34 anni"), anno,
     parti: {netto, imposta, contributi}  (quote del lordo annuo, somma 1)
   } */
(function () {
  'use strict';
  var W = 1080, H = 1350, M = 84;
  var ROSSO = '#C81E28', CARTA = '#FAF8F5', INK = '#121110', GRIGIO = '#B7ADA0', TESTO2 = '#5F574F';
  var SERIF = '"Playfair Cifre", "Playfair Display", Georgia, serif', SANS = 'Inter, system-ui, sans-serif';
  var LINK = 'https://valerioswiss.com/netto', LINK_CORTO = 'valerioswiss.com/netto';

  var en = function () { return document.documentElement.dataset.lang === 'en'; };
  var L = function (it, e) { return en() ? e : it; };
  var numero = function (n) { return Math.round(n).toLocaleString(en() ? 'en-US' : 'it-IT', { useGrouping: 'always' }); };

  // Cento quadratini interi: gli arrotondamenti si sistemano col resto più grande, così fanno sempre 100
  function cento(p) {
    var k = ['netto', 'imposta', 'contributi'], v = k.map(function (x) { return Math.max(0, p[x]) * 100; });
    var q = v.map(Math.floor), manca = 100 - q.reduce(function (a, b) { return a + b; }, 0);
    v.map(function (x, i) { return [x - q[i], i]; }).sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, Math.max(0, manca)).forEach(function (x) { q[x[1]]++; });
    return { netto: q[0], imposta: q[1], contributi: q[2] };
  }

  var pronti = null;
  function foto(src) {
    return new Promise(function (ok) {
      var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src;
    });
  }
  // Caratteri e foto prima del primo disegno: senza, il canvas userebbe un carattere qualsiasi.
  // "Playfair Cifre" è lo stesso Playfair con le cifre tutte alla stessa altezza (lnum): le sue, di base, salgono e scendono.
  // Dove il browser non lo permette restano quelle di base, e il disegno ha lo spazio anche per loro.
  function cifre(file, stile) {
    try {
      var f = new FontFace('Playfair Cifre', 'url(/assets/fonts/PlayfairDisplay-' + file + '-latin.woff2)', { weight: '400 900', style: stile, featureSettings: '"lnum"' });
      return f.load().then(function (x) { document.fonts.add(x); }, function () {});
    } catch (e) { return null; }
  }
  function prepara() {
    if (!pronti) pronti = Promise.all([foto('/assets/images/firma-192.jpg'), cifre('normal', 'normal'), cifre('italic', 'italic'),
      document.fonts.load('800 200px "Playfair Display"', '0123456789'), document.fonts.load('italic 700 90px "Playfair Display"', 'diventano'),
      document.fonts.load('600 36px Inter', 'Ginevra')]).then(function (r) { return r[0]; });
    return pronti;
  }

  function disegna(c, d, nascondi, viso) {
    var x = c.getContext('2d'), q = cento(d.parti), TAGLIO = 832;
    c.width = W; c.height = H;
    x.textBaseline = 'alphabetic';
    function scrivi(t, px, py, font, colore, max) {
      var m = font.match(/(\d+)px/), dim = +m[1];
      x.font = font;
      while (max && x.measureText(t).width > max && dim > 20) { dim -= 2; x.font = font.replace(/\d+px/, dim + 'px'); }
      x.fillStyle = colore; x.fillText(t, px, py); return x.measureText(t).width;
    }
    x.fillStyle = CARTA; x.fillRect(0, 0, W, H);
    x.fillStyle = ROSSO; x.fillRect(0, 0, W, TAGLIO);

    // Sopra: la frase e il numero
    x.textAlign = 'left';
    scrivi(L('Dal lordo al netto in Svizzera · ', 'Gross to net in Switzerland · ') + d.anno, M, 118, '600 34px ' + SANS, 'rgba(255,255,255,.92)');
    scrivi(d.cantone + ',', M, 238, '800 92px ' + SERIF, '#fff', W - 2 * M);
    scrivi(nascondi ? L('100 franchi lordi', '100 francs gross') : numero(d.lordo) + L(' franchi lordi l\'anno', ' francs gross a year'),
      M, 330, '700 68px ' + SERIF, '#fff', W - 2 * M);
    scrivi(L('diventano', 'become'), M, 416, 'italic 600 68px ' + SERIF, '#fff');
    var n = nascondi ? String(q.netto) : numero(d.netto);
    scrivi(n, M - 8, 682, '800 262px ' + SERIF, '#fff', W - 2 * M);
    scrivi(nascondi ? L('netti in busta paga', 'net on the payslip')
      : d.tredicesima ? L('netti al mese, più la tredicesima', 'net a month, plus the 13th salary') : L('netti al mese', 'net a month'),
      M, 778, '600 44px ' + SANS, '#fff', W - 2 * M);

    // Sotto: cento quadratini, uno per ogni franco lordo su cento
    scrivi(L('Ogni 100 franchi lordi', 'Out of every 100 francs gross'), M, 902, '600 34px ' + SANS, INK);
    var col = 25, passo = (W - 2 * M + 8) / col, lato = passo - 8, y0 = 930;
    for (var i = 0; i < 100; i++) {
      x.fillStyle = i < q.netto ? ROSSO : i < q.netto + q.imposta ? INK : GRIGIO;
      x.beginPath();
      var px = M + (i % col) * passo, py = y0 + Math.floor(i / col) * passo;
      if (x.roundRect) x.roundRect(px, py, lato, lato, 5); else x.rect(px, py, lato, lato);
      x.fill();
    }
    var voci = [[ROSSO, q.netto, L('restano a te', 'you keep')], [INK, q.imposta, L('imposta alla fonte', 'withholding tax')],
      [GRIGIO, q.contributi, L('contributi e pensione', 'social security, pension')]];
    // La legenda sta su una riga: se le parole sono lunghe si riduce il carattere, mai lo spazio tra le voci
    var dim = 31, largh, tot;
    do {
      dim--; x.font = '500 ' + dim + 'px ' + SANS;
      largh = voci.map(function (v) { return 32 + x.measureText(v[1] + ' ' + v[2]).width; });
      tot = largh.reduce(function (a, b) { return a + b; }, 0);
    } while (tot > W - 2 * M - 52 && dim > 20);
    var aria = Math.min(48, (W - 2 * M - tot) / 2), lx = M;
    voci.forEach(function (v, k) {
      x.fillStyle = v[0]; x.beginPath(); if (x.roundRect) x.roundRect(lx, 1113, 22, 22, 4); else x.rect(lx, 1113, 22, 22); x.fill();
      scrivi(v[1] + ' ' + v[2], lx + 32, 1134, '500 ' + dim + 'px ' + SANS, INK); lx += largh[k] + aria;
    });

    // Firma e indirizzo
    x.fillStyle = 'rgba(18,17,16,.14)'; x.fillRect(M, 1172, W - 2 * M, 2);
    if (viso) {
      x.save(); x.beginPath(); x.arc(M + 44, 1236, 44, 0, Math.PI * 2); x.clip(); x.drawImage(viso, M, 1192, 88, 88); x.restore();
    }
    scrivi('@valerio.swiss', M + (viso ? 108 : 0), 1248, '600 34px ' + SANS, INK);
    x.textAlign = 'right';
    scrivi(LINK_CORTO, W - M, 1248, '700 38px ' + SANS, ROSSO);
    x.textAlign = 'left';
    scrivi(d.profilo + ' · ' + L('stima con le tabelle ufficiali ', 'estimate, official tables ') + d.anno, M, 1316, '400 26px ' + SANS, TESTO2, W - 2 * M);
  }

  function testo(d, nascondi) {
    var n = cento(d.parti).netto;
    return nascondi
      ? L(d.cantone + ': su 100 franchi lordi ne restano ' + n + '. Fai il tuo calcolo: ', d.cantone + ': out of 100 francs gross you keep ' + n + '. Work out yours: ') + LINK
      : L(d.cantone + ', ' + numero(d.lordo) + ' franchi lordi l\'anno: ' + numero(d.netto) + ' netti al mese. Fai il tuo calcolo: ',
          d.cantone + ', ' + numero(d.lordo) + ' francs gross a year: ' + numero(d.netto) + ' net a month. Work out yours: ') + LINK;
  }

  var box, dati, viso, file, tela = document.createElement('canvas');
  function crea() {
    box = document.createElement('dialog');
    box.className = 'cd'; box.setAttribute('aria-labelledby', 'cd-tit');
    document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    document.addEventListener('langchange', function () { if (box.open) box.close(); });
  }
  function aggiorna() {
    var nascondi = box.querySelector('#cd-nas').checked, img = box.querySelector('.cd-img'), btn = box.querySelector('.cd-manda');
    disegna(tela, dati, nascondi, viso);
    img.src = tela.toDataURL('image/png');
    img.alt = testo(dati, nascondi);
    file = null; btn.disabled = true;
    // Il file si prepara prima del tocco: su iPhone la condivisione parte solo se è già pronto
    tela.toBlob(function (b) {
      var nome = (L('netto-svizzera', 'swiss-net-pay') + '.png');
      try { file = new File([b], nome, { type: 'image/png' }); } catch (e) { file = null; }
      var puo = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
      btn.hidden = !puo; btn.disabled = false;
      var s = box.querySelector('.cd-salva'); if (s.href) URL.revokeObjectURL(s.href);
      s.href = URL.createObjectURL(b); s.download = nome; s.classList.toggle('cd-primo', !puo);
    }, 'image/png');
  }
  function messaggio(t) { box.querySelector('.cd-msg').textContent = t; }

  function apri(d) {
    dati = d;
    if (!box) crea();
    prepara().then(function (v) {
      viso = v;
      box.innerHTML =
        '<button type="button" class="cd-x" aria-label="' + L('Chiudi', 'Close') + '">×</button>' +
        '<h2 id="cd-tit" tabindex="-1" autofocus>' + L('Mandalo a chi ci sta pensando', 'Send it to someone who is thinking about it') + '</h2>' +
        '<img class="cd-img" width="1080" height="1350" alt=""/>' +
        '<label class="cd-nas"><input type="checkbox" id="cd-nas"/> <span>' +
          L('Nascondi lo stipendio: mostra solo quanto resta ogni 100 franchi', 'Hide the salary: only show what is left of every 100 francs') + '</span></label>' +
        '<div class="cd-azioni"><button type="button" class="cd-manda">' + L('Manda l\'immagine', 'Send the image') + '</button>' +
          '<a class="cd-salva">' + L('Salva l\'immagine', 'Save the image') + '</a>' +
          '<button type="button" class="cd-copia">' + L('Copia il testo con il link', 'Copy the text and link') + '</button></div>' +
        '<p class="cd-msg" role="status"></p>' +
        '<p class="cd-pic">' + L('L\'immagine nasce sul tuo dispositivo: noi non la riceviamo.', 'The image is made on your device: we never receive it.') + '</p>';
      box.querySelector('.cd-x').addEventListener('click', function () { box.close(); });
      box.querySelector('#cd-nas').addEventListener('change', function () { messaggio(''); aggiorna(); });
      box.querySelector('.cd-salva').addEventListener('click', function () { messaggio(L('Immagine salvata.', 'Image saved.')); });
      box.querySelector('.cd-manda').addEventListener('click', function () {
        navigator.share({ files: [file], text: testo(dati, box.querySelector('#cd-nas').checked) }).catch(function (e) {
          if (e && e.name !== 'AbortError') messaggio(L('Non riesco ad aprire la condivisione: salva l\'immagine e mandala da lì.', 'Sharing did not open: save the image and send it from there.'));
        });
      });
      box.querySelector('.cd-copia').addEventListener('click', function () {
        var t = testo(dati, box.querySelector('#cd-nas').checked);
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { messaggio(L('Testo copiato.', 'Text copied.')); },
          function () { messaggio(t); });
      });
      aggiorna();
      box.showModal();
      box.scrollTop = 0;
    });
  }

  window.Condividi = { apri: apri, prepara: prepara };
})();
