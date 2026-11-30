/* shared: sticky nav state + footer ticker, uptime, back-to-top */
(function () {
  var page = document.getElementById('page');
  var nav = document.getElementById('siteNav');
  var links = nav ? nav.querySelectorAll('.nav-links a') : [];

  // solid background once you leave the hero
  if (nav && page) {
    var onScroll = function () { nav.classList.toggle('is-stuck', page.scrollTop > 40); };
    page.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();

(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = typeof ScrollTrigger !== 'undefined';
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }

  /* ---------- 03 · footer ---------- */
  var tick = document.getElementById('tickTrack');
  if (tick) {
    var items = ['3D engine 4.2 — <b>optimal</b>', 'Attribution latency <b>0.04ms</b>',
                 '<b>129+</b> brands ventured', '<b>$142.8M+</b> pipeline attributed',
                 '<b>4.9/5</b> client rating'];
    var h = '';
    for (var r = 0; r < 3; r++) items.forEach(function (x) { h += '<i>' + x + ' ·</i>'; });
    tick.innerHTML = h;
    if (!reduce) gsap.to(tick, { xPercent: -33.333, duration: 26, ease: 'none', repeat: -1 });
  }

  // footer reveal replays on every approach, not just the first
  if (hasST && !reduce) {
    gsap.from('.js-fcol', {
      opacity: 0, y: 26, duration: .7, stagger: .1, ease: 'power3.out',
      scrollTrigger: {
        trigger: '#site-footer', start: 'top 85%',
        toggleActions: 'restart none none reset'
      }
    });
    gsap.from('.fbar > *', {
      opacity: 0, y: 14, duration: .5, stagger: .07, ease: 'power2.out',
      scrollTrigger: {
        trigger: '.fbar', start: 'top 96%',
        toggleActions: 'restart none none reset'
      }
    });
  }

  
  var up = document.getElementById('uptime'), t0 = Date.now();
  if (up) setInterval(function () {
    var s = Math.floor((Date.now() - t0) / 1000);
    up.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }, 1000);

  var tt = document.getElementById('toTop');
  var page = document.getElementById('page');
  if (tt) tt.addEventListener('click', function () {
    (page || window).scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();
