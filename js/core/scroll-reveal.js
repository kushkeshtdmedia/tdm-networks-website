/* shared: ScrollTrigger setup, heading reveals, in-page anchor scrolling */
(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = typeof ScrollTrigger !== 'undefined';
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }

  /* ---------- section headings ---------- */
  document.querySelectorAll('.sec h2 .ln > span').forEach(function (el) {
    if (reduce || !hasST) return;
    gsap.from(el, {
      yPercent: 110, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: el.closest('.sec-head') || el.closest('.sec'), start: 'top 78%' }
    });
  });
  document.querySelectorAll('.js-rev').forEach(function (el) {
    if (reduce || !hasST) return;
    gsap.from(el, {
      opacity: 0, y: 14, duration: .7, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* ---------- links to a section of this page (#contact, index.html#contact) ---------- */
  function norm(p) { return p.replace(/index\.html$/, ''); }
  function goTo(hash, smooth) {
    var el = hash && hash.length > 1 && document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto', block: 'start' });
    return !!el;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a || a.closest('#menu')) return;           // menu links are handled by menu.js
    var url = new URL(a.getAttribute('href'), location.href);
    if (norm(url.pathname) !== norm(location.pathname) || !url.hash) return;
    if (goTo(url.hash, true)) { e.preventDefault(); history.replaceState(null, '', url.hash); }
  });
  // arriving with a hash (e.g. from an old leadership.html link): jump once the page is ready
  if (location.hash) {
    var jump = function () { setTimeout(function () { goTo(location.hash, true); }, 120); };
    if (window.__tdmReady) jump(); else window.addEventListener('tdm:ready', jump, { once: true });
  }

  window.addEventListener('load', function () { if (hasST) ScrollTrigger.refresh(); });
})();