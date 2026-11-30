/* leadership roster */
/* leadership roster — tilt swing, pixel-assembly portraits, four layouts */
(function () {
  if (typeof gsap === 'undefined') return;
  var stage = document.getElementById('leadStage');
  if (!stage) return;
  var front = document.getElementById('leadFront');
  var closeBtn = document.getElementById('leadClose');
  var list = stage.querySelector('.lead-list');
  var items = stage.querySelectorAll('.lead-item');
  var details = stage.querySelectorAll('.lead-detail');
  var field = document.getElementById('leadField');
  var modes = document.getElementById('leadModes');
  var prev = document.getElementById('leadPreview');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

   var PEOPLE = [
    { n: 'Narinder Singh Manral', r: 'Chairman',                       i: 'NS', c: '#FD6508', d: '#1A0D03' },
    { n: 'Pooja Singh',           r: 'Co-Founder & Managing Director', i: 'PS', c: '#FE9D01', d: '#1A1203' },
    { n: 'Deepa Negi',            r: 'Co-Founder & Managing Director', i: 'DN', c: '#54C4E9', d: '#02131C' },
    { n: 'Tulsi Negi',            r: 'Co-Founder & Managing Director', i: 'TN', c: '#FE1616', d: '#1C0402' }
  ];

  /* ---------- portraits (placeholder stand-ins — swap for real headshots) ---------- */
  var PORTRAITS = ["assets/img/team-1.jpg", "assets/img/team-2.jpg", "assets/img/team-3.jpg", "assets/img/team-4.jpg"];

  var W = 248, H = 330, sources = [];
  function paint(p, idx) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, p.c); grad.addColorStop(1, p.d);
    g.fillStyle = grad; g.fillRect(0, 0, W, H);          // shown until the photo decodes
    var im = new Image();
    im.onload = function () { g.drawImage(im, 0, 0, W, H); };
    im.src = PORTRAITS[idx];
    return c;
  }

  /* ---------- reveal: tiles land in random order until the image is whole ---------- */
  var TS = 10, COLS = Math.ceil(W / TS), ROWS = Math.ceil(H / TS), TOTAL = COLS * ROWS;
  function revealer(canvas, srcIndex) {
    canvas.width = W; canvas.height = H;
    var g = canvas.getContext('2d');
    var srcI = srcIndex;
    var tiles = [], i;
    for (i = 0; i < TOTAL; i++) tiles.push(i);
    for (i = tiles.length - 1; i > 0; i--) {
      var j = Math.random() * (i + 1) | 0, t = tiles[i]; tiles[i] = tiles[j]; tiles[j] = t;
    }
    var at = 0, state = { p: 0 }, tw = null;

    function tileBox(n) {
      var id = tiles[n];
      return [(id % COLS) * TS, (id / COLS | 0) * TS];
    }
    function render() {
      var want = Math.round(state.p * TOTAL);
      if (want === at) return;
      var src = sources[srcI];
      if (want > at) {
        for (var n = at; n < want; n++) {
          var b = tileBox(n);
          g.drawImage(src, b[0], b[1], TS, TS, b[0], b[1], TS, TS);
        }
      } else {
        for (var m = at - 1; m >= want; m--) {
          var e = tileBox(m);
          g.clearRect(e[0], e[1], TS, TS);
        }
      }
      at = want;
    }
    return {
      to: function (p, dur) {
        if (tw) tw.kill();
        if (reduce) { state.p = p; render(); return; }
        tw = gsap.to(state, { p: p, duration: dur == null ? .55 : dur, ease: 'none', onUpdate: render });
      },
      set: function (p) { state.p = p; render(); },
      setSrc: function (n) { srcI = n; },
      reset: function () { g.clearRect(0, 0, W, H); at = 0; state.p = 0; }
    };
  }

  PEOPLE.forEach(function (p, i) { sources.push(paint(p, i)); });

  /* ---------- tilt swing to the bio ---------- */
  if (typeof CustomEase !== 'undefined') {
    gsap.registerPlugin(CustomEase);
    CustomEase.create('tilt', 'M0,0 C0.55,0 0.45,1 1,1');
  }
  var EASE = (typeof CustomEase !== 'undefined') ? 'tilt' : 'power3.inOut';
  function swing(x, rot) {
    gsap.to(front, { xPercent: x, rotation: rot, duration: reduce ? 0 : .77, ease: EASE, overwrite: true });
  }
  function show(i) {
    details.forEach(function (d) { d.classList.toggle('is-on', d.dataset.i === String(i)); });
    closeBtn.classList.add('is-on');
    if (prevRev) { prevRev.to(0, .25); }
    swing(window.innerWidth < 760 ? -100 : -50, window.innerWidth < 760 ? 0 : 12);
  }
  function hide() {
    closeBtn.classList.remove('is-on');
    swing(0, 0);
    gsap.delayedCall(reduce ? 0 : .5, function () {
      details.forEach(function (d) { d.classList.remove('is-on'); });
    });
  }
  items.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.i); }); });
  closeBtn.addEventListener('click', hide);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && closeBtn.classList.contains('is-on')) hide();
  });

  /* ---------- list mode: preview trails the pointer ---------- */
  var prevRev = null;
  if (false && prev && fine) {
    prevRev = revealer(prev.querySelector('canvas'), 0);
    var xTo = gsap.quickTo(prev, 'x', { duration: .55, ease: 'power3.out' });
    var yTo = gsap.quickTo(prev, 'y', { duration: .55, ease: 'power3.out' });
    gsap.set(prev, { xPercent: -50, yPercent: -50, scale: .94 });

    front.addEventListener('pointermove', function (e) {
      var r = front.getBoundingClientRect();
      xTo(e.clientX - r.left); yTo(e.clientY - r.top);
    });
    items.forEach(function (b) {
      b.addEventListener('pointerenter', function () {
        prevRev.reset();
        prevRev.setSrc(+b.dataset.i);
        gsap.to(prev, { opacity: 1, scale: 1, duration: .35, ease: 'power3.out' });
        prevRev.to(1, .6);
      });
    });
    list.addEventListener('pointerleave', function () {
      prevRev.to(0, .35);
      gsap.to(prev, { opacity: 0, scale: .94, duration: .45, delay: .1 });
    });
  }

  /* ---------- list mode: auto-cycling 3D portrait + designation ---------- */
  var showEl = document.getElementById('leadShow');
  if (showEl) {
    var sCard = showEl.querySelector('.ls-card'), sIdx = showEl.querySelector('.ls-idx');
    var sRoleB = showEl.querySelector('.ls-role b'), sRoleS = showEl.querySelector('.ls-role small');
    var sRev = revealer(sCard.querySelector('canvas'), 0);
    var cur = -1, hoverLock = false, seen = false;
    function pick(i) {
      if (i === cur) return;
      cur = i;
      var b = items[i], col = getComputedStyle(b).getPropertyValue('--c').trim() || '#FD6508';
      items.forEach(function (x, k) { x.classList.toggle('is-live', k === i); });
      showEl.style.setProperty('--c', col);
      sIdx.textContent = '0' + (i + 1) + ' / 0' + items.length;
      sRoleB.textContent = b.querySelector('.lead-role').textContent;
      var nm = b.querySelector('.lead-name').cloneNode(true);                 // the roll-up hover effect adds a copy of the name — leave it out
      [].forEach.call(nm.querySelectorAll('.roll-clone'), function (c) { c.remove(); });
      sRoleS.textContent = nm.textContent.trim();
      sRev.reset(); sRev.setSrc(i); sRev.to(1, reduce ? 0 : .8);
      if (reduce) return;
      gsap.fromTo(sCard, { rotationY: -38, rotationX: 8, z: -160, opacity: .3 },
        { rotationY: -10, rotationX: 4, z: 0, opacity: 1, duration: 1, ease: 'expo.out', overwrite: true });
      gsap.fromTo([sRoleB, sRoleS], { rotationX: -95, y: 18, opacity: 0 },
        { rotationX: 0, y: 0, opacity: 1, duration: .75, stagger: .1, ease: 'back.out(1.7)', overwrite: true });
    }
    // gentle idle float + tilt toward the pointer
    if (!reduce) {
      gsap.to(showEl.querySelector('.ls-stage'), { y: -8, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      sCard.addEventListener('pointermove', function (e) {
        var r = sCard.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        gsap.to(sCard, { rotationY: px * 22, rotationX: -py * 16, duration: .5, ease: 'power2.out', overwrite: 'auto' });
      });
      sCard.addEventListener('pointerleave', function () { gsap.to(sCard, { rotationY: -10, rotationX: 4, duration: .8, ease: 'power3.out' }); });
    }
    items.forEach(function (b, i) {
      b.addEventListener('pointerenter', function () { hoverLock = true; pick(i); });
      b.addEventListener('focus', function () { hoverLock = true; pick(i); });
    });
    list.addEventListener('pointerleave', function () { hoverLock = false; });
    list.addEventListener('focusout', function () { hoverLock = false; });
    // appears on its own once the section is on screen, then keeps cycling
    var inView = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView && !seen) { seen = true; pick(0); }
      }, { threshold: .35 }).observe(stage);
    } else { seen = true; pick(0); }
    setInterval(function () {
      if (!seen || hoverLock || !inView || document.hidden || reduce) return;
      if (closeBtn.classList.contains('is-on')) return;
      pick((cur + 1) % items.length);
    }, 3400);
  }

  /* ---------- gallery / loop / spiral ---------- */
  var inner = document.createElement('div');
  inner.className = 'field-inner';
  field.appendChild(inner);

  var YEARS = ['2026', '2025', '2024', '2024'];
  var slots = [], nodes = [], nodeRev = [];

  PEOPLE.forEach(function (p, i) {
    var sl = document.createElement('div');
    sl.className = 'slot';
    var b = document.createElement('button');
    b.className = 'node'; b.type = 'button'; b.dataset.i = i;
    b.innerHTML = '<canvas></canvas><span class="n-cat">' + p.r + '</span>' +
                  '<span class="n-yr">' + YEARS[i] + '</span>' +
                  '<span class="n-title">' + p.n + '</span>';
    sl.appendChild(b); inner.appendChild(sl);
    slots.push(sl); nodes.push(b);

    var rv = revealer(b.querySelector('canvas'), i);
    nodeRev.push(rv);
    b.addEventListener('click', function () { show(i); });
    b.addEventListener('pointerenter', function () { rv.to(1, .5); });
    b.addEventListener('pointerleave', function () { rv.to(.14, .4); });
    gsap.set(b, { xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' });
  });

  var mode = 'list', spin = 0, ticking = null;
  var GAL_Y = [0, -22, 18, 4], GAL_S = [.78, 1.12, 1.02, .86];

  function place() {
    var w = field.clientWidth || 800;
    var cw = nodes[0].offsetWidth || 160;
    var n = nodes.length;

    if (mode === 'gallery') {
      var gap = Math.min(cw * .88, w / (n + .25));   // cards just touching
      slots.forEach(function (sl, i) {
        gsap.set(sl, { rotationY: 0, x: (i - (n - 1) / 2) * gap, y: 0 });
        gsap.set(nodes[i], { z: 0, rotationY: 0, rotation: 0, y: GAL_Y[i], scale: GAL_S[i] });
      });
      return;
    }

    if (mode === 'loop') {
      // a true carousel: the slot spins, the card rides outward on its radius
      var R = Math.max(cw * 1.12, Math.min(w * .24, 268));
      slots.forEach(function (sl, i) {
        gsap.set(sl, { rotationY: spin + i * (360 / n), x: 0, y: 0 });
        gsap.set(nodes[i], { z: R, rotationY: 0, rotation: 0, y: 0, scale: 1 });
      });
      return;
    }

    // spiral: same revolution, but each card climbs as it turns
    var SR = Math.max(cw * 1.02, Math.min(w * .26, 320));
    slots.forEach(function (sl, i) {
      var a = spin * 1.25 + i * (360 / n) + (i % 2) * 34;
      var climb = (((a % 720) + 720) % 720) / 720;            // 0 → 1 over two turns
      gsap.set(sl, { rotationY: a, x: 0, y: 0 });
      gsap.set(nodes[i], {
        z: SR * (.62 + climb * 1.05),
        y: 300 - climb * 700,                 // rises past the top of the stage
        rotationY: -10 + climb * 20, rotation: -9 + climb * 18,
        scale: .62 + climb * 1.05
      });
    });
  }

  function startSpin(speed) {
    stopSpin();
    if (reduce) return;
    ticking = function () { spin += speed; place(); };
    gsap.ticker.add(ticking);
  }
  function stopSpin() { if (ticking) { gsap.ticker.remove(ticking); ticking = null; } }

  function setMode(m) {
    mode = m;
    modes.querySelectorAll('.mode').forEach(function (b) {
      b.setAttribute('aria-selected', b.dataset.m === m ? 'true' : 'false');
    });
    stopSpin();
    var isList = m === 'list';
    stage.classList.toggle('is-spiral', m === 'spiral');
    list.classList.toggle('is-off', !isList);
    field.classList.toggle('is-on', !isList);
    if (prev) gsap.set(prev, { opacity: 0 });

    if (isList) { nodeRev.forEach(function (r) { r.reset(); }); return; }

    place();
    gsap.from(nodes, { opacity: 0, duration: .55, stagger: .07, ease: 'power2.out' });
    nodeRev.forEach(function (r, i) {
      r.reset();
      gsap.delayedCall(i * .09, function () { r.to(.14, .5); });
    });

    if (m === 'loop') startSpin(.22);
    else if (m === 'spiral') startSpin(.30);
  }

  modes.addEventListener('click', function (e) {
    var b = e.target.closest('.mode');
    if (b) setMode(b.dataset.m);
  });
  window.addEventListener('resize', function () { if (mode !== 'list') place(); });
  setMode('list');
})();
