/* ==========================================================================
   digital.js — Digital Marketing page animations (GSAP + ScrollTrigger)
   · page: scroll progress bar on top + a cursor ring that grows on links
   · hero: letters fly in from depth, glow follows the pointer, magnetic CTA
   · ribbon leans with scroll speed; overview tiles flip up and tilt
   · THE SOLAR SYSTEM (desktop): a 3D earth with the nine services orbiting
     it as planets. Scrolling flies the camera round the earth to each
     planet; its details float in on depth layers and tilt with the pointer.
     Click a planet label or a dot to jump to it.
   · phones: the services stack as cards that unfold in 3D as you scroll
   · process line draws, steps fold down, FAQ and closing CTA rise in
   ========================================================================== */
(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = typeof ScrollTrigger !== 'undefined';
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }
  if (typeof SplitText !== 'undefined') gsap.registerPlugin(SplitText);
  var $ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var page = document.getElementById('page');
  var sculpt = function (shape, side) { if (window.TDMSculpture) window.TDMSculpture.morph(shape, side); };

  /* ======================= the services' solar system ======================= */
  var sec = document.getElementById('dmRingSec');
  var slots = $('.dm-slot'), arts = slots.map(function (s) { return s.querySelector('.dm-svc'); });
  var ringMode = sec && innerWidth >= 900 && !reduce && typeof THREE !== 'undefined';

  if (ringMode) (function () {
    sec.classList.add('dm-ring-sec', 'is-ring');
    // the stage is pinned by hand (no CSS sticky, so parent overflow/transform can't break it)
    var stage = sec.querySelector('.dm-stage');
    Object.assign(sec.style, { position: 'relative', zIndex: '2' });
    Object.assign(stage.style, { display: 'block', position: 'absolute', left: '0', right: '0', top: '0', height: '100vh', zIndex: '2', overflow: 'hidden', margin: '0' });
    function sizeSlots() { slots.forEach(function (s, i) { s.style.height = Math.round(innerHeight * (i === slots.length - 1 ? 1.2 : .8)) + 'px'; }); stage.style.height = innerHeight + 'px'; }
    sizeSlots(); addEventListener('resize', sizeSlots);
    function pin() {
      var r = sec.getBoundingClientRect();
      var y = Math.max(0, Math.min(-r.top, r.height - innerHeight));
      stage.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    }
    var info = document.getElementById('dmInfo'), labelsEl = document.getElementById('dmLabels'), cv = document.getElementById('dmOrbit');
    var dotsEl = document.getElementById('dmDots'), countEl = document.getElementById('dmCount');
    var wash = document.getElementById('dmWash'), prog = document.getElementById('dmProg');
    var N = arts.length;

    /* --- scene --- */
    var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, .1, 200);
    scene.add(new THREE.AmbientLight(0xffffff, .75));
    var sun = new THREE.DirectionalLight(0xfff2e0, .9); sun.position.set(8, 6, 10); scene.add(sun);
    var rim = new THREE.DirectionalLight(0xFD6508, .45); rim.position.set(-10, -2, -6); scene.add(rim);
    function glowTex(rgb) {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(' + rgb + ',.55)'); gr.addColorStop(.4, 'rgba(' + rgb + ',.18)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
    }
    function hexRgb(h) { var n = parseInt(h.replace('#', ''), 16); return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255); }

    // the earth: soft body, land in dots, atmosphere, a TDM band around it
    var earth = new THREE.Group(); earth.rotation.z = .41; scene.add(earth);
    var ER = 2.2;
    earth.add(new THREE.Mesh(new THREE.SphereGeometry(ER, 64, 64), new THREE.MeshStandardMaterial({ color: 0xFFF1E2, roughness: .85 })));
    var src = window.TDM_LAND || [], lp = [];
    for (var i = 0; i < src.length; i += 2) {
      var la = src[i] * Math.PI / 180, lo = src[i + 1] * Math.PI / 180, r = ER * 1.01;
      lp.push(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
    }
    var lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    var spin = new THREE.Group(); earth.add(spin);
    spin.add(new THREE.Points(lg, new THREE.PointsMaterial({ color: 0xD9480F, size: .06, sizeAttenuation: true })));
    var atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('254,157,1'), transparent: true, depthWrite: false }));
    atmo.scale.set(ER * 3.3, ER * 3.3, 1); scene.add(atmo);
    var band = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.28, .018, 8, 160), new THREE.MeshBasicMaterial({ color: 0xFE1616, transparent: true, opacity: .55 }));
    band.rotation.x = Math.PI / 2 - .25; scene.add(band);

    // stars
    var sp = [];
    for (var k = 0; k < 700; k++) {
      var u = Math.random() * 2 - 1, th = Math.random() * 6.283, rr = 40 + Math.random() * 30, q = Math.sqrt(1 - u * u);
      sp.push(rr * q * Math.cos(th), rr * u, rr * q * Math.sin(th));
    }
    var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xE0A060, size: .18, transparent: true, opacity: .7 })));

    // the nine service planets
    var planets = [], labels = [], dots = [];
    arts.forEach(function (a, i) {
      var col = a.style.getPropertyValue('--c').trim(), hex = parseInt(col.replace('#', ''), 16);
      var orbit = new THREE.Group();
      orbit.rotation.set(((i * 37) % 44 - 22) * Math.PI / 180, 0, ((i * 23) % 30 - 15) * Math.PI / 180);
      scene.add(orbit);
      var R = 3.4 + (i % 3) * .85 + Math.floor(i / 3) * .25;
      var pts = []; for (var t = 0; t <= 128; t++) { var an = t / 128 * 6.283; pts.push(new THREE.Vector3(Math.cos(an) * R, 0, Math.sin(an) * R)); }
      var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: .22 }));
      orbit.add(line);
      var size = .2 + (i % 4) * .04;
      var body = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 32), new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: .25, roughness: .4 }));
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(hexRgb(col)), transparent: true, depthWrite: false }));
      glow.scale.set(size * 6, size * 6, 1); body.add(glow);
      if (i % 3 === 1) {                                     // some planets wear a ring
        var ring = new THREE.Mesh(new THREE.TorusGeometry(size * 1.7, size * .12, 6, 64), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: .7 }));
        ring.rotation.x = 1.2; body.add(ring);
      }
      orbit.add(body);
      planets.push({ orbit: orbit, body: body, line: line, glow: glow, gs: size * 6, R: R, ang: i * Math.PI * 2 / N, speed: .3 / Math.sqrt(R), col: col });
      // label that follows the planet
      var lb = document.createElement('button');
      lb.type = 'button'; lb.className = 'dm-sat'; lb.style.setProperty('--c', col);
      lb.innerHTML = '<i>' + ('0' + (i + 1)).slice(-2) + '</i>' + a.dataset.short;
      lb.addEventListener('click', function () { go(i); });
      labelsEl.appendChild(lb); labels.push(lb);
      var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Show ' + a.dataset.short);
      d.addEventListener('click', function () { go(i); }); dotsEl.appendChild(d); dots.push(d);
      info.appendChild(a);
      a.querySelector('.dm-h2').innerHTML = a.querySelector('.dm-h2').textContent.split(' ').map(function (w) { return '<span class="wd">' + w + '</span>'; }).join(' ');
    });
    // beam from the earth to the planet in focus
    var beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    var beam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: 0xFE1616, transparent: true, opacity: .8 }));
    scene.add(beam);

    function go(i) { page.scrollTo({ top: page.scrollTop + slots[i].getBoundingClientRect().top + 2, behavior: 'smooth' }); }

    function size() {
      var w = cv.clientWidth, h = cv.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);

    /* --- camera: flies round the earth to the planet in focus --- */
    var cur = -1, camAz = 0, camEl = .35, camDist = 19;
    var px = 0, py = 0, tx = 0, ty = 0;
    sec.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
    var wp = new THREE.Vector3(), tmp = new THREE.Vector3(), clock = new THREE.Clock();

    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains('menu-open')) return;
      pin();
      var r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;   // off screen
      var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
      spin.rotation.y += dt * .12; band.rotation.z += dt * .2;
      planets.forEach(function (p, i) {
        p.ang += dt * p.speed * (i === cur ? .15 : 1);
        p.body.position.set(Math.cos(p.ang) * p.R, 0, Math.sin(p.ang) * p.R);
        p.body.rotation.y += dt * .8;
        var target = i === cur ? 1.7 : 1;
        p.body.scale.setScalar(p.body.scale.x + (target - p.body.scale.x) * .08);
        p.line.material.opacity += ((i === cur ? .6 : .18) - p.line.material.opacity) * .08;
      });
      // aim the camera so the focused planet sits in front-right of the earth
      var f = planets[Math.max(0, cur)];
      f.body.getWorldPosition(wp);
      var az = Math.atan2(wp.x, wp.z) - .75, d = az - camAz;
      d = Math.atan2(Math.sin(d), Math.cos(d)); camAz += d * .04;
      px += (tx - px) * .05; py += (ty - py) * .05;
      var dist = camDist, el = camEl + py * .3;
      camera.position.set(Math.sin(camAz + px * .3) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(camAz + px * .3) * Math.cos(el) * dist);
      // look a little left of the earth so it sits right of centre (text lives on the left)
      tmp.set(0, 0, 0); camera.lookAt(tmp);
      var right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      tmp.copy(right).multiplyScalar(-3.4); camera.lookAt(tmp);
      // beam
      var pos = beamGeo.attributes.position;
      tmp.copy(wp).normalize().multiplyScalar(ER * 1.02);
      pos.setXYZ(0, tmp.x, tmp.y, tmp.z); pos.setXYZ(1, wp.x, wp.y, wp.z); pos.needsUpdate = true;
      beam.material.opacity = .45 + Math.sin(t * 4) * .3;
      renderer.render(scene, camera);
      // labels follow the planets; dim and shrink with depth, hide behind the earth
      var W = cv.clientWidth, H = cv.clientHeight, ec = new THREE.Vector3(0, 0, 0).project(camera);
      var camToEarth = camera.position.length();
      planets.forEach(function (p, i) {
        p.body.getWorldPosition(tmp);
        var dcam = tmp.distanceTo(camera.position), v = tmp.clone().project(camera);
        var x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H;
        var behind = dcam > camToEarth && Math.hypot(v.x - ec.x, (v.y - ec.y) / camera.aspect) < .22;
        var depth = Math.max(0, Math.min(1, (camToEarth + 6 - dcam) / 12));
        var sc = .7 + depth * .5 + (i === cur ? .15 : 0);
        labels[i].style.transform = 'translate(' + (x + 16).toFixed(1) + 'px,' + (y - 14).toFixed(1) + 'px) scale(' + sc.toFixed(2) + ')';
        labels[i].style.opacity = behind ? 0 : (.35 + depth * .65).toFixed(2);
        labels[i].style.zIndex = Math.round(depth * 100);
      });
    }
    frame();

    /* --- details: float in on depth layers, tilt with the pointer --- */
    var tiltX = gsap.quickTo(info, 'rotationY', { duration: .8, ease: 'power3.out' }), tiltY = gsap.quickTo(info, 'rotationX', { duration: .8, ease: 'power3.out' });
    gsap.set(info, { transformPerspective: 1200, transformStyle: 'preserve-3d' });
    sec.addEventListener('pointermove', function (e) { tiltX((e.clientX / innerWidth - .5) * 14); tiltY(-(e.clientY / innerHeight - .5) * 10); });

    function activate(i) {
      if (i === cur) return;
      var dir = i > cur ? 1 : -1, old = arts[cur], a = arts[i];
      cur = i;
      labels.forEach(function (l, j) { l.classList.toggle('on', j === i); });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
      wash.style.setProperty('--wc', planets[i].col);
      beam.material.color.set(planets[i].col);
      gsap.fromTo(planets[i].glow.scale, { x: 0, y: 0 }, { x: planets[i].gs, y: planets[i].gs, duration: .8, ease: 'elastic.out(1,.5)', overwrite: true });
      gsap.to(countEl, { yPercent: -100 * dir, opacity: 0, duration: .2, ease: 'power2.in', onComplete: function () {
        countEl.textContent = ('0' + (i + 1)).slice(-2);
        gsap.fromTo(countEl, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35, ease: 'back.out(2)' });
      } });
      if (old) gsap.to(old, { opacity: 0, z: -300, rotationY: -35 * dir, x: -60 * dir, duration: .45, ease: 'power2.in', overwrite: true,
        onComplete: function () { old.classList.remove('on'); } });
      a.classList.add('on');
      gsap.timeline({ overwrite: true })
        .fromTo(a, { opacity: 0, z: -500, rotationY: 40 * dir, rotationX: 12, x: 80 * dir }, { opacity: 1, z: 0, rotationY: 0, rotationX: 0, x: 0, duration: .9, ease: 'expo.out' }, .1)
        .from(a.querySelector('.dm-ico'), { rotationY: 360, scale: .2, duration: 1, ease: 'back.out(1.8)' }, .2)
        .from(a.querySelectorAll('.dm-h2 .wd'), { yPercent: 110, rotationX: -90, z: -120, opacity: 0, duration: .8, stagger: .05, ease: 'back.out(1.6)' }, .25)
        .from([a.querySelector('.dm-tag'), a.querySelector('.dm-body'), a.querySelector('.dm-h3')], { opacity: 0, y: 18, rotationX: -40, duration: .55, stagger: .07 }, .4)
        .from(a.querySelectorAll('.dm-list li'), { opacity: 0, x: 40, rotationY: -60, duration: .5, stagger: .05, ease: 'power3.out' }, .55)
        .from(a.querySelectorAll('.dm-chips span'), { scale: 0, z: 150, rotation: function () { return gsap.utils.random(-30, 30); }, duration: .55, stagger: .04, ease: 'back.out(2.4)' }, .7)
        .from(a.querySelector('.dm-svc-cta'), { opacity: 0, y: 16, z: 100, duration: .45 }, .8);
    }

    function onScroll() {
      pin();
      var u = -sec.getBoundingClientRect().top / (innerHeight * .8);
      u = Math.max(0, Math.min(N - 1, u));
      prog.style.transform = 'scaleX(' + (u / (N - 1)).toFixed(3) + ')';
      activate(Math.round(u));
    }
    page.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (hasST) {
      // the background sculpture hides while the solar system is on screen
      ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 40%', onToggle: function (s) { gsap.to('.ps-bg', { opacity: s.isActive ? 0 : 1, duration: .6 }); } });
      // arrival: the camera swoops in from deep space
      ScrollTrigger.create({ trigger: sec, start: 'top 80%', once: true, onEnter: function () {
        camDist = 44; camEl = 1.1;
        gsap.to({ v: 0 }, { v: 1, duration: 2.4, ease: 'expo.out', onUpdate: function () { var k = this.targets()[0].v; camDist = 44 - 25 * k; camEl = 1.1 - .75 * k; } });
        gsap.from(labels, { opacity: 0, duration: .01, stagger: .1 });
        gsap.from(info, { opacity: 0, z: -600, rotationY: 30, duration: 1.4, ease: 'expo.out', delay: .3 });
      } });
      ScrollTrigger.refresh();
    }
  })();

  if (reduce || !hasST) return;

  /* ======================= page extras ======================= */
  var bar = document.createElement('div'); bar.className = 'dm-top-prog'; document.body.appendChild(bar);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { bar.style.transform = 'scaleX(' + s.progress.toFixed(4) + ')'; } });
  if (matchMedia('(hover: hover)').matches) {
    var cur = document.createElement('div'); cur.className = 'dm-cursor'; document.body.appendChild(cur);
    var cx = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3.out' }), cy = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3.out' });
    addEventListener('pointermove', function (e) {
      cx(e.clientX); cy(e.clientY);
      cur.classList.toggle('big', !!(e.target.closest && e.target.closest('a, button, .dm-sat, .dm-tile, summary')));
    });
  }

  /* ======================= hero ======================= */
  var h1 = document.querySelector('.dm-h1');
  if (h1 && typeof SplitText !== 'undefined') {
    var sp = SplitText.create(h1, { type: 'chars,words', charsClass: 'ch' });
    gsap.from(sp.chars, { opacity: 0, z: -600, y: 60, rotationX: -90, rotationY: function () { return gsap.utils.random(-60, 60); },
      duration: 1.1, ease: 'expo.out', stagger: { each: .025, from: 'random' }, delay: .15 });
    sp.chars.forEach(function (ch) {
      ch.addEventListener('pointerenter', function () {
        gsap.fromTo(ch, { y: 0, rotationX: 0 }, { y: -18, rotationX: 360, duration: .7, ease: 'back.out(2)',
          onComplete: function () { gsap.to(ch, { y: 0, duration: .4, ease: 'bounce.out' }); } });
      });
    });
  }
  gsap.from(['.dm-crumbs', '.dm-lede', '.dm-cta-row > *', '.dm-scroll'], { opacity: 0, y: 30, duration: .9, stagger: .1, ease: 'power3.out', delay: .7 });
  var glow = document.querySelector('.dm-glow'), hero = document.querySelector('.dm-hero');
  if (glow && hero) {
    var gx = gsap.quickTo(glow, 'x', { duration: .8, ease: 'power3.out' }), gy = gsap.quickTo(glow, 'y', { duration: .8, ease: 'power3.out' });
    gsap.set(glow, { x: innerWidth * .3, y: innerHeight * .4 });
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); gx(e.clientX - r.left); gy(e.clientY - r.top); });
  }
  gsap.to('.dm-hero-in', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.dm-hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* magnetic buttons */
  $('.dm-magnet').forEach(function (b) {
    var mx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), my = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .45); });
    b.addEventListener('pointerleave', function () { mx(0); my(0); });
  });

  /* ribbon leans with scroll speed */
  var rib = document.querySelector('.dm-ribbon-track');
  if (rib) {
    var skew = gsap.quickTo(rib, 'skewX', { duration: .4, ease: 'power3.out' });
    ScrollTrigger.create({ onUpdate: function (s) { skew(gsap.utils.clamp(-14, 14, s.getVelocity() / -120)); } });
  }

  /* overview tiles */
  var tiles = $('.dm-tile');
  gsap.from(tiles, { opacity: 0, rotationX: -90, z: -200, y: 40, transformOrigin: '50% 100%', duration: 1, ease: 'back.out(1.4)',
    stagger: { each: .07, from: 'random' }, scrollTrigger: { trigger: '.dm-tiles', start: 'top 85%' } });
  tiles.forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(t, { rotationY: x * 14, rotationX: -y * 14, z: 24, duration: .4, ease: 'power3.out', overwrite: 'auto' });
    });
    t.addEventListener('pointerleave', function () { gsap.to(t, { rotationY: 0, rotationX: 0, z: 0, duration: .8, ease: 'elastic.out(1,.6)', overwrite: 'auto' }); });
  });

  /* phones: stacked service cards unfold in 3D */
  if (!ringMode) arts.forEach(function (a) {
    gsap.fromTo(a, { rotationX: 50, y: 80, opacity: 0, transformPerspective: 900, transformOrigin: '50% 0%' },
      { rotationX: 0, y: 0, opacity: 1, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: a, start: 'top 85%' } });
    gsap.from(a.querySelectorAll('.dm-list li, .dm-chips span'), { opacity: 0, x: -24, duration: .5, stagger: .05, ease: 'power3.out',
      scrollTrigger: { trigger: a, start: 'top 70%' } });
    ScrollTrigger.create({ trigger: a, start: 'top 55%', end: 'bottom 45%', onToggle: function (s) { if (s.isActive) sculpt(a.dataset.morph, 'center'); } });
  });

  /* process */
  gsap.to('#dmLine', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.dm-steps', start: 'top 80%', end: 'bottom 55%', scrub: .5 } });
  gsap.from('.dm-step', { rotationX: -100, opacity: 0, duration: 1, stagger: .15, ease: 'back.out(1.4)', transformPerspective: 900,
    scrollTrigger: { trigger: '.dm-steps', start: 'top 80%' } });
  gsap.from('.dm-step b', { scale: 0, rotation: -180, duration: .8, stagger: .15, ease: 'back.out(2)', scrollTrigger: { trigger: '.dm-steps', start: 'top 75%' } });

  /* FAQ + end */
  gsap.from('.dm-faq details', { y: 40, opacity: 0, rotationX: -30, duration: .7, stagger: .08, ease: 'power3.out', transformPerspective: 800,
    scrollTrigger: { trigger: '.dm-faq-list', start: 'top 85%' } });
  var endH = document.querySelector('.dm-end-h');
  if (endH && typeof SplitText !== 'undefined') {
    var es = SplitText.create(endH, { type: 'words' });
    gsap.from(es.words, { yPercent: 120, opacity: 0, rotationX: -80, duration: 1, stagger: .08, ease: 'back.out(1.6)', transformPerspective: 600,
      scrollTrigger: { trigger: '.dm-end', start: 'top 70%' } });
  }
  gsap.from(['.dm-end p', '.dm-end .btn'], { y: 40, opacity: 0, duration: .8, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.dm-end', start: 'top 60%' } });
})();