/* shared: sticky nav state + footer ticker, 3D footer, back-to-top */
(function () {
  var page = document.getElementById('page');
  var nav = document.getElementById('siteNav');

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

  /* ---------- footer ticker: our services ---------- */
  var tick = document.getElementById('tickTrack');
  if (tick) {
    var items = ['<b>Retail</b> branding', '<b>MICE</b> &amp; events', '<b>Digital</b> marketing',
                 '<b>Merchandise</b> &amp; gifting', '<b>Experiential</b> marketing'];
    var h = '';
    for (var r = 0; r < 3; r++) items.forEach(function (x) { h += '<i>' + x + ' ·</i>'; });
    tick.innerHTML = h;
    if (!reduce) gsap.to(tick, { xPercent: -33.333, duration: 26, ease: 'none', repeat: -1 });
  }

  // footer reveal replays on every approach, not just the first
  if (hasST && !reduce) {
    gsap.from('.js-fcol', {
      opacity: 0, y: 26, duration: .7, stagger: .1, ease: 'power3.out',
      scrollTrigger: { trigger: '#site-footer', start: 'top 85%', toggleActions: 'restart none none reset' }
    });
    gsap.from('.fbar > *', {
      opacity: 0, y: 14, duration: .5, stagger: .07, ease: 'power2.out',
      scrollTrigger: { trigger: '.fbar', start: 'top 96%', toggleActions: 'restart none none reset' }
    });
  }

  /* footer 3D: cube keeps turning and floats, wordmark rises in 3D, both tilt with the pointer */
  var fc = document.getElementById('fCube'), fw = document.getElementById('fWord'), ft = document.getElementById('site-footer');
  if (ft && !reduce) {
    if (fc) {
      gsap.to(fc, { rotationY: '+=360', duration: 18, ease: 'none', repeat: -1 });
      gsap.to(fc.parentNode, { y: -14, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    if (fw && hasST) gsap.fromTo(fw.children, { rotationX: 75, y: 80, opacity: 0 },
      { rotationX: 0, y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .12,
        scrollTrigger: { trigger: fw, start: 'top 95%', toggleActions: 'restart none none reset' } });
    ft.addEventListener('pointermove', function (e) {
      var r = ft.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      if (fw) gsap.to(fw, { rotationY: x * 14, rotationX: -y * 10, duration: .8, ease: 'power3.out', overwrite: 'auto' });
      if (fc) gsap.to(fc.parentNode, { rotationX: -y * 30, duration: .8, ease: 'power3.out', overwrite: 'auto' });
    });
    ft.addEventListener('pointerleave', function () { if (fw) gsap.to(fw, { rotationY: 0, rotationX: 0, duration: 1, ease: 'power3.out' }); });
  }

  var tt = document.getElementById('toTop');
  var page = document.getElementById('page');
  if (tt) tt.addEventListener('click', function () {
    (page || window).scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
})();