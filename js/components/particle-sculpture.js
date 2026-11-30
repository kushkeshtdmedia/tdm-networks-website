/* ==========================================================================
   particle-sculpture.js — reusable three.js particle sculpture
   Put <div class="ps-bg"><canvas id="psCanvas"></canvas></div> first inside
   <main>, and give sections data-shape + data-side:
     data-shape: sphere | cube | wave | torus | helix | galaxy | grid | heart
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
    heart: (function () { var a = arr(); for (var i = 0; i < N; i++) { var t = R() * 6.283, s = .14 * Math.sqrt(R()) + .02; var x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); set(a, i, x * s * 1.1, y * s * 1.1 + .3, (R() - .5) * 1.2); } return a; })()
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

  var mix = { t: 1 }, side = { x: small ? 0 : 2.6 };
  function morph(name, where) {
    if (!SHAPES[name]) name = 'sphere';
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