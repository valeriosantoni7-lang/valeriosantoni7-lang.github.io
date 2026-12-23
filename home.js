/* =============================================
   IL PERCORSO CHE SI DISEGNA SCORRENDO (23/12/2026)
   Ancona → Losanna → Zurigo → Ginevra: la linea avanza e la foto di Valerio si sposta con la tappa che si legge.
   Senza script o con il movimento ridotto la mappa è già completa.
   ============================================= */
(function () {
  var sez = document.getElementById('viaggio');
  if (!sez || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var io = document.getElementById('vg-io');
  var gambe = [1, 2, 3].map(function (n) { return document.getElementById('vg-' + n); });
  if (!io || !gambe[0].getPointAtLength) return;
  var lung = gambe.map(function (g) { return g.getTotalLength(); });
  var disegni = [sez.querySelector('.vg-scopri'), gambe[1], gambe[2]];
  var tappe = Array.from(sez.querySelectorAll('.tappa')), stop = Array.from(sez.querySelectorAll('.vg-stop'));
  sez.classList.add('vivo');
  var ora = 0, meta = 0, gira = false;

  function misura() {
    var vh = window.innerHeight, rif = vh * (window.innerWidth < 1025 ? 0.62 : 0.5);
    var c = tappe.map(function (t) { var r = t.getBoundingClientRect(); return r.top + r.height / 2; });
    if (rif <= c[0]) return 0;
    for (var i = 0; i < c.length - 1; i++) if (rif < c[i + 1]) return i + (rif - c[i]) / (c[i + 1] - c[i]);
    return c.length - 1;
  }
  function disegna(p) {
    var i = Math.min(2, Math.floor(p)), f = p - i;
    var k = Math.min(1, Math.max(0, (f - 0.15) / 0.7)); k = k * k * (3 - 2 * k);   // sosta breve a ogni tappa
    for (var n = 0; n < 3; n++) disegni[n].style.strokeDashoffset = n < i ? 0 : n > i ? 1 : (1 - k).toFixed(4);
    var pt = gambe[i].getPointAtLength(lung[i] * k);
    io.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
    var arrivo = i + (k > 0.92 ? 1 : 0);
    stop.forEach(function (s, n) { s.classList.toggle('on', n <= arrivo); });
    var qui = Math.round(p);
    tappe.forEach(function (t, n) { t.classList.toggle('on', n === qui); });
  }
  function passo() {
    ora += (meta - ora) * 0.2;
    if (Math.abs(meta - ora) < 0.002) ora = meta;
    disegna(ora);
    if (ora !== meta) requestAnimationFrame(passo); else gira = false;
  }
  function aggiorna() { meta = misura(); if (!gira && meta !== ora) { gira = true; requestAnimationFrame(passo); } }
  window.addEventListener('scroll', aggiorna, {passive: true});
  window.addEventListener('resize', aggiorna, {passive: true});
  disegna(0); aggiorna();
})();

/* Telefono: il pulsante "Guida gratuita" copriva il testo mentre si leggeva.
   Sparisce scorrendo in giù e torna appena si risale. */
(function () {
  var b = document.getElementById('floating-cta');
  if (!b) return;
  var y0 = window.scrollY;
  b.classList.add('giu');
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (Math.abs(y - y0) < 8) return;
    b.classList.toggle('giu', y > y0);
    y0 = y;
  }, {passive: true});
})();
