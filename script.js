// JurisLab: interações leves. A página funciona sem este arquivo.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // Entrada ao rolar: uma por bloco, com atraso decrescente entre irmãos
  // (0, 70, 130, 180, 220...) para ler como onda, não como metrônomo.
  var STEPS = [0, 70, 130, 180, 220, 250, 270, 285];
  var items = document.querySelectorAll('.reveal');
  if (hasIO) {
    root.classList.add('reveal-on');
    items.forEach(function (el) {
      if (reduce) return;
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      var i = sibs.indexOf(el);
      el.style.setProperty('--d', STEPS[Math.min(i, STEPS.length - 1)] + 'ms');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Demonstração do hero: o agente trabalha uma vez e para no estado final
  var mock = document.querySelector('.mock');
  var status = document.querySelector('.mock-status');
  if (mock && status && !reduce) {
    var steps = mock.querySelectorAll('.mock-item');
    var final = status.textContent;
    mock.classList.add('demo-on');
    status.textContent = 'Trabalhando';
    status.classList.add('is-working');
    steps.forEach(function (el, i) {
      setTimeout(function () { el.classList.add('is-in'); }, 450 + i * 340);
    });
    setTimeout(function () {
      status.textContent = final;
      status.classList.remove('is-working');
    }, 450 + steps.length * 340 + 150);
  }

  // Cabeçalho transparente no topo, sólido ao rolar
  var header = document.querySelector('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 12); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Botão flutuante aparece depois do hero, para não duplicar o CTA principal
  var hero = document.getElementById('topo');
  var float = document.querySelector('.wa-float');
  if (hasIO && hero && float) {
    root.classList.add('float-on');
    new IntersectionObserver(function (entries) {
      float.classList.toggle('is-shown', !entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(hero);
  }

  // Menu mobile
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
  }

  // Ano no rodapé
  var year = document.getElementById('ano');
  if (year) year.textContent = new Date().getFullYear();
})();
