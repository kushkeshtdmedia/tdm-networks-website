/* partners — an earth of tiny cubes flattens into the 3D client logo marquee + counting stat cubes */
(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = typeof ScrollTrigger !== 'undefined';
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }

  /* ---------- 02 · client logo marquee ----------
     Each client = its logo as a 3D plaque (the logo image stacked in layers
     behind itself = real depth). Hover / tap: the row stops and the card
     flips to show the logo flat and clear, with a small plain name.
     [name, sector, logo file, brand colour] */
    var CLIENTS = [
    ['Pepsi',                 'FMCG',            'assets/img/clients/01_Pepsi.png',                '#004B93'],
    ['Vestige',               'Wellness',        'assets/img/clients/02_Vestige.png',              '#2E8B3E'],
    ['Action TESA',           'Interiors',       'assets/img/clients/03_Action_Tesa.png',          '#3FA535'],
    ['Dollar',                'Apparel',         'assets/img/clients/04_Dollar.png',               '#D71920'],
    ['Mrs. Bector’s Cremica', 'Food',            'assets/img/clients/05_Mrs_Bectors_Cremica.png',  '#1C4DA1'],
    ['Kajaria Ply',           'Interiors',       'assets/img/clients/06_Kajaria_Ply.png',          '#B07A1E'],
    ['Emami Agrotech',        'FMCG',            'assets/img/clients/07_Emami_Agrotech.png',       '#2B6CB0'],
    ['Johnson',               'Client',          'assets/img/clients/08_Johnson.png',              '#B3122E'],
    ['DCB Bank',              'Banking',         'assets/img/clients/09_DCB_Bank.png',             '#1F3A93'],
    ['Century Prowud',        'Interiors',       'assets/img/clients/10_Century_Prowud.png',       '#C8102E'],
    ['TP-Link',               'Technology',      'assets/img/clients/11_TP-Link.png',              '#2BB5C9'],
    ['Muthoot Finance',       'Finance',         'assets/img/clients/12_Muthoot_Finance.png',      '#C8102E'],
    ['Bedrock',               'Client',          'assets/img/clients/13_Bedrock.png',              '#D7261E'],
    ['M+H',                   'Client',          'assets/img/clients/14_M+H.png',                  '#C2185B'],
    ['HDFC Bank',             'Banking',         'assets/img/clients/15_HDFC_Bank.png',            '#004C8F'],
    ['MeraPashu360',          'Agritech',        'assets/img/clients/16_MeraPashu360.png',         '#1E6FB8'],
    ['OpenText',              'Technology',      'assets/img/clients/17_OpenText.png',             '#1A1A1A'],
    ['Dunkin’ Donuts',        'Food',            'assets/img/clients/18_Dunkin_Donuts.png',        '#E11383'],
    ['Mtalkz',                'Technology',      'assets/img/clients/19_Mtalkz.png',               '#3949AB'],
    ['Tula’s Dehradun',       'Education',       'assets/img/clients/20_Tulas_Dehradun.png',       '#0D47A1'],
    ['Netpuppys',             'Client',          'assets/img/clients/21_Netpuppys.png',            '#E53935'],
    ['Wonder Cement',         'Cement',          'assets/img/clients/22_Wonder_Cement.png',        '#C62828'],
    ['Shree Cement',          'Cement',          'assets/img/clients/23_Shree_Cement.png',         '#D32F2F'],
    ['Motherwood',            'Client',          'assets/img/clients/24_Motherwood.png',           '#C0392B'],
    ['Relwood',               'Client',          'assets/img/clients/25_Relwood.png',              '#2E7D32'],
    ['Del Monte',             'Food',            'assets/img/clients/26_Del_Monte.png',            '#C8102E'],
    ['Mi',                    'Electronics',     'assets/img/clients/27_Mi.png',                   '#FF6900'],
    ['Graphic Era',           'Education',       'assets/img/clients/28_Graphic_Era.png',          '#B8860B'],
    ['Sanskriti University',  'Education',       'assets/img/clients/29_Sanskriti_University.png', '#1A237E'],
    ['Su-Kam',                'Power',           'assets/img/clients/30_Su-Kam.png',               '#C2185B']
  ];
  var DEPTH = 8;                                    // extrusion layers per logo
  function item(x) {
    var layers = '';
    for (var d = DEPTH; d >= 1; d--) {
      layers += '<img class="pl-d" src="' + x[2] + '" alt="" aria-hidden="true" style="transform:translateZ(' + (-d * 1.8) + 'px)">';
    }
    // front = the 3D logo plaque; back = the same logo shown flat and clear, with a small plain name
    return '<div class="plogo" tabindex="0" data-b="' + CLIENTS.indexOf(x) + '" style="--c:' + x[3] + '" aria-label="' + x[0] + ', ' + x[1] + '">' +
      '<div class="pl-card"><div class="pl-3d">' + layers + '<img class="pl-f" src="' + x[2] + '" alt="' + x[0] + ' logo"><span class="pl-glare"></span></div>' +
      '<div class="pl-back"><b>' + x[0] + '</b></div></div></div>';
  }
  var marquee = document.getElementById('cubeMarquee');
  var introOn = !!marquee && !reduce && hasST;       // the cube earth plays first, then the marquee starts
  var slides = [];
  var rows = document.querySelectorAll('.cm-row .track');
  rows.forEach(function (tr, r) {
    var set = r ? CLIENTS.slice(15) : CLIENTS.slice(0, 15);   // logos 1–15 top row, 16–30 bottom row
    var one = set.map(item).join('');
    tr.innerHTML = one + one;                        // 2 copies → seamless -50% loop
    var dir = +tr.dataset.dir || (r ? 1 : -1);
    var slide = null;
    if (!reduce) {
      gsap.set(tr, { xPercent: dir < 0 ? 0 : -50 });
      slide = gsap.to(tr, { xPercent: dir < 0 ? -50 : 0, duration: 46, ease: 'none', repeat: -1, paused: introOn });
      slides.push(slide);
      var rowEl = tr.parentElement;
      rowEl.addEventListener('pointerenter', function () { gsap.to(slide, { timeScale: 0, duration: .4, ease: 'power2.out', overwrite: true }); });
      rowEl.addEventListener('pointerleave', function () { gsap.to(slide, { timeScale: 1, duration: .9, ease: 'power2.in', overwrite: true }); });
    }
    tr.querySelectorAll('.plogo').forEach(function (el, i) {
      var card = el.querySelector('.pl-card'), p3 = el.querySelector('.pl-3d');
      gsap.set(card, { rotationX: -10, rotationY: -26 });
      var sway = reduce ? null : gsap.to(card, { rotationY: 26, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: -(i % 6) * .55 });
      var flipped = false;
      // hover / tap: the row stops and the card turns over to show the logo big and clear
      function enter() {
        if (flipped) return; flipped = true;
        if (sway) sway.pause();
        if (slide) gsap.to(slide, { timeScale: 0, duration: .3, ease: 'power2.out', overwrite: true });
        gsap.to(card, { rotationY: 180, rotationX: 0, z: 60, scale: 1.14, duration: .8, ease: 'back.out(1.4)', overwrite: true });
      }
      function leave() {
        if (!flipped) return; flipped = false;
        gsap.to(card, { rotationY: -26, rotationX: -10, z: 0, scale: 1, duration: .7, ease: 'power2.inOut', overwrite: true,
          onComplete: function () { if (sway) sway.invalidate().restart(true); } });
      }
      el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') enter(); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') leave(); });
      el.addEventListener('click', function () { flipped ? leave() : enter(); });
      el.addEventListener('focus', enter); el.addEventListener('blur', leave);
    });
  });

  /* ---------- 02a · intro: an earth of tiny cubes spins → flattens → north half becomes row 1, south half row 2 ---------- */
  if (introOn) globeIntro();
  function globeIntro() {
    var rowEls = marquee.querySelectorAll('.cm-row');
    gsap.set(rowEls, { opacity: 0 });
    var cv = document.createElement('canvas'); cv.className = 'pg-cv'; cv.setAttribute('aria-hidden', 'true');
    marquee.appendChild(cv);
    var cx = cv.getContext('2d');

    /* the world map as cubes: every land dot of the hero globe becomes one tiny cube */
    var LAND = window.TDM_LAND || [], pts = [], PAL = [[254, 22, 22], [253, 101, 8], [254, 157, 1], [201, 17, 15]];
    if (!LAND.length) for (var f = 0; f < 1400; f++) { var yy = 1 - 2 * (f + .5) / 1400; LAND.push(Math.asin(yy) * 180 / Math.PI, (f * 137.508) % 360 - 180); }
    var step = innerWidth < 700 ? 2 : 1;                               // fewer cubes on phones
    for (var i = 0; i < LAND.length; i += 2 * step) {
      var la = LAND[i] * Math.PI / 180, lo = LAND[i + 1] * Math.PI / 180;
      var c1 = PAL[(Math.random() * PAL.length) | 0], c2 = PAL[(Math.random() * PAL.length) | 0], k = Math.random();
      pts.push({ lat: la, lng: lo, row: LAND[i] >= 0 ? 0 : 1,
        col: [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k],
        d: Math.random() * .5, fx: (Math.random() - .5) * 2.4, fy: (Math.random() - .5) * 2, fz: -900 - Math.random() * 1200 });
    }

    /* read each logo's colours, so the cubes can rebuild the actual logo when they land */
    var logoPix = CLIENTS.map(function (c) {
      var o = { ok: false, w: 32, h: 18, data: null, col: hexRgb(c[3]) }, im = new Image();
      im.onload = function () {
        try {
          var oc = document.createElement('canvas'); oc.width = o.w; oc.height = o.h;
          var g = oc.getContext('2d'); g.drawImage(im, 0, 0, o.w, o.h);
          o.data = g.getImageData(0, 0, o.w, o.h).data; o.ok = true;
        } catch (e) { /* page opened as a file — fall back to the brand colour */ }
      };
      im.src = c[2]; return o;
    });
    function hexRgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    function logoCol(b, u, v) {
      var o = logoPix[b]; if (!o || !o.ok) return o ? o.col : [253, 101, 8];
      var x = Math.min(o.w - 1, (u * o.w) | 0), y = Math.min(o.h - 1, (v * o.h) | 0), j = (y * o.w + x) * 4;
      return [o.data[j], o.data[j + 1], o.data[j + 2]];
    }

    var st = { build: 0, rot: -1.2, flat: 1, split: 0, morph: 0 };
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function ease(x) { return x * x * (3 - 2 * x); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    var W = 0, H = 0, R = 0, OX = 0, OY = 0, CUBE = 6, dpr = 1, TILT = .38;
    function measure() {
      W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      R = Math.min(H * .46, W * .36, 390); OX = W / 2; OY = H / 2;     // a big earth
      CUBE = Math.max(3.5, R * 2 * Math.PI / 260);                     // cube size on the globe
    }
    function globe(p) {                                                // position on the spinning, flattening, splitting earth
      var a = p.lng + st.rot, cl = Math.cos(p.lat);
      var x = R * cl * Math.sin(a), y = -R * Math.sin(p.lat), z = R * cl * Math.cos(a);
      var y2 = y * Math.cos(TILT) - z * Math.sin(TILT), z2 = y * Math.sin(TILT) + z * Math.cos(TILT);   // axial tilt
      y2 *= st.flat;                                                   // squash into a disc
      y2 += (p.row ? 1 : -1) * st.split * R * .55;                     // north half rises, south half drops
      return { x: x, y: y2, z: z2 };
    }
    var targets = null;
    function assign() {                                                // every cube gets a cell inside a logo of its own row
      var sr = cv.getBoundingClientRect();
      targets = true;
      [0, 1].forEach(function (row) {
        var mine = pts.filter(function (p) { return p.row === row; });
        var plaques = [];
        rowEls[row].querySelectorAll('.pl-3d').forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.right > 0 && r.left < innerWidth && r.width) plaques.push({ r: r, b: +el.closest('.plogo').dataset.b });
        });
        if (!plaques.length) return;
        var per = Math.max(12, Math.floor(mine.length / plaques.length));
        var gy = Math.max(3, Math.round(Math.sqrt(per * 9 / 16))), gx = Math.max(4, Math.floor(per / gy));
        var cells = [];
        plaques.forEach(function (pl) {
          var cw = pl.r.width / gx, chh = pl.r.height / gy;
          for (var yy = 0; yy < gy; yy++) for (var xx = 0; xx < gx; xx++) {
            cells.push({ x: pl.r.left - sr.left + (xx + .5) * cw, y: pl.r.top - sr.top + (yy + .5) * chh, s: Math.min(cw, chh) * 1.02,
              c: logoCol(pl.b, (xx + .5) / gx, (yy + .5) / gy) });
          }
        });
        mine.forEach(function (p) { p._x = globe(p).x; });
        mine.sort(function (a, b) { return a._x - b._x; });
        cells.sort(function (a, b) { return a.x - b.x || a.y - b.y; });
        mine.forEach(function (p, i) {
          var c = cells[Math.min(cells.length - 1, Math.floor(i * cells.length / mine.length))];
          p.tg = c; p.md = (c.x / W) * .35;                            // land left → right
        });
      });
    }

    function shade(c, k, a) { return 'rgba(' + (c[0] * k | 0) + ',' + (c[1] * k | 0) + ',' + (c[2] * k | 0) + ',' + a.toFixed(3) + ')'; }
    var order = [];
    function render() {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      // a soft ocean behind the land cubes, fades as the earth flattens
      var oa = clamp(st.build * 1.4) * (1 - clamp(st.split * 1.5)) * (1 - st.morph);
      if (oa > .01) {
        var gr = cx.createRadialGradient(OX - R * .3, OY - R * .35, R * .1, OX, OY, R);
        gr.addColorStop(0, 'rgba(84,196,233,' + (.22 * oa) + ')'); gr.addColorStop(1, 'rgba(47,169,214,' + (.08 * oa) + ')');
        cx.fillStyle = gr; cx.beginPath(); cx.ellipse(OX, OY, R, R * Math.max(.05, st.flat), 0, 0, Math.PI * 2); cx.fill();
      }
      order.length = 0;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], g = globe(p);
        var k = ease(clamp((st.build - p.d) / .5));
        var x = lerp(p.fx * W, g.x, k), y = lerp(p.fy * H, g.y, k), z = lerp(p.fz, g.z, k);
        var s = CUBE, c = p.col, alpha = k * (.35 + .65 * clamp(g.z / R * .5 + .5)), flatK = 0;
        if (targets && p.tg && st.morph > 0) {
          var m = ease(clamp((st.morph - p.md) / .65));
          x = lerp(OX + x, p.tg.x, m) - OX; y = lerp(OY + y, p.tg.y, m) - OY; z = lerp(z, 0, m);
          s = lerp(s, p.tg.s, m); alpha = lerp(alpha, 1, m); flatK = m;
          c = [lerp(c[0], p.tg.c[0], m), lerp(c[1], p.tg.c[1], m), lerp(c[2], p.tg.c[2], m)];
        }
        var sc = 1200 / (1200 - z);
        order.push({ X: OX + x * sc, Y: OY + y * sc, z: z, s: s * sc, c: c, a: alpha, f: flatK });
      }
      order.sort(function (a, b) { return a.z - b.z; });              // far cubes first
      for (var j = 0; j < order.length; j++) {
        var o = order[j]; if (o.a < .02) continue;
        var s2 = o.s, d = s2 * .38 * (1 - o.f), X = o.X - s2 / 2, Y = o.Y - s2 / 2;
        cx.fillStyle = shade(o.c, 1, o.a); cx.fillRect(X, Y, s2 + (o.f > .98 ? .6 : 0), s2 + (o.f > .98 ? .6 : 0));
        if (d > .5) {
          cx.fillStyle = shade(o.c, 1.2, o.a);
          cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + s2, Y); cx.lineTo(X + s2 + d, Y - d); cx.lineTo(X + d, Y - d); cx.fill();
          cx.fillStyle = shade(o.c, .62, o.a);
          cx.beginPath(); cx.moveTo(X + s2, Y); cx.lineTo(X + s2 + d, Y - d); cx.lineTo(X + s2 + d, Y + s2 - d); cx.lineTo(X + s2, Y + s2); cx.fill();
        }
      }
    }

    measure(); render();
    var tl = gsap.timeline({ paused: true, onUpdate: render });
    tl.to(st, { build: 1, duration: 1.8, ease: 'power2.out' }, 0)                 // 1 · cubes fly in and build the earth
      .to(st, { rot: Math.PI * 2.2, duration: 6, ease: 'sine.inOut' }, 0)        // 2 · the earth spins
      .to(st, { flat: .08, duration: 1.3, ease: 'power2.inOut' }, 3)              // 3 · it flattens …
      .to(st, { split: 1, duration: 1.1, ease: 'power2.inOut' }, 3.5)             //     … north and south pull apart
      .to(st, { morph: 1, duration: 2, ease: 'power2.inOut', onStart: assign }, 4.3)   // 4 · north → row 1, south → row 2, cubes rebuild the logos
      .to(rowEls, { opacity: 1, duration: .6, ease: 'power1.out' }, 6.2)
      .to(cv, { opacity: 0, duration: .5 }, 6.5)
      .add(function () { cv.remove(); slides.forEach(function (sl) { sl.play(); }); }, 7);
    ScrollTrigger.create({ trigger: marquee, start: 'top 70%', once: true, onEnter: function () { measure(); tl.play(); } });
    addEventListener('resize', function () { measure(); render(); });
  }

  /* ---------- 02b · stat cubes ---------- */
  function fmt(v, dec, pre, suf) {
    return (pre || '') + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString()) + (suf || '');
  }
  document.querySelectorAll('.cube').forEach(function (cube, i) {
    var num = cube.querySelector('.cube-num');
    var to = parseFloat(num.dataset.to), dec = +(num.dataset.dec || 0);
    var pre = num.dataset.prefix || '', suf = num.dataset.suffix || '';

    if (reduce || !hasST) {
      gsap.set(cube, { rotationX: -12, rotationY: -22 });
      num.textContent = fmt(to, dec, pre, suf);
      return;
    }
    gsap.set(cube, { rotationX: -12, rotationY: -382, opacity: 0 });
    var tl = gsap.timeline({
      scrollTrigger: { trigger: cube, start: 'top 82%' },
      delay: i * .12
    });
    tl.to(cube, { opacity: 1, duration: .3 })
      .to(cube, { rotationY: -22, duration: 1.7, ease: 'power3.out' }, 0)
      .to({ n: 0 }, {
        n: to, duration: 1.7, ease: 'power2.out',
        onUpdate: function () { num.textContent = fmt(this.targets()[0].n, dec, pre, suf); }
      }, .15)
      .to(cube, { rotationY: -30, rotationX: -18, duration: 5, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    cube.parentElement.addEventListener('pointerenter', function () {
      gsap.to(cube, { rotationY: -48, rotationX: -22, duration: .7, ease: 'power3.out', overwrite: 'auto' });
    });
    cube.parentElement.addEventListener('pointerleave', function () {
      gsap.to(cube, { rotationY: -22, rotationX: -12, duration: .9, ease: 'power3.out', overwrite: 'auto' });
    });
  });
})();