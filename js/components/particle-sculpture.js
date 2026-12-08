/* ==========================================================================
   particle-sculpture.js — reusable three.js particle sculpture
   Put <div class="ps-bg"><canvas id="psCanvas"></canvas></div> first inside
   <main>, and give sections data-shape + data-side:
     data-shape: sphere | cube | wave | torus | helix | galaxy | grid | heart | handshake
     data-side:  left | right | center
   As each section reaches the middle of the screen the particles morph into
   its shape and glide to that side. Brand cubes orbit; pointer = parallax;
   fast scrolling spins it. Exposes window.TDMSculpture.morph(shape, side).
   ========================================================================== */
(function () {
  var cv = document.getElementById('psCanvas');
  if (!cv || typeof THREE === 'undefined') return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = typeof gsap !== 'undefined';
  var page = document.getElementById('page');
  var small = innerWidth < 760;
  var N = small ? 1500 : 3200;

  var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(50, 1, .1, 100);
  camera.position.z = 10;

  function arr() { return new Float32Array(N * 3); }
  function set(a, i, x, y, z) { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; }
  var R = Math.random;
  var SHAPES = {
    sphere: (function () { var a = arr(), g = Math.PI * (3 - Math.sqrt(5)); for (var i = 0; i < N; i++) { var y = 1 - i / (N - 1) * 2, r = Math.sqrt(1 - y * y), t = g * i; set(a, i, Math.cos(t) * r * 2.7, y * 2.7, Math.sin(t) * r * 2.7); } return a; })(),
    cube: (function () { var a = arr(), s = 2.1; for (var i = 0; i < N; i++) { var f = i % 6, u = (R() * 2 - 1) * s, v = (R() * 2 - 1) * s, k = f < 3 ? s : -s, ax = f % 3; ax === 0 ? set(a, i, k, u, v) : ax === 1 ? set(a, i, u, k, v) : set(a, i, u, v, k); } return a; })(),
    wave: (function () { var a = arr(), sd = Math.ceil(Math.sqrt(N)); for (var i = 0; i < N; i++) { var x = (i % sd) / sd * 8 - 4, z = Math.floor(i / sd) / sd * 8 - 4; set(a, i, x, Math.sin(x * 1.3) * .6 + Math.cos(z * 1.1) * .5, z); } return a; })(),
    torus: (function () { var a = arr(); for (var i = 0; i < N; i++) { var u = R() * 6.283, v = R() * 6.283; set(a, i, (2.4 + .75 * Math.cos(v)) * Math.cos(u), .75 * Math.sin(v), (2.4 + .75 * Math.cos(v)) * Math.sin(u)); } return a; })(),
    helix: (function () { var a = arr(); for (var i = 0; i < N; i++) { var t = i / N * 2 - 1, ang = t * 9 + (i % 2) * Math.PI, j = (R() - .5) * .25; set(a, i, Math.cos(ang) * 1.5 + j, t * 3.4, Math.sin(ang) * 1.5 + j); } return a; })(),
    galaxy: (function () { var a = arr(); for (var i = 0; i < N; i++) { var arm = i % 4, d = Math.pow(R(), .7) * 3.6, ang = arm * Math.PI / 2 + d * 1.4 + (R() - .5) * .5; set(a, i, Math.cos(ang) * d, (R() - .5) * .35 * (3.6 - d) * .4, Math.sin(ang) * d); } return a; })(),
    grid: (function () { var a = arr(), cols = Math.ceil(Math.sqrt(N * 1.6)), rows = Math.ceil(N / cols); for (var i = 0; i < N; i++) { var x = (i % cols) / cols * 6.4 - 3.2, y = Math.floor(i / cols) / rows * 4 - 2; set(a, i, x, y, (Math.abs(y) > 1.6 || Math.abs(x) > 3) ? .25 : 0); } return a; })(),
    heart: (function () { var a = arr(); for (var i = 0; i < N; i++) { var t = R() * 6.283, s = .14 * Math.sqrt(R()) + .02; var x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); set(a, i, x * s * 1.1, y * s * 1.1 + .3, (R() - .5) * 1.2); } return a; })(),
    // two hands shaking: sleeves come in from both sides, palms clasp in the middle, fingers wrap round
    handshake: (function () {
      var a = arr(), parts = [];
      function cap(ax, ay, az, bx, by, bz, r, w) { parts.push({ k: 'c', a: [ax, ay, az], b: [bx, by, bz], r: r, w: w }); }
      function ell(cx, cy, cz, rx, ry, rz, w) { parts.push({ k: 'e', c: [cx, cy, cz], r: [rx, ry, rz], w: w }); }
      function ring(cx, cy, cz, r, tilt, w) { parts.push({ k: 'r', c: [cx, cy, cz], r: r, t: tilt, w: w }); }
      cap(-3.4, -1.6, 0, -1.3, -.35, 0, .5, .14);  cap(3.4, -1.6, 0, 1.3, -.35, 0, .5, .14);      // forearms / sleeves
      ring(-1.3, -.35, 0, .58, .55, .05);          ring(1.3, -.35, 0, .58, -.55, .05);            // cuffs
      ell(-.45, 0, 0, .8, .55, .5, .1);            ell(.45, 0, 0, .8, .55, .5, .1);               // the two palms, clasped
      [0, 1, 2, 3].forEach(function (k) {                                                         // fingers wrap round the other hand
        var x0 = .05 + .24 * k;
        cap(x0 - .2, .5, .1, x0 + .15, -.35, .5, .13, .045);        // front: left hand's fingers over the right hand
        cap(-x0 + .2, .5, -.1, -x0 - .15, -.35, -.5, .13, .03);     // back: right hand's fingers over the left hand
      });
      cap(-.75, .45, .35, -.05, .62, .3, .14, .045); cap(.75, .45, -.35, .05, .62, -.3, .14, .035); // thumbs on top
      var tot = parts.reduce(function (s, q) { return s + q.w; }, 0);
      for (var i = 0; i < N; i++) {
        var u = R() * tot, q = parts[0];
        for (var j = 0; j < parts.length; j++) { u -= parts[j].w; if (u <= 0) { q = parts[j]; break; } }
        var x, y, z;
        if (q.k === 'c') {
          var t = R(), dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], dz = q.b[2] - q.a[2], L = Math.hypot(dx, dy, dz) || 1;
          var ux = dx / L, uy = dy / L, uz = dz / L;                                  // axis
          var px = -uy, py = ux, pz = 0, pl = Math.hypot(px, py) || 1; px /= pl; py /= pl;   // perpendicular
          var qx = uy * pz - uz * py, qy = uz * px - ux * pz, qz = ux * py - uy * px;      // second perpendicular
          var ang = R() * 6.283, rr = q.r * (.92 + R() * .08);
          x = q.a[0] + dx * t + (px * Math.cos(ang) + qx * Math.sin(ang)) * rr;
          y = q.a[1] + dy * t + (py * Math.cos(ang) + qy * Math.sin(ang)) * rr;
          z = q.a[2] + dz * t + (pz * Math.cos(ang) + qz * Math.sin(ang)) * rr;
        } else if (q.k === 'e') {
          var th = R() * 6.283, ph = Math.acos(2 * R() - 1);
          x = q.c[0] + q.r[0] * Math.sin(ph) * Math.cos(th); y = q.c[1] + q.r[1] * Math.cos(ph); z = q.c[2] + q.r[2] * Math.sin(ph) * Math.sin(th);
        } else {
          var an = R() * 6.283, rx = Math.cos(an) * q.r, rz = Math.sin(an) * q.r;
          x = q.c[0] + rx * Math.sin(q.t) * .3; y = q.c[1] + rx * Math.cos(q.t); z = q.c[2] + rz;
          x += (R() - .5) * .06;
        }
        set(a, i, x * .9, y * .9 + .2, z * .9);
      }
      return a;
    })()
  };

  var pos = new Float32Array(SHAPES.sphere), from = new Float32Array(N * 3), to = SHAPES.sphere;
  var col = new Float32Array(N * 3);
  var PAL = [[.996, .086, .086], [.992, .396, .031], [.996, .616, .004], [.788, .067, .059], [.184, .663, .839]];
  for (var i = 0; i < N; i++) { var c = PAL[i % 11 === 0 ? 4 : (i * 7) % 4]; col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  var dot = document.createElement('canvas'); dot.width = dot.height = 64;
  var dx = dot.getContext('2d'), gr = dx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  dx.fillStyle = gr; dx.fillRect(0, 0, 64, 64);
  var mat = new THREE.PointsMaterial({ size: small ? .085 : .072, vertexColors: true, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, opacity: .95 });
  var group = new THREE.Group(); scene.add(group);
  group.add(new THREE.Points(geo, mat));

  scene.add(new THREE.AmbientLight(0xffffff, .6));
  var key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(4, 6, 8); scene.add(key);
  var cubes = [], CC = [0xFE1616, 0xFD6508, 0xFE9D01, 0x2FA9D6, 0xC9110F, 0xFE9D01];
  CC.forEach(function (hex, k) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(.36, .36, .36), new THREE.MeshStandardMaterial({ color: hex, roughness: .35, metalness: .1 }));
    m.userData = { r: 3.6 + (k % 3) * .5, sp: .25 + k * .05, ph: k / CC.length * 6.283, tilt: k % 2 ? .5 : -.4 };
    group.add(m); cubes.push(m);
  });

  var mix = { t: 1 }, side = { x: small ? 0 : 2.6 }, hs = { k: 0 }, spinY = 0;
  function morph(name, where) {
    if (!SHAPES[name]) name = 'sphere';
    // the handshake stops spinning and faces you, then pumps up and down
    if (hasG && !reduce) gsap.to(hs, { k: name === 'handshake' ? 1 : 0, duration: 1.4, ease: 'power2.inOut', overwrite: true }); else hs.k = name === 'handshake' ? 1 : 0;
    from.set(pos); to = SHAPES[name]; mix.t = reduce ? 1 : 0;
    var x = small ? 0 : where === 'left' ? -2.9 : where === 'center' ? 0 : 2.9;
    if (hasG && !reduce) {
      gsap.to(mix, { t: 1, duration: 1.6, ease: 'power3.inOut', overwrite: true });
      gsap.to(side, { x: x, duration: 1.6, ease: 'power3.inOut', overwrite: true });
      gsap.fromTo(group.scale, { x: .85, y: .85, z: .85 }, { x: 1, y: 1, z: 1, duration: 1.4, ease: 'elastic.out(1,.6)', overwrite: true });
    } else side.x = x;
  }
  window.TDMSculpture = { morph: morph };

  function size() { var w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);

  var px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });

  var clock = new THREE.Clock(), scrollV = 0, lastTop = page ? page.scrollTop : 0;
  (function frame() {
    requestAnimationFrame(frame);
    if (document.hidden || document.body.classList.contains('menu-open')) return;
    var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, k = mix.t;
    for (var i = 0; i < N * 3; i += 3) {
      var w = Math.sin(t * 1.2 + i * .013) * .03;
      pos[i] = from[i] + (to[i] - from[i]) * k + w;
      pos[i + 1] = from[i + 1] + (to[i + 1] - from[i + 1]) * k + w;
      pos[i + 2] = from[i + 2] + (to[i + 2] - from[i + 2]) * k;
    }
    geo.attributes.position.needsUpdate = true;
    var top = page ? page.scrollTop : 0; scrollV += ((top - lastTop) * .002 - scrollV) * .1; lastTop = top;
    px += (tx - px) * .05; py += (ty - py) * .05;
    var hk = hs.k;
    spinY += (dt * .18 + scrollV) * (1 - hk);
    var face = Math.round(spinY / 6.283) * 6.283 - .18 + px * .5;
    group.rotation.y = spinY + (face - spinY) * hk;
    group.rotation.x = .25 + py * .4 - hk * .2;
    group.position.x = side.x + px * .6;
    var pump = hk * Math.pow(Math.max(0, Math.sin(t * 1.5)), 3);              // a shake every couple of seconds
    group.position.y = -py * .4 + hk * (small ? 2.1 : 1.5) + Math.sin(t * 13) * .16 * pump;   // the hands sit above the headline
    group.rotation.z = Math.sin(t * 13) * .04 * pump;
    cubes.forEach(function (m) {
      var d = m.userData, a = t * d.sp + d.ph;
      m.position.set(Math.cos(a) * d.r, Math.sin(a * 1.3) * 1.2 + d.tilt, Math.sin(a) * d.r);
      m.rotation.x += dt * .8; m.rotation.y += dt * .6;
    });
    renderer.render(scene, camera);
  })();

  // sections → shapes
  var secs = [].slice.call(document.querySelectorAll('main [data-shape]')), current = null;
  function pick() {
    var mid = innerHeight * .5, best = null;
    secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) best = s; });
    if (best && best !== current) { current = best; morph(best.dataset.shape, best.dataset.side); }
  }
  (page || window).addEventListener('scroll', pick, { passive: true });
  setTimeout(pick, 60);
})();