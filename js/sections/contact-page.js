/* ==========================================================================
   contact-page.js — Contact page (contact.html)
   · hero: a 3D earth turns to India; every city sends a glowing arc to the
     Noida HQ, a paper plane circles the globe, drag to spin it
   · headline letters fly in from depth, stats count up, magnetic buttons
   · four channel cards rise in 3D, tilt with the pointer and flip over
   · the brief form floats on depth layers, tilts, and folds into a paper
     plane that flies off when sent
   · pan-India: a 3D ring of city names spins with the scroll
   ========================================================================== */
(function () {
  var hasG = typeof gsap !== 'undefined';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = hasG && typeof ScrollTrigger !== 'undefined';
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }
  if (hasG && typeof SplitText !== 'undefined') gsap.registerPlugin(SplitText);
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var page = document.getElementById('page');

  /* ============================ hero globe ============================ */
  var cv = document.getElementById('ctGlobe'), pinsEl = document.getElementById('ctPins');
  if (cv && typeof THREE !== 'undefined') (function () {
    var hero = cv.parentNode;
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 200);
    camera.position.set(0, 0, 11);
    scene.add(new THREE.AmbientLight(0xffffff, .8));
    var sun = new THREE.DirectionalLight(0xfff2e0, .8); sun.position.set(6, 5, 9); scene.add(sun);
    var rim = new THREE.DirectionalLight(0xFD6508, .5); rim.position.set(-8, -3, -4); scene.add(rim);

    function glowTex(rgb, a) {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(.45, 'rgba(' + rgb + ',' + a * .3 + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
    }
    var R = 2.6;
    function ll(lat, lng, r) {
      var la = lat * Math.PI / 180, lo = lng * Math.PI / 180;
      return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
    }

    // root (position on screen) > tilt (latitude) > spin (longitude) > earth
    var root = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
    scene.add(root); root.add(tilt); tilt.add(spin);
    var FOCUS_LAT = 21, FOCUS_LNG = 80;
    tilt.rotation.x = FOCUS_LAT * Math.PI / 180;
    var baseYaw = -FOCUS_LNG * Math.PI / 180;

    spin.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 64), new THREE.MeshStandardMaterial({ color: 0xFFF3E6, roughness: .9 })));
    // land dots: India in hot orange, the rest of the world soft
    var src = window.TDM_LAND || [], world = [], india = [];
    for (var i = 0; i < src.length; i += 2) {
      var la = src[i], lo = src[i + 1], p = ll(la, lo, R * 1.008);
      (la > 7 && la < 36 && lo > 67 && lo < 98 ? india : world).push(p.x, p.y, p.z);
    }
    function dots(arr, col, size) {
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: size, transparent: true, opacity: .95 }));
    }
    spin.add(dots(world, 0xE7A27A, .055));
    spin.add(dots(india, 0xFE1616, .1));
    // faint latitude rings
    for (var k = -2; k <= 2; k++) {
      var lr = R * Math.cos(k * .5) * 1.002, ring = new THREE.Mesh(new THREE.TorusGeometry(lr, .004, 4, 120), new THREE.MeshBasicMaterial({ color: 0xFD6508, transparent: true, opacity: .14 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = R * Math.sin(k * .5); spin.add(ring);
    }
    var atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('254,157,1', .5), transparent: true, depthWrite: false }));
    atmo.scale.set(R * 3.2, R * 3.2, 1); root.add(atmo);
    var halo = new THREE.Mesh(new THREE.TorusGeometry(R * 1.3, .014, 6, 200), new THREE.MeshBasicMaterial({ color: 0xFE1616, transparent: true, opacity: .45 }));
    halo.rotation.set(1.25, .2, 0); root.add(halo);

    // cities → Noida HQ
    var HQ = { n: 'Noida HQ', lat: 28.54, lng: 77.39 };
    var CITIES = [
      { n: 'Mumbai', lat: 19.08, lng: 72.88, l: 1 }, { n: 'Bengaluru', lat: 12.97, lng: 77.59, l: 1 }, { n: 'Kolkata', lat: 22.57, lng: 88.36, l: 1 },
      { n: 'Chennai', lat: 13.08, lng: 80.27 }, { n: 'Lucknow', lat: 26.85, lng: 80.95 }, { n: 'Jaipur', lat: 26.91, lng: 75.79 },
      { n: 'Hyderabad', lat: 17.39, lng: 78.49 }, { n: 'Ahmedabad', lat: 23.02, lng: 72.57 }, { n: 'Chandigarh', lat: 30.73, lng: 76.78 },
      { n: 'Pune', lat: 18.52, lng: 73.86 }, { n: 'Patna', lat: 25.59, lng: 85.14 }, { n: 'Guwahati', lat: 26.14, lng: 91.74 }
    ];
    var hqPos = ll(HQ.lat, HQ.lng, R * 1.01);
    var dotTex = glowTex('254,22,22', 1), ambTex = glowTex('254,157,1', 1);
    var hqGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false }));
    hqGlow.position.copy(hqPos); hqGlow.scale.set(.7, .7, 1); spin.add(hqGlow);
    var arcs = [];
    CITIES.forEach(function (c, i) {
      var a = ll(c.lat, c.lng, R * 1.01), mid = a.clone().add(hqPos).multiplyScalar(.5);
      mid.normalize().multiplyScalar(R * (1.06 + a.distanceTo(hqPos) * .28));
      var curve = new THREE.QuadraticBezierCurve3(a, mid, hqPos), pts = curve.getPoints(60);
      var g = new THREE.BufferGeometry().setFromPoints(pts);
      var line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: i % 2 ? 0xFD6508 : 0xFE1616, transparent: true, opacity: .85 }));
      g.setDrawRange(0, 0); spin.add(line);
      var spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: ambTex, transparent: true, depthWrite: false }));
      spark.scale.set(.28, .28, 1); spin.add(spark);
      var city = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false }));
      city.position.copy(a); city.scale.set(.26, .26, 1); spin.add(city);
      arcs.push({ curve: curve, geo: g, spark: spark, pos: a, t: -i * .35, c: c });
    });

    // labels (HQ + main cities)
    var labels = [];
    function addLabel(name, pos, hq) {
      var el = document.createElement('span'); el.className = 'ct-pin' + (hq ? ' hq' : ''); el.innerHTML = '<i></i>' + name;
      pinsEl.appendChild(el); labels.push({ el: el, pos: pos, hq: hq });
    }
    addLabel(HQ.n, hqPos, true);
    arcs.forEach(function (a) { if (a.c.l) addLabel(a.c.n, a.pos, false); });

    // a paper plane circling the globe
    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .32, -.2, 0, -.2, 0, .02, -.12, 0, 0, .32, .2, 0, -.2, 0, .02, -.12, 0, 0, .32, 0, .02, -.12, 0, -.1, -.16], 3));
    pg.computeVertexNormals();
    var plane = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0xFD6508, side: THREE.DoubleSide, roughness: .5, emissive: 0xFD6508, emissiveIntensity: .2 }));
    var planeOrbit = new THREE.Group(); planeOrbit.rotation.set(.5, 0, -.35); root.add(planeOrbit); planeOrbit.add(plane);
    var trailPts = []; for (var t = 0; t < 40; t++) trailPts.push(new THREE.Vector3());
    var trailGeo = new THREE.BufferGeometry().setFromPoints(trailPts);
    var trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xFE9D01, transparent: true, opacity: .5 })); planeOrbit.add(trail);

    // stars
    var sp = [];
    for (var s = 0; s < 500; s++) { var u = Math.random() * 2 - 1, th = Math.random() * 6.283, rr = 30 + Math.random() * 30, q = Math.sqrt(1 - u * u); sp.push(rr * q * Math.cos(th), rr * u, rr * q * Math.sin(th) - 20); }
    var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xE0A060, size: .16, transparent: true, opacity: .7 })));

    var wide = true;
    function size() {
      var w = cv.clientWidth, h = cv.clientHeight; wide = w >= 760;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // shift the picture (not the globe) so India still faces you head-on
      camera.setViewOffset(w, h, wide ? -w * .24 : 0, wide ? 0 : h * .24, w, h);
      camera.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);

    // drag to spin; it eases back to India when released
    var drag = null, yawOff = 0, pitchOff = 0, introYaw = reduce ? 0 : -2.6, introScale = { v: reduce ? 1 : .55 };
    var px = 0, py = 0, tx = 0, ty = 0;
    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yo: yawOff, po: pitchOff }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      yawOff = drag.yo + (e.clientX - drag.x) * .006; pitchOff = Math.max(-.6, Math.min(.6, drag.po + (e.clientY - drag.y) * .004));
    });
    addEventListener('pointerup', function () { drag = null; });
    hero.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    if (hasG && !reduce) {
      gsap.to({ v: introYaw }, { v: 0, duration: 3, ease: 'expo.out', delay: .2, onUpdate: function () { introYaw = this.targets()[0].v; } });
      gsap.to(introScale, { v: 1, duration: 2.4, ease: 'expo.out', delay: .2 });
      gsap.from(pinsEl, { opacity: 0, duration: 1, delay: 1.8 });
    }

    var clock = new THREE.Clock(), tmp = new THREE.Vector3(), nrm = new THREE.Vector3(), camDir = new THREE.Vector3();
    (function frame() {
      requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains('menu-open')) return;
      var r = hero.getBoundingClientRect(); if (r.bottom < 0) return;
      var dt = Math.min(clock.getDelta(), .05), tt = clock.elapsedTime;
      if (!drag) { yawOff *= .96; pitchOff *= .96; }
      px += (tx - px) * .05; py += (ty - py) * .05;
      spin.rotation.y = baseYaw + introYaw + yawOff + Math.sin(tt * .25) * .12 + px * .35;
      tilt.rotation.x = FOCUS_LAT * Math.PI / 180 + pitchOff + py * .2;
      root.scale.setScalar((wide ? 1 : .62) * introScale.v);
      root.rotation.z = Math.sin(tt * .3) * .03;
      halo.rotation.z += dt * .15;
      hqGlow.scale.setScalar(.6 + Math.sin(tt * 4) * .2);
      // arcs draw in, a spark rides each one to Noida
      arcs.forEach(function (a) {
        a.t += dt * .45; var k = a.t % 2.6;
        if (a.t < 0) { a.geo.setDrawRange(0, 0); a.spark.visible = false; return; }
        a.geo.setDrawRange(0, Math.floor(Math.min(1, k) * 61));
        a.spark.visible = k < 1.6;
        a.spark.position.copy(a.curve.getPoint(Math.min(1, k / 1.6)));
      });
      // plane
      var pa = tt * .55, PR = R * 1.32;
      plane.position.set(Math.cos(pa) * PR, Math.sin(pa * 2) * .25, Math.sin(pa) * PR);
      tmp.set(-Math.sin(pa), Math.cos(pa * 2) * .5 * .25 * 2, Math.cos(pa)).add(plane.position);
      plane.lookAt(planeOrbit.localToWorld(tmp.clone()));
      plane.rotateZ(Math.sin(pa * 2) * .5);
      var tp = trailGeo.attributes.position;
      for (var j = 39; j > 0; j--) tp.setXYZ(j, tp.getX(j - 1), tp.getY(j - 1), tp.getZ(j - 1));
      tp.setXYZ(0, plane.position.x, plane.position.y, plane.position.z); tp.needsUpdate = true;
      renderer.render(scene, camera);
      // labels
      var W = cv.clientWidth, H = cv.clientHeight;
      labels.forEach(function (l) {
        tmp.copy(l.pos); spin.localToWorld(tmp);
        root.getWorldPosition(nrm); nrm.subVectors(tmp, nrm).normalize();
        camDir.subVectors(camera.position, tmp).normalize();
        var facing = nrm.dot(camDir), v = tmp.project(camera);
        var x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H;
        l.el.style.transform = l.hq ? 'translate(' + (x - l.el.offsetWidth - 12).toFixed(1) + 'px,' + (y - 34).toFixed(1) + 'px)' : 'translate(' + (x + 10).toFixed(1) + 'px,' + (y - 12).toFixed(1) + 'px)';
        l.el.style.opacity = facing < .15 ? 0 : Math.min(1, (facing - .15) * 3).toFixed(2);
      });
    })();
  })();

  if (!hasG) return;

  /* ============================ hero text ============================ */
  var h1 = document.querySelector('.ct-h1');
  if (!reduce && h1 && typeof SplitText !== 'undefined') {
    var spl = SplitText.create(h1, { type: 'chars,words', charsClass: 'ch' });
    gsap.from(spl.chars, { opacity: 0, z: -600, y: 60, rotationX: -90, rotationY: function () { return gsap.utils.random(-60, 60); },
      duration: 1.1, ease: 'expo.out', stagger: { each: .025, from: 'random' }, delay: .15 });
    spl.chars.forEach(function (ch) {
      ch.addEventListener('pointerenter', function () {
        gsap.fromTo(ch, { y: 0, rotationX: 0 }, { y: -16, rotationX: 360, duration: .7, ease: 'back.out(2)', onComplete: function () { gsap.to(ch, { y: 0, duration: .4, ease: 'bounce.out' }); } });
      });
    });
  }
  if (!reduce) gsap.from(['.ct-crumbs', '.ct-lede', '.ct-hero .ct-cta-row > *', '.ct-stats li', '.ct-hq-tag'], { opacity: 0, y: 30, duration: .9, stagger: .08, ease: 'power3.out', delay: .7 });
  $('.ct-stats b').forEach(function (b) {
    var o = { v: 0 }, n = +b.dataset.n;
    gsap.to(o, { v: n, duration: 1.8, delay: 1, ease: 'power2.out', onUpdate: function () { b.textContent = Math.round(o.v) + (n >= 10 ? '+' : ''); } });
  });
  // magnetic buttons
  $('.ct-magnet').forEach(function (b) {
    var mx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), my = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .45); });
    b.addEventListener('pointerleave', function () { mx(0); my(0); });
  });
  if (!reduce && hasST) gsap.to('.ct-hero-in', { yPercent: -16, opacity: .25, ease: 'none', scrollTrigger: { trigger: '.ct-hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ============================ channel cards ============================ */
  var cards = $('.ct-card');
  if (!reduce && hasST) gsap.from(cards, { opacity: 0, rotationX: -80, rotationY: function (i) { return (i - 1.5) * 20; }, z: -300, y: 80, transformOrigin: '50% 100%',
    duration: 1.1, stagger: .12, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.ct-cards', start: 'top 85%' } });
  cards.forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(c, { rotationX: -y * 14, rotationY: x * 10, z: 30, duration: .4, ease: 'power3.out', overwrite: 'auto' });
    });
    c.addEventListener('pointerleave', function () { gsap.to(c, { rotationX: 0, rotationY: 0, z: 0, duration: .9, ease: 'elastic.out(1,.6)', overwrite: 'auto' }); });
    c.addEventListener('click', function (e) { if (!e.target.closest('a') && matchMedia('(hover: none)').matches) c.classList.toggle('flip'); });
  });

  /* ============================ the brief ============================ */
  var form = document.getElementById('ctForm'), sent = document.getElementById('ctSent'), plane = document.getElementById('ctPlane'), again = document.getElementById('ctAgain');
  if (form) {
    if (!reduce && hasST) {
      gsap.from(form, { opacity: 0, z: -400, rotationY: -28, rotationX: 10, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: form, start: 'top 85%' } });
      gsap.from(form.querySelectorAll('.ct-layer'), { opacity: 0, z: -120, y: 30, duration: .8, stagger: .08, ease: 'power3.out', delay: .3, scrollTrigger: { trigger: form, start: 'top 85%' } });
      gsap.from('.ct-next li', { opacity: 0, rotationY: -70, x: -40, duration: .9, stagger: .12, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.ct-next', start: 'top 85%' } });
      gsap.from('.ct-next b', { scale: 0, rotation: -180, duration: .8, stagger: .12, ease: 'back.out(2)', scrollTrigger: { trigger: '.ct-next', start: 'top 80%' } });
    }
    if (!reduce) {
      var tX = gsap.quickTo(form, 'rotationY', { duration: .8, ease: 'power3.out' }), tY = gsap.quickTo(form, 'rotationX', { duration: .8, ease: 'power3.out' });
      form.addEventListener('pointermove', function (e) { var r = form.getBoundingClientRect(); tX(((e.clientX - r.left) / r.width - .5) * 10); tY(-((e.clientY - r.top) / r.height - .5) * 8); });
      form.addEventListener('pointerleave', function () { tX(0); tY(0); });
      // pills pop when picked
      $('.ct-pills input', form).forEach(function (inp) {
        inp.addEventListener('change', function () { if (inp.checked) gsap.fromTo(inp.nextElementSibling, { scale: .8, z: 0 }, { scale: 1, z: 40, duration: .5, ease: 'back.out(3)' }); });
      });
    }
    function bad(el, on) { el.closest('.ct-field').classList.toggle('bad', on); }
    $('input, textarea', form).forEach(function (el) { el.addEventListener('input', function () { if (el.closest('.ct-field')) bad(el, false); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, n = form.elements.name, m = form.elements.email, msg = form.elements.message;
      if (!n.value.trim()) { bad(n, true); ok = false; } else bad(n, false);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value.trim())) { bad(m, true); ok = false; } else bad(m, false);
      if (!msg.value.trim()) { bad(msg, true); ok = false; } else bad(msg, false);
      if (!ok) { gsap.fromTo(form, { x: -12 }, { x: 0, duration: .6, ease: 'elastic.out(1,.3)' }); return; }
      // TODO: send the data to your endpoint here, e.g. fetch('/api/enquiry', { method: 'POST', body: new FormData(form) })
      if (reduce) { form.style.display = 'none'; sent.classList.add('on'); return; }
      gsap.timeline()
        .to(form, { rotationX: 75, scaleY: .15, scaleX: .4, opacity: 0, duration: .7, ease: 'power3.in', transformOrigin: '50% 50%' })
        .set(form, { display: 'none' })
        .fromTo(plane, { opacity: 1, x: 0, y: 0, scale: .4, rotation: 0 }, { scale: 1.2, duration: .3, ease: 'back.out(3)' }, '-=.15')
        .to(plane, { x: innerWidth * .6, y: -innerHeight * .7, rotation: -20, scale: .3, duration: 1.1, ease: 'power2.in' })
        .set(plane, { opacity: 0 })
        .add(function () { sent.classList.add('on'); }, '-=.5')
        .fromTo(sent, { opacity: 0, rotationY: -90, z: -200 }, { opacity: 1, rotationY: 0, z: 0, duration: 1, ease: 'expo.out' }, '-=.5')
        .from('.ct-sent-ico', { scale: 0, rotation: -180, duration: .8, ease: 'back.out(2.4)' }, '-=.7')
        .from(['.ct-sent b', '.ct-sent p', '.ct-sent .btn'], { opacity: 0, y: 20, stagger: .08, duration: .5 }, '-=.5');
    });
    if (again) again.addEventListener('click', function () {
      form.reset(); sent.classList.remove('on');
      gsap.set(form, { clearProps: 'all' });
      if (!reduce) gsap.from(form, { opacity: 0, z: -300, rotationY: 20, duration: 1, ease: 'expo.out' });
    });
  }

  /* ============================ pan-India ring ============================ */
  var ring = document.getElementById('ctRing');
  if (ring) {
    var CITY = [['Delhi NCR', 'Capital region'], ['Lucknow', 'Uttar Pradesh'], ['Mumbai', 'Maharashtra'], ['Kolkata', 'West Bengal'], ['Bengaluru', 'Karnataka'], ['Jaipur', 'Rajasthan'],
      ['Hyderabad', 'Telangana'], ['Chandigarh', 'Punjab'], ['Patna', 'Bihar'], ['Ahmedabad', 'Gujarat'], ['Chennai', 'Tamil Nadu'], ['Guwahati', 'Assam']];
    var items = CITY.map(function (c) { var d = document.createElement('div'); d.className = 'ct-city'; d.innerHTML = c[0] + '<small>' + c[1] + '</small>'; ring.appendChild(d); return d; });
    var ringR = 0, ang = 0, vel = 0, lastTop = page ? page.scrollTop : 0;
    // each name gets a slot as wide as itself, so long names never overlap
    function place() {
      var phone = innerWidth < 760, gap = phone ? 22 : 40, N = items.length;
      ring.style.setProperty('--fz', 1);
      var ws = items.map(function (d) { return d.offsetWidth; });
      var total = ws.reduce(function (a, b) { return a + b + gap; }, 0);
      var maxR = phone ? innerWidth * .62 : Math.min(560, innerWidth * .4);
      var sc = Math.min(1, maxR / (total / (2 * Math.PI)));
      ring.style.setProperty('--fz', sc.toFixed(3));
      ringR = total * sc / (2 * Math.PI);
      var at = 0;
      items.forEach(function (d, i) {
        var w = ws[i] * sc, deg = (at + (w + gap * sc) / 2) / ringR * 180 / Math.PI;
        d.style.marginLeft = (-w / 2) + 'px';
        d.style.transform = 'rotateY(' + deg.toFixed(2) + 'deg) translateZ(' + ringR.toFixed(1) + 'px)';
        at += w + gap * sc;
      });
    }
    place(); addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    gsap.ticker.add(function (time, dt) {
      var top = page ? page.scrollTop : 0; vel += ((top - lastTop) * .08 - vel) * .1; lastTop = top;
      if (!reduce) ang += dt * .012 + vel;
      ring.style.transform = 'rotateX(-18deg) rotateY(' + ang.toFixed(2) + 'deg)';
    });
    if (!reduce && hasST) gsap.from('.ct-core', { scale: 0, rotation: -120, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.ct-ring-wrap', start: 'top 80%' } });
  }

  /* ============================ end + progress ============================ */
  var end = document.querySelector('.ct-end'), l1 = document.querySelector('.ce-l1');
  if (end && l1) {
    // each word of "Your next campaign" flips up on its own
    l1.innerHTML = l1.textContent.trim().split(/\s+/).map(function (w, i) { return '<span class="ce-w" style="--i:' + i + '">' + w + '</span>'; }).join(' ');
    if (reduce || !('IntersectionObserver' in window)) end.classList.add('in');
    else {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { end.classList.add('in'); io.disconnect(); } });
      }, { threshold: .3 });
      io.observe(end);
    }
  }
  if (hasST) {
    var bar = document.createElement('div'); bar.className = 'ct-top-prog'; document.body.appendChild(bar);
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { bar.style.transform = 'scaleX(' + s.progress.toFixed(4) + ')'; } });
  }
})();