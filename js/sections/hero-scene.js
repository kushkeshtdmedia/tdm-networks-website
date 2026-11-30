/* home hero — drifting TDM cubes (three.js) + intro timeline (GSAP) */

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.getElementById('scene');
  var running = false, renderer, scene, camera, field, clock;
  var cubes = [], shell, ok = false;

  var BRAND = {
    orange: { hex: 0xFD6508, ink: '#1A0E04' },
    amber:  { hex: 0xFE9D01, ink: '#1A1204' },
    red:    { hex: 0xFE1616, ink: '#FFF4F2' },
    azure:  { hex: 0x54C4E9, ink: '#08222B' }
  };

  /* --- "TDM" face texture, drawn once per brand colour --- */
  function faceTexture(hex, ink) {
    var s = 384, c = document.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d');
    var css = '#' + hex.toString(16).padStart(6, '0');

    g.fillStyle = css; g.fillRect(0, 0, s, s);

    var sheen = g.createLinearGradient(0, 0, s, s);
    sheen.addColorStop(0, 'rgba(255,255,255,.18)');
    sheen.addColorStop(.55, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,.22)');
    g.fillStyle = sheen; g.fillRect(0, 0, s, s);

    g.strokeStyle = 'rgba(0,0,0,.26)'; g.lineWidth = 12;
    g.strokeRect(18, 18, s - 36, s - 36);

    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 168px Archivo, system-ui, sans-serif';
    var word = 'TDM', track = 6, widths = [], total = 0;
    for (var i = 0; i < word.length; i++) { widths[i] = g.measureText(word[i]).width; total += widths[i]; }
    total += track * (word.length - 1);
    var x = s / 2 - total / 2;
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
    g.fillStyle = ink;
    for (var j = 0; j < word.length; j++) {
      g.fillText(word[j], x + widths[j] / 2, s / 2 + 2);
      x += widths[j] + track;
    }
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

    scene.add(new THREE.AmbientLight(0xffffff, 0.52));
    var key = new THREE.DirectionalLight(0xFFF1E2, 1.0); key.position.set(5, 8, 9); scene.add(key);
    var fill = new THREE.DirectionalLight(0x54C4E9, 0.28); fill.position.set(-8, -2, 5); scene.add(fill);
    var rim = new THREE.DirectionalLight(0xFD6508, 0.60); rim.position.set(-4, 3, -6); scene.add(rim);

    var box = new THREE.BoxGeometry(1, 1, 1);
    var edgeGeo = new THREE.EdgesGeometry(box);
    var edgeMat = new THREE.LineBasicMaterial({ color: 0x120B04, transparent: true, opacity: .5 });

    // one textured + one plain material per colour, shared across every cube
    var matTex = {}, matFlat = {};
    Object.keys(BRAND).forEach(function (k) {
      matTex[k] = new THREE.MeshStandardMaterial({
        map: faceTexture(BRAND[k].hex, BRAND[k].ink), roughness: .52, metalness: .08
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

    shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.4, 2),
      new THREE.MeshBasicMaterial({ color: 0xFD6508, wireframe: true, transparent: true, opacity: .26 })
    );
    shell.position.set(4.2, .4, -1.2);
    field.add(shell);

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
    ['.col-left', '.panel'].forEach(function (sel) {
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
      var target = 1 - over * over * .84;          // bold outside, light over the text
      u.dim += (target - u.dim) * Math.min(dt * 5, 1);
      c.material.opacity = u.dim;
      if (u.edges) u.edges.material.opacity = .5 * u.dim;
    }
    shell.rotation.y += dt * .11;
    shell.rotation.x += dt * .045;

    px += (tx - px) * .045; py += (ty - py) * .045;
    field.rotation.y = px * .30;
    field.rotation.x = py * .20;

    renderer.render(scene, camera);
  }
  function start() { if (!running && renderer) { running = true; clock.start(); frame(); } }
  function stop() { running = false; }
  window.__heroPlay = function () { if (ok) start(); };
  window.__heroStop = stop;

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

    var lines = document.querySelectorAll('h1 .ln > span');
    var fades = document.querySelectorAll('.js-fade');
    var bars  = document.querySelectorAll('#bars span');
    var fig   = document.getElementById('figure');

    if (reduce || typeof gsap === 'undefined') {
      if (ok) renderer.render(scene, camera);
      fig.textContent = '$142.8M+';
      return;
    }

    gsap.set(lines, { yPercent: 108 });
    gsap.set(fades, { opacity: 0, y: 18 });
    gsap.set('.js-panel', { opacity: 0, x: 26 });
    gsap.set('.logo', { opacity: 0, y: -10 });
    gsap.set(bars, { scaleY: 0 });

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (ok) {
      cubes.forEach(function (c) { c.scale.setScalar(.001); });
      shell.scale.setScalar(.001);
      tl.to(cubes.map(function (c) { return c.scale; }), {
        x: function (i) { return cubes[i].userData.s0; },
        y: function (i) { return cubes[i].userData.s0; },
        z: function (i) { return cubes[i].userData.s0; },
        duration: 1.3, ease: 'expo.out', stagger: { each: .05, from: 'random' }
      }, .1)
      .to(shell.scale, { x: 1, y: 1, z: 1, duration: 1.3, ease: 'expo.out' }, .4);
    }

    tl.to('.logo', { opacity: 1, y: 0, duration: .7 }, .05)
      .to(lines, { yPercent: 0, duration: .95, stagger: .075, ease: 'expo.out' }, .12)
      .to(fades, { opacity: 1, y: 0, duration: .7, stagger: .09 }, .58)
      .to('.js-panel', { opacity: 1, x: 0, duration: .8 }, .72)
      .to(bars, { scaleY: 1, duration: .55, stagger: .035, ease: 'power2.out' }, .98)
      .to({ n: 0 }, {
        n: 142.8, duration: 1.7, ease: 'power2.out',
        onUpdate: function () { fig.textContent = '$' + this.targets()[0].n.toFixed(1) + 'M+'; }
      }, .82);

    tl.eventCallback('onComplete', measure);
    if (ok) start();
  }

  // wait for Archivo so "TDM" on the cube faces renders in the brand face
  if (document.fonts && document.fonts.ready) {
    var done = false;
    var go = function () { if (!done) { done = true; boot(); } };
    document.fonts.ready.then(go);
    setTimeout(go, 1200);
  } else { boot(); }
})();


/* pause the hero WebGL scene while the menu covers it */
(function () {
  new MutationObserver(function () {
    var on = document.body.classList.contains('menu-open');
    if (on) { window.__heroStop && window.__heroStop(); }
    else { window.__heroPlay && window.__heroPlay(); }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();

/* pause while the hero is scrolled off screen */
(function () {
  // hero WebGL only runs while the hero is on screen
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { window.__heroPlay && window.__heroPlay(); }
        else { window.__heroStop && window.__heroStop(); }
      });
    }, { threshold: 0.02 }).observe(hero);
  }
})();
