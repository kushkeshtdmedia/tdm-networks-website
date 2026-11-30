/* ==========================================================================
   about.js — About TD Media
   1. three.js particle sculpture behind the page. Every section has a
      data-shape (sphere · cube · wave · torus · helix) and data-side
      (left · right · center); scroll to a section and the particles morph
      into its shape and glide to that side. Pointer = gentle parallax.
      Brand-colour cubes orbit the sculpture.
   2. GSAP: headline words rise in 3D, service cards tilt and fly in,
      counters run, the process line draws itself, flip cards stagger in.
   ========================================================================== */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = typeof gsap !== 'undefined';
  var hasST = hasG && typeof ScrollTrigger !== 'undefined';
  var page = document.getElementById('page');
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }

  /* ======================= 1 · three.js sculpture ======================= */
  var cv = document.getElementById('abCanvas');
  var morphTo = function () {};
  if (cv && typeof THREE !== 'undefined') (function () {
    var small = innerWidth < 760;
    var N = small ? 1500 : 3000;
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, 1, .1, 100);
    camera.position.z = 10;

    /* --- target shapes --- */
    function sphere() {
      var a = new Float32Array(N * 3), g = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < N; i++) {
        var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i;
        a[i * 3] = Math.cos(t) * r * 2.7; a[i * 3 + 1] = y * 2.7; a[i * 3 + 2] = Math.sin(t) * r * 2.7;
      }
      return a;
    }
    function cube() {                                  // a "branded box" — retail
      var a = new Float32Array(N * 3), s = 2.1;
      for (var i = 0; i < N; i++) {
        var f = i % 6, u = (Math.random() * 2 - 1) * s, v = (Math.random() * 2 - 1) * s, k = f < 3 ? s : -s, ax = f % 3;
        var p = ax === 0 ? [k, u, v] : ax === 1 ? [u, k, v] : [u, v, k];
        a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2];
      }
      return a;
    }
    function wave() {                                  // a signal wave — digital
      var a = new Float32Array(N * 3), side = Math.ceil(Math.sqrt(N));
      for (var i = 0; i < N; i++) {
        var x = (i % side) / side * 8 - 4, z = Math.floor(i / side) / side * 8 - 4;
        a[i * 3] = x; a[i * 3 + 1] = Math.sin(x * 1.3) * .6 + Math.cos(z * 1.1) * .5; a[i * 3 + 2] = z;
      }
      return a;
    }
    function torus() {                                 // a ring — reach / OOH
      var a = new Float32Array(N * 3);
      for (var i = 0; i < N; i++) {
        var u = Math.random() * Math.PI * 2, v = Math.random() * Math.PI * 2, R = 2.4, r = .75;
        a[i * 3] = (R + r * Math.cos(v)) * Math.cos(u); a[i * 3 + 1] = r * Math.sin(v); a[i * 3 + 2] = (R + r * Math.cos(v)) * Math.sin(u);
      }
      return a;
    }
    function helix() {                                 // a double helix — process / growth
      var a = new Float32Array(N * 3);
      for (var i = 0; i < N; i++) {
        var t = (i / N) * 2 - 1, strand = i % 2, ang = t * 9 + strand * Math.PI, j = (Math.random() - .5) * .25;
        a[i * 3] = Math.cos(ang) * 1.5 + j; a[i * 3 + 1] = t * 3.4; a[i * 3 + 2] = Math.sin(ang) * 1.5 + j;
      }
      return a;
    }
    var SHAPES = { sphere: sphere(), cube: cube(), wave: wave(), torus: torus(), helix: helix() };

    /* --- particles --- */
    var pos = new Float32Array(SHAPES.sphere), from = new Float32Array(N * 3), to = SHAPES.sphere;
    var col = new Float32Array(N * 3);
    var PAL = [[.996, .086, .086], [.992, .396, .031], [.996, .616, .004], [.788, .067, .059], [.184, .663, .839]];
    for (var i = 0; i < N; i++) {
      var c = PAL[i % 11 === 0 ? 4 : (i * 7) % 4];
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var dot = document.createElement('canvas'); dot.width = dot.height = 64;
    var dx = dot.getContext('2d'), gr = dx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    dx.fillStyle = gr; dx.fillRect(0, 0, 64, 64);
    var mat = new THREE.PointsMaterial({ size: small ? .085 : .075, vertexColors: true, map: new THREE.CanvasTexture(dot),
      transparent: true, depthWrite: false, opacity: .95 });
    var group = new THREE.Group(); scene.add(group);
    var points = new THREE.Points(geo, mat); group.add(points);

    /* --- brand cubes orbiting the sculpture --- */
    scene.add(new THREE.AmbientLight(0xffffff, .6));
    var key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(4, 6, 8); scene.add(key);
    var cubes = [], CC = [0xFE1616, 0xFD6508, 0xFE9D01, 0x2FA9D6, 0xC9110F, 0xFE9D01];
    CC.forEach(function (hex, k) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(.38, .38, .38), new THREE.MeshStandardMaterial({ color: hex, roughness: .35, metalness: .1 }));
      m.userData = { r: 3.6 + (k % 3) * .5, sp: .25 + k * .05, ph: k / CC.length * Math.PI * 2, tilt: (k % 2 ? .5 : -.4) };
      group.add(m); cubes.push(m);
    });

    /* --- morph --- */
    var mix = { t: 1 }, side = { x: small ? 0 : 2.6 };
    morphTo = function (name, where) {
      if (!SHAPES[name]) return;
      from.set(pos); to = SHAPES[name]; mix.t = reduce ? 1 : 0;
      if (hasG && !reduce) gsap.to(mix, { t: 1, duration: 1.6, ease: 'power3.inOut', overwrite: true });
      var x = small ? 0 : where === 'left' ? -2.8 : where === 'center' ? 0 : 2.8;
      if (hasG && !reduce) gsap.to(side, { x: x, duration: 1.6, ease: 'power3.inOut', overwrite: true }); else side.x = x;
    };
    from.set(pos);

    function size() {
      var w = cv.clientWidth, h = cv.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);

    var px = 0, py = 0, tx = 0, ty = 0;
    addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });

    var clock = new THREE.Clock(), scrollV = 0, lastTop = page ? page.scrollTop : 0;
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains('menu-open')) return;
      var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
      // morph positions, with a soft breathing wobble
      var k = mix.t;
      for (var i = 0; i < N * 3; i += 3) {
        var w = Math.sin(t * 1.2 + i * .013) * .03;
        pos[i] = from[i] + (to[i] - from[i]) * k + w;
        pos[i + 1] = from[i + 1] + (to[i + 1] - from[i + 1]) * k + w;
        pos[i + 2] = from[i + 2] + (to[i + 2] - from[i + 2]) * k;
      }
      geo.attributes.position.needsUpdate = true;
      // scroll speed adds spin
      var top = page ? page.scrollTop : 0; scrollV += ((top - lastTop) * .002 - scrollV) * .1; lastTop = top;
      px += (tx - px) * .05; py += (ty - py) * .05;
      group.rotation.y += dt * .18 + scrollV;
      group.rotation.x = .25 + py * .4;
      group.position.x = side.x + px * .6;
      group.position.y = -py * .4;
      cubes.forEach(function (m) {
        var d = m.userData, a = t * d.sp + d.ph;
        m.position.set(Math.cos(a) * d.r, Math.sin(a * 1.3) * 1.2 + d.tilt, Math.sin(a) * d.r);
        m.rotation.x += dt * .8; m.rotation.y += dt * .6;
      });
      renderer.render(scene, camera);
    }
    frame();
  })();

  /* sections tell the sculpture which shape to become */
  var secs = [].slice.call(document.querySelectorAll('.ab > [data-shape]'));
  var current = null;
  function pick() {
    var mid = innerHeight * .5, best = null;
    secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) best = s; });
    if (best && best !== current) { current = best; morphTo(best.dataset.shape, best.dataset.side); }
  }
  (page || window).addEventListener('scroll', pick, { passive: true });
  setTimeout(pick, 50);

  if (!hasG) return;

  /* ======================= 2 · GSAP animations ======================= */
  // hero headline: words rise in 3D one by one
  var h1 = document.querySelector('.ab-h1');
  if (h1 && !reduce) {
    var walk = function (node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(h1);
    gsap.from(h1.querySelectorAll('.w'), { yPercent: 110, rotationX: -80, opacity: 0, transformOrigin: '50% 100%', duration: 1, stagger: .06, ease: 'back.out(1.6)', delay: .2 });
    gsap.from(['.ab-since', '.ab-lede', '.ab-cta-row', '.ab-chips li'], { opacity: 0, y: 24, duration: .8, stagger: .08, ease: 'power3.out', delay: .6 });
  }

  // service cards: fly in from depth, then tilt toward the pointer
  var cards = [].slice.call(document.querySelectorAll('.ab-svc'));
  if (!reduce) {
    if (hasST) gsap.from(cards, { opacity: 0, z: -400, rotationY: -40, y: 80, duration: 1.1, stagger: .12, ease: 'power3.out',
      scrollTrigger: { trigger: '.ab-svc-grid', start: 'top 82%' } });
    cards.forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        gsap.to(c, { rotationY: x * 16, rotationX: -y * 14, z: 30, duration: .5, ease: 'power3.out', overwrite: 'auto' });
      });
      c.addEventListener('pointerleave', function () { gsap.to(c, { rotationY: 0, rotationX: 0, z: 0, duration: .9, ease: 'elastic.out(1,.6)', overwrite: 'auto' }); });
    });
  }

  // counters
  document.querySelectorAll('.ab-num').forEach(function (el) {
    var to = +el.dataset.to, suf = el.dataset.suffix || '', plain = el.dataset.plain;
    var out = function (v) { el.textContent = (plain ? Math.round(v) : Math.round(v).toLocaleString('en-IN')) + suf; };
    if (reduce || !hasST) { out(to); return; }
    var o = { v: plain ? to - 30 : 0 };
    gsap.to(o, { v: to, duration: 2, ease: 'power2.out', onUpdate: function () { out(o.v); },
      scrollTrigger: { trigger: el, start: 'top 88%' } });
    gsap.from(el.parentNode, { y: 60, rotationX: -60, opacity: 0, duration: 1, ease: 'back.out(1.5)', transformPerspective: 600,
      scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // process: the line draws as you scroll, each step lights up
  var path = document.getElementById('abPath');
  if (path && hasST && !reduce) {
    gsap.to(path, { strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '.ab-steps', start: 'top 70%', end: 'bottom 60%', scrub: .6 } });
    document.querySelectorAll('.ab-step').forEach(function (s) {
      gsap.from(s, { x: 60, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 82%' } });
      ScrollTrigger.create({ trigger: s, start: 'top 62%', onEnter: function () { s.classList.add('on'); }, onLeaveBack: function () { s.classList.remove('on'); } });
    });
  } else if (path) { path.style.strokeDashoffset = 0; }

  // values: flip cards spin in; FAQ, story card and closing CTA rise in
  if (hasST && !reduce) {
    gsap.from('.ab-val', { rotationY: 180, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', transformPerspective: 900,
      scrollTrigger: { trigger: '.ab-val-grid', start: 'top 85%' } });
    gsap.from('.ab-faq details', { y: 40, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.ab-faq-list', start: 'top 85%' } });
    gsap.from('.ab-end > *', { y: 60, opacity: 0, scale: .9, duration: 1, stagger: .12, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.ab-end', start: 'top 70%' } });
    gsap.from('.ab-copy', { y: 80, rotationX: -12, opacity: 0, duration: 1.1, ease: 'power3.out', transformPerspective: 900, scrollTrigger: { trigger: '.ab-copy', start: 'top 85%' } });
  }
})();