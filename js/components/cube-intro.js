/* a cube flies out of the logo and opens the menu */
/* intro: a cube flies out of the logo, hits Menu, and the menu opens */
(function () {
  if (typeof gsap === 'undefined') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var page = document.getElementById('page');
  var btn = document.getElementById('open-menu');
  var mark = document.getElementById('logoMark');
  if (!btn || !mark) return;
  var cancelled = false;
  // if the visitor starts scrolling or clicks first, don't hijack them
  // only an actual scroll before the intro cancels it
  ['wheel', 'touchmove'].forEach(function (ev) {
    window.addEventListener(ev, function () { cancelled = true; }, { once: true, passive: true, capture: true });
  });
  var flying = false, passThrough = false;
  // every Menu click: the cube flies out of the logo first, hits Menu, then the menu opens
  document.addEventListener('click', function (e) {
    if (passThrough || !e.target.closest || !e.target.closest('#open-menu')) return;
    if (document.body.classList.contains('menu-open')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!flying) launch(true);
  }, true);

  function launch(force) {
    if (!force && (cancelled || document.hidden || (page && page.scrollTop > 40))) return;
    if (flying || document.body.classList.contains('menu-open')) return;
    flying = true;
    var a = mark.getBoundingClientRect(), b = btn.getBoundingClientRect();
    var sx = a.left + a.width / 2 - 23, sy = a.top + a.height / 2 - 23;
    var ex = b.left + b.width / 2 - 23, ey = b.top + b.height / 2 - 23;
    var cube = new Image();
    cube.className = 'cube-shot'; cube.alt = ''; cube.src = window.__tdmCubeSrc || '';
    document.body.appendChild(cube);
    gsap.set(cube, { x: sx, y: sy, scale: .3, rotation: 0, opacity: 0 });

    var peak = Math.min(sy, ey) + 150;       // it dips below the nav then rises into the button
    var tl = gsap.timeline({ onComplete: function () { cube.remove(); flying = false; } });
    tl.to(mark, { scale: .8, duration: .14, ease: 'power2.in' })
      .to(mark, { scale: 1, duration: .5, ease: 'elastic.out(1,.45)' })
      .to(cube, { opacity: 1, scale: 1, duration: .2, ease: 'back.out(2)' }, .1)
      .to(cube, { x: ex, duration: 1.05, ease: 'power1.inOut' }, .1)
      .to(cube, { y: peak, duration: .52, ease: 'power2.out' }, .1)
      .to(cube, { y: ey, duration: .53, ease: 'power2.in' }, .62)
      .to(cube, { rotation: 900, scale: 1.25, duration: 1.05, ease: 'power1.in' }, .1)
      .add(function () { hit(ex + 23, ey + 23); }, 1.15)
      .to(cube, { scale: 0, rotation: '+=120', opacity: 0, duration: .22, ease: 'power2.in' }, 1.15);
  }

  function hit(x, y) {
    gsap.fromTo(btn, { scale: .72, rotation: -8 }, { scale: 1, rotation: 0, duration: .7, ease: 'elastic.out(1,.35)' });
    var cols = ['#FE1616', '#FD6508', '#FE9D01', '#54C4E9'];
    for (var i = 0; i < 12; i++) {
      var p = document.createElement('i');
      p.className = 'cube-spark'; p.style.background = cols[i % 4];
      document.body.appendChild(p);
      var ang = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
      gsap.set(p, { x: x - 4, y: y - 4, rotation: Math.random() * 90 });
      gsap.to(p, { x: x - 4 + Math.cos(ang) * d, y: y - 4 + Math.sin(ang) * d, rotation: '+=240', opacity: 0, scale: .4,
        duration: .7 + Math.random() * .3, ease: 'power3.out', onComplete: p.remove.bind(p) });
    }
    setTimeout(function () {
      if (!document.body.classList.contains('menu-open')) { passThrough = true; btn.click(); passThrough = false; }
    }, 260);
  }

  // on the home page wait until the modules have launched round the earth, then open the menu
  function afterReady() {
    if (document.body.dataset.page !== 'home') return;
    if (window.matchMedia('(max-width: 760px)').matches) return;     // phones: start on the page, the menu opens only when tapped
    var fired = false, go = function () { if (!fired) { fired = true; setTimeout(launch, 800); } };
    if (window.__tdmModulesDone) return go();
    window.addEventListener('tdm:modules-done', go, { once: true });
    setTimeout(go, 40000);
  }
  if (window.__tdmReady) afterReady(); else window.addEventListener('tdm:ready', afterReady, { once: true });
})();