/* Tema chiaro e scuro (31/12/2026). Si carica nella testata, prima dei fogli di stile, così la pagina nasce già del colore giusto.
   Segue il telefono finché non si preme il pulsante; poi vale la scelta, finché non torna uguale a quella del telefono. */
(function () {
  var radice = document.documentElement;
  var telefono = window.matchMedia('(prefers-color-scheme: dark)');
  var FONDO = { light: '#F9F5EE', dark: '#121110' };

  function sistema() { return telefono.matches ? 'dark' : 'light'; }

  function scelta() {
    try {
      var v = localStorage.getItem('temaScelto');
      return v === 'dark' || v === 'light' ? v : null;
    } catch (e) { return null; }
  }

  function applica(tema) {
    radice.setAttribute('data-theme', tema);
    var barra = document.querySelector('meta[name="theme-color"]');
    if (!barra) {
      barra = document.createElement('meta');
      barra.name = 'theme-color';
      document.head.appendChild(barra);
    }
    barra.content = FONDO[tema];
  }

  function aggiorna() { applica(scelta() || sistema()); }

  window.toggleTheme = function () {
    var tema = radice.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try {
      if (tema === sistema()) localStorage.removeItem('temaScelto');
      else localStorage.setItem('temaScelto', tema);
    } catch (e) {}
    applica(tema);
  };

  /* La vecchia chiave si riempiva da sola alla prima visita, senza una scelta: non vale più */
  try { localStorage.removeItem('theme'); } catch (e) {}

  if (telefono.addEventListener) telefono.addEventListener('change', aggiorna);
  else if (telefono.addListener) telefono.addListener(aggiorna);

  /* Tornando indietro la pagina riappare com'era: la riallinea al tema attuale */
  window.addEventListener('pageshow', function (e) { if (e.persisted) aggiorna(); });

  aggiorna();
})();
