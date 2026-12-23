/* CV: capitolo in vista nel menu, "Leggi tutto" delle referenze, frecce delle foto. */
(function () {
  var menu = document.getElementById('cl-menu');
  if (!menu) return;
  var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
  var sez = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var qui = -1, attesa = false;
  function aggiorna() {
    attesa = false;
    var soglia = innerHeight * 0.38, i = 0;
    sez.forEach(function (s, n) { if (s && s.getBoundingClientRect().top <= soglia) i = n; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = sez.length - 1;
    if (i === qui) return;
    qui = i;
    links.forEach(function (a, n) {
      a.classList.toggle('qui', n === i);
      if (n === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    // sul telefono la barra scorre da sola fino al capitolo in vista
    if (menu.scrollWidth > menu.clientWidth) menu.scrollLeft = links[i].offsetLeft - 20;
  }
  function chiedi() { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }
  addEventListener('scroll', chiedi, { passive: true });
  addEventListener('resize', chiedi);
  aggiorna();

  // Lo scorrimento generale del sito conta solo il menu in alto: qui sul telefono c'è anche la barra dei capitoli.
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    var s = document.querySelector(a.getAttribute('href'));
    var barra = getComputedStyle(menu).position === 'sticky' ? menu.offsetHeight : 0;
    var su = document.getElementById('navbar').offsetHeight + barra + (s.id === 'contact' ? 0 : 24);
    var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: s.getBoundingClientRect().top + scrollY - su, behavior: calmo ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
  }, true);

  document.querySelectorAll('.leggi').forEach(function (b) {
    var p = b.previousElementSibling;
    b.addEventListener('click', function () {
      b.setAttribute('aria-expanded', String(p.classList.toggle('aperta')));
    });
  });

  var foto = document.querySelector('.foto');
  document.querySelectorAll('.frecce button').forEach(function (b) {
    b.addEventListener('click', function () {
      var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
      foto.scrollBy({ left: b.dataset.dir * 346, behavior: calmo ? 'auto' : 'smooth' });
    });
  });
})();
