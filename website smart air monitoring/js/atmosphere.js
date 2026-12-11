(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('atm-ready');

  function addProgress() {
    var bar = document.createElement('div');
    bar.className = 'atm-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var pending = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty('--progress', value.toFixed(4));
      pending = false;
    }
    window.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function addPointerLight() {
    if (reduceMotion) return;
    var pending = false;
    var x = 22;
    var y = 12;
    window.addEventListener('pointermove', function (event) {
      x = (event.clientX / Math.max(1, window.innerWidth)) * 100;
      y = (event.clientY / Math.max(1, window.innerHeight)) * 100;
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(function () {
        root.style.setProperty('--mx', x.toFixed(1) + '%');
        root.style.setProperty('--my', y.toFixed(1) + '%');
        pending = false;
      });
    }, { passive: true });
  }

  function addReveal() {
    var targets = Array.prototype.slice.call(document.querySelectorAll(
      '.section-head, .flow__item, .advantage-list__item, .model-card, .diagram-shell, .cta-band, .readout__item, .app .panel > *, .card'
    ));
    if (!targets.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (element) { element.classList.add('is-atm-visible'); });
      return;
    }

    var groups = new Map();
    targets.forEach(function (element) {
      var group = element.parentElement;
      var count = groups.get(group) || 0;
      groups.set(group, count + 1);
      element.classList.add('atm-reveal');
      element.style.setProperty('--atm-delay', Math.min(count * 70, 280) + 'ms');
    });

    var observer = new IntersectionObserver(function (entries, active) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-atm-visible');
        active.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });

    targets.forEach(function (element) { observer.observe(element); });
  }

  function addTilt() {
    if (reduceMotion || !finePointer) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll('.model-card, .card, .readout__item, .rd'));
    cards.forEach(function (card) {
      card.classList.add('atm-tilt');
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        var px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        var py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  function addRipple() {
    if (reduceMotion) return;
    var selector = '.button, .nav__toggle, .zoom button, .bar button, .sl button, .wa-float, .back-link, .tabs button';
    document.addEventListener('click', function (event) {
      if (!(event.target instanceof Element)) return;
      var target = event.target.closest(selector);
      if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') return;

      var rect = target.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var ripple = document.createElement('span');
      ripple.className = 'atm-ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
      target.appendChild(ripple);
      window.setTimeout(function () {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      }, 600);
    });
  }

  function addValuePulse() {
    if (reduceMotion || !('MutationObserver' in window)) return;
    document.querySelectorAll('[data-readout]').forEach(function (element) {
      var previous = element.textContent;
      var observer = new MutationObserver(function () {
        if (element.textContent === previous) return;
        previous = element.textContent;
        element.classList.remove('atm-pop');
        void element.offsetWidth;
        element.classList.add('atm-pop');
      });
      observer.observe(element, { childList: true, characterData: true, subtree: true });
    });
  }

  function addHeroParallax() {
    if (reduceMotion || !finePointer) return;
    var hero = document.getElementById('hero');
    var art = document.querySelector('.hero-sketch__art');
    if (!hero || !art) return;

    hero.addEventListener('pointermove', function (event) {
      var rect = hero.getBoundingClientRect();
      var px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      var py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      art.style.setProperty('--par-x', (px * 12).toFixed(1) + 'px');
      art.style.setProperty('--par-y', (py * 9).toFixed(1) + 'px');
    });
    hero.addEventListener('pointerleave', function () {
      art.style.setProperty('--par-x', '0px');
      art.style.setProperty('--par-y', '0px');
    });
  }

  addProgress();
  addPointerLight();
  addReveal();
  addTilt();
  addRipple();
  addValuePulse();
  addHeroParallax();
})();
