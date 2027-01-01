/* La scelta della lingua sui prodotti (1/1/2027, Valerio: "i prodotti ci vorrebbe opzione che puoi scegliere la lingua").
   Uso: <div data-lingua="guida|stripe" data-dopo="it: … | en: …"></div>. Parte dalla lingua del sito, chi sceglie a mano comanda.
   guida  → cambia il modulo a cui si iscrive (data-ml-it, data-ml-en sul form)
   stripe → apre la pagina di pagamento in quella lingua e lascia scritto nell'ordine "lingua-it" o "lingua-en"
   Senza JavaScript non compare niente e tutto funziona come prima, in italiano. */
(function () {
  'use strict';
  var box = document.querySelector('[data-lingua]');
  if (!box) return;
  var tipo = box.getAttribute('data-lingua'), scelta = null;
  var T = {
    it: { guida: 'La guida, in che lingua?', stripe: 'In che lingua?' },
    en: { guida: 'Which language for the guide?', stripe: 'Which language?' }
  };
  function sito() { return document.documentElement.lang === 'en' ? 'en' : 'it'; }
  function applica(l) {
    if (tipo === 'guida') {
      var f = document.getElementById('guide-form');
      f.dataset.mlAction = f.getAttribute(l === 'en' ? 'data-ml-en' : 'data-ml-it');
    } else {
      document.querySelectorAll('a[data-stripe="live"]').forEach(function (a) {
        var u = new URL(a.href);
        u.searchParams.set('locale', l); u.searchParams.set('client_reference_id', 'lingua-' + l);
        a.href = u.href;
      });
    }
  }
  function disegna() {
    var s = sito(), l = scelta || s;
    box.innerHTML = '<fieldset class="pd-lingua"><legend>' + T[s][tipo] + '</legend>' +
      [['it', 'Italiano'], ['en', 'English']].map(function (x) {
        return '<label><input type="radio" name="lingua" value="' + x[0] + '"' + (x[0] === l ? ' checked' : '') + '/><span lang="' + x[0] + '">' + x[1] + '</span></label>';
      }).join('') + '</fieldset>';
    applica(l);
  }
  box.addEventListener('change', function (e) { scelta = e.target.value; applica(scelta); });
  document.addEventListener('langchange', disegna);
  disegna();
})();
