/* ==========================================================================
   hero-cubes.js — drifting TDM cubes behind the banner (three.js)
   Sits on #scene (behind the earth). Cubes fade where they pass behind the
   headline, pause while the menu is open or the banner is off screen.
   ========================================================================== */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.getElementById('scene');
  var running = false, renderer, scene, camera, field, clock;
  var cubes = [], ok = false;

  // light cubes: ivory faces, "TDM" + rim in the brand colour
  var BRAND = {
    orange: { hex: 0xFD6508, tint: '#FFE6D3' },
    amber:  { hex: 0xFE9D01, tint: '#FFF0D2' },
    red:    { hex: 0xFE1616, tint: '#FFE1DE' },
    azure:  { hex: 0x54C4E9, tint: '#DDF3FB' }
  };

  /* --- light "TDM" face texture, drawn once per brand colour --- */
  function faceTexture(hex, tint) {
    var s = 384, c = document.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d');
    var css = '#' + hex.toString(16).padStart(6, '0');

    // soft ivory face with a whisper of the brand colour
    var bg = g.createLinearGradient(0, 0, s, s);
    bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(.6, '#FFFBF6'); bg.addColorStop(1, tint);
    g.fillStyle = bg; g.fillRect(0, 0, s, s);

    // thin brand-colour rim + inner hairline
    g.strokeStyle = css; g.lineWidth = 10; g.strokeRect(14, 14, s - 28, s - 28);
    g.globalAlpha = .35; g.lineWidth = 3; g.strokeRect(34, 34, s - 68, s - 68); g.globalAlpha = 1;

   
    g.shadowBlur = 0; g.shadowOffsetY = 0;

    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    return t;
  }

  function initScene() {
    if (typeof THREE === 'undefined') { canvas.style.display = 'none'; return false; }
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: (window.devicePixelRatio || 1) < 2,
        alpha: true, powerPreference: 'high-performance'
      });
    } catch (e) { canvas.style.display = 'none'; return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));

    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xFBF7F2, 20, 48);
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 15);
    clock = new THREE.Clock();
    field = new THREE.Group(); scene.add(field);

    // bright, soft lighting so the light cubes never go grey
    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    var key = new THREE.DirectionalLight(0xFFF6EC, 0.55); key.position.set(5, 8, 9); scene.add(key);
    var fill = new THREE.DirectionalLight(0xFFE3CC, 0.25); fill.position.set(-8, -2, 5); scene.add(fill);

    var box = new THREE.BoxGeometry(1, 1, 1);
    var edgeGeo = new THREE.EdgesGeometry(box);
    var edgeMat = new THREE.LineBasicMaterial({ color: 0xFD6508, transparent: true, opacity: .45 });

    // one textured + one plain material per colour, shared across every cube
    var matTex = {}, matFlat = {};
    Object.keys(BRAND).forEach(function (k) {
      matTex[k] = new THREE.MeshStandardMaterial({
        map: faceTexture(BRAND[k].hex, BRAND[k].tint), roughness: .7, metalness: 0,
        emissive: 0xffffff, emissiveIntensity: .12
      });
      matFlat[k] = new THREE.MeshStandardMaterial({ color: BRAND[k].hex, roughness: .68, metalness: .05 });
    });

    // x spans the full hero; anything sitting behind the headline is pushed deep and kept small
    var layout = [
      { p: [-8.4,  2.7, -5.6], s: 1.35, c: 'azure',  v: .22 },
      { p: [-6.3, -2.0, -4.8], s: 1.55, c: 'amber',  v: .20 },
      { p: [-4.4,  3.5, -6.2], s: 1.00, c: 'red',    v: .30 },
      { p: [-3.0, -3.4, -4.0], s: 1.10, c: 'orange', v: .26 },
      { p: [-1.2,  1.6, -5.0], s: 1.30, c: 'orange', v: .20 },
      { p: [ 0.4, -1.1, -3.2], s: 0.95, c: 'azure',  v: .32 },
      { p: [ 1.8,  3.3, -2.4], s: 1.15, c: 'amber',  v: .26, edge: 1 },
      { p: [ 2.7,  0.9,  1.0], s: 2.05, c: 'orange', v: .17, edge: 1 },
      { p: [ 4.5, -1.9,  0.2], s: 1.65, c: 'azure',  v: .19, edge: 1 },
      { p: [ 3.7, -3.5, -1.6], s: 1.05, c: 'red',    v: .29 },
      { p: [ 6.0,  2.4, -1.4], s: 1.40, c: 'red',    v: .22, edge: 1 },
      { p: [ 6.8, -0.6,  1.6], s: 0.85, c: 'amber',  v: .36 },
      { p: [ 8.0,  1.3, -2.8], s: 1.25, c: 'amber',  v: .24, edge: 1 },
      { p: [ 8.8, -2.7, -2.0], s: 1.05, c: 'orange', v: .28 },
      { p: [ 1.1, -2.5,  2.2], s: 0.78, c: 'red',    v: .40 }
    ];

    layout.forEach(function (d, i) {
      var mat = matTex[d.c].clone();
      mat.transparent = true; mat.opacity = 1;
      var m = new THREE.Mesh(box, mat);
      m.position.set(d.p[0], d.p[1], d.p[2]);
      m.scale.setScalar(d.s);
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      m.userData = {
        v: d.v,
        ax: .35 + Math.random() * .55, ay: .55 + Math.random() * .7, az: .18 + Math.random() * .35,
        home: d.p.slice(), s0: d.s,
        ph: i * 1.13, sp: .16 + Math.random() * .16,
        dir: i % 4 === 0 ? -1 : 1,
        trav: .42 + Math.random() * .40,
        ampY: .45 + Math.random() * .85,
        dim: 1, edges: null,
        small: d.s < 1, deep: d.p[2] < -4
      };
      if (d.edge) {
        var el = new THREE.LineSegments(edgeGeo, edgeMat.clone());
        m.userData.edges = el; m.add(el);
      }
      field.add(m); cubes.push(m);
    });


    resize();
    return true;
  }

  function resize() {
    if (!renderer) return;
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    var mobile = w < 980;
    camera.position.z = mobile ? 21 : 15;
    field.position.x = mobile ? -1.6 : 0;
    field.scale.setScalar(mobile ? .9 : 1);
    cubes.forEach(function (c) { if (c.userData.small && c.userData.deep) c.visible = !mobile; });
    SPAN = mobile ? 11 : Math.max(11, camera.aspect * 7.2);
    measure();
    camera.updateProjectionMatrix();
  }

  var zones = [], SPAN = 13;
  function measure() {
    zones = [];
    ['.col-left'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.width > 0) zones.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    });
  }
  var _wp = (typeof THREE !== 'undefined') ? new THREE.Vector3() : null;

  var px = 0, py = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) {
    tx = e.clientX / window.innerWidth - .5;
    ty = e.clientY / window.innerHeight - .5;
  }, { passive: true });

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;

    var W = window.innerWidth, H = window.innerHeight;

    for (var i = 0; i < cubes.length; i++) {
      var c = cubes[i], u = c.userData;
      c.rotation.x += dt * u.v * u.ax * .72;
      c.rotation.y += dt * u.v * u.ay * .72;
      c.rotation.z += dt * u.v * u.az * .72;

      // cross the full hero, then wrap round off-screen
      u.home[0] += dt * u.trav * u.dir;
      if (u.home[0] > SPAN) u.home[0] = -SPAN;
      else if (u.home[0] < -SPAN) u.home[0] = SPAN;

      c.position.x = u.home[0];
      c.position.y = u.home[1] + Math.sin(t * u.sp * 1.5 + u.ph) * u.ampY;
      c.position.z = u.home[2] + Math.cos(t * u.sp * .8 + u.ph) * .4;

      // fade back where it would sit over the copy
      c.getWorldPosition(_wp); _wp.project(camera);
      var sx = (_wp.x * .5 + .5) * W, sy = (-_wp.y * .5 + .5) * H;
      var pad = 46 * u.s0, feather = 150, over = 0;
      for (var z = 0; z < zones.length; z++) {
        var q = zones[z];
        var dx = Math.max(q.l - pad - sx, 0, sx - (q.r + pad));
        var dy = Math.max(q.t - pad - sy, 0, sy - (q.b + pad));
        var d = Math.sqrt(dx * dx + dy * dy);
        var k = 1 - Math.min(d / feather, 1);
        if (k > over) over = k;
      }
      var target = (1 - over * over * .84) * .85;  // bold outside, light over the text
      u.dim += (target - u.dim) * Math.min(dt * 5, 1);
      c.material.opacity = u.dim;
      if (u.edges) u.edges.material.opacity = .5 * u.dim;
    }

    px += (tx - px) * .045; py += (ty - py) * .045;
    field.rotation.y = px * .30;
    field.rotation.x = py * .20;

    renderer.render(scene, camera);
  }
  function start() { if (!running && renderer) { running = true; clock.start(); frame(); } }
  function stop() { running = false; }

  var sTick = false;
  (document.getElementById('page') || window).addEventListener('scroll', function () {
    if (sTick) return; sTick = true;
    requestAnimationFrame(function () { measure(); sTick = false; });
  }, { passive: true });

  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 120); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

  function boot() {
    ok = initScene();
    if (!ok) return;
    if (reduce || typeof gsap === 'undefined') { renderer.render(scene, camera); return; }
    cubes.forEach(function (c) { c.scale.setScalar(.001); });
    function go() {
      gsap.to(cubes.map(function (c) { return c.scale; }), {
        x: function (i) { return cubes[i].userData.s0; },
        y: function (i) { return cubes[i].userData.s0; },
        z: function (i) { return cubes[i].userData.s0; },
        duration: 1.3, ease: 'expo.out', stagger: { each: .05, from: 'random' }, delay: .2
      });
      measure();
    }
    start();
    if (window.__tdmReady) go(); else window.addEventListener('tdm:ready', go, { once: true });
  }

  // pause while the menu covers the page or the banner is scrolled away
  new MutationObserver(function () {
    document.body.classList.contains('menu-open') ? stop() : start();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    es[0].isIntersecting && !document.body.classList.contains('menu-open') ? start() : stop();
  }, { threshold: .02 }).observe(hero);

  // wait for Archivo so "TDM" on the cube faces renders in the brand face
  if (document.fonts && document.fonts.ready) {
    var done = false;
    var once = function () { if (!done) { done = true; boot(); } };
    document.fonts.ready.then(once);
    setTimeout(once, 1200);
  } else { boot(); }
})();