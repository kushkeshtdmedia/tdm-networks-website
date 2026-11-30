/* ==========================================================================
   hero-globe.js — home banner: ivory earth (three.js) with
     · land drawn as dots          · a pin + arcs for each service city
     · a "You are here" pin at the visitor's location (from TDMLocation)
     · the five service cards orbiting the globe, with leader lines
     · the banner's intro timeline (GSAP)
   ========================================================================== */
(function () {
  var stage = document.getElementById('heroGlobe') || document.querySelector('.hero-globe');
  var cv = document.getElementById('heroGlobeCv');
  if (!stage || !cv) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(stage.querySelectorAll('.gcard'));
  var svg = document.getElementById('heroLines');
  var youTag = document.getElementById('youTag'), youCity = document.getElementById('youCity');

  if (typeof THREE === 'undefined') { stage.classList.add('no-webgl'); intro(); return; }

  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
  catch (e) { stage.classList.add('no-webgl'); intro(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  camera.position.set(0, 0, 6);
  var tiltG = new THREE.Group(); tiltG.rotation.x = .3; scene.add(tiltG);
  var globe = new THREE.Group(); tiltG.add(globe);

  /* ---------- helpers ---------- */
  function v3(lat, lng, r) {
    var p = (90 - lat) * Math.PI / 180, t = (lng + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
  }
  function dotTex(inner, outer) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, inner); gr.addColorStop(.45, inner); gr.addColorStop(.5, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  var VS = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }';

  /* ---------- earth ---------- */
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(1, 72, 72), new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-max(dot(vN,vV),0.),3.2); vec3 base = mix(vec3(1.,.992,.975), vec3(.98,.95,.9), 1.-vN.y*.5-.5); gl_FragColor = vec4(mix(base, vec3(1.,.66,.3), f*.45),1.); }'
  })));
  tiltG.add(new THREE.Mesh(new THREE.SphereGeometry(1.16, 48, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, vertexShader: VS,
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(dot(vN,vV),0.)+.02, 3.2); gl_FragColor = vec4(1.,.6,.2, f*.55); }'
  })));

  // graticule
  var gmat = new THREE.LineBasicMaterial({ color: 0x8C5A2B, transparent: true, opacity: .12 });
  var la, lo, pts;
  for (la = -60; la <= 60; la += 30) {
    pts = []; for (lo = -180; lo <= 180; lo += 4) pts.push(v3(la, lo, 1.001));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gmat));
  }
  for (lo = -180; lo < 180; lo += 30) {
    pts = []; for (la = -88; la <= 88; la += 4) pts.push(v3(la, lo, 1.001));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gmat));
  }

  // land as dots — every dot also knows its continent and a spot in the word "TDM"
  var LAND = window.TDM_LAND || [];
  var ND = LAND.length / 2;
  var pos = new Float32Array(ND * 3), cols = new Float32Array(ND * 3);
  var aC = new Float32Array(ND), aR = new Float32Array(ND), aText = new Float32Array(ND * 3);
  var cA = new THREE.Color('#6B4527'), cB = new THREE.Color('#D2691E');
  function contOf(la, lo) {                        // 0 Asia · 1 Africa · 2 Europe · 3 N. America · 4 S. America · 5 Oceania
    if (lo >= -170 && lo <= -50 && la >= 12) return 3;
    if (la > 58 && lo > -75 && lo < -10) return 3;  // Greenland
    if (lo >= -92 && lo <= -30 && la < 12) return 4;
    if (la >= 35 && lo >= -25 && lo < 45) return 2;
    if (la < 37 && la >= -37 && lo >= -20 && lo < 52 && !(la > 12 && lo > 35)) return 1;
    if (lo >= 110 && la < -10) return 5;
    return 0;
  }
  for (var i = 0; i < LAND.length; i += 2) {
    var p = v3(LAND[i], LAND[i + 1], 1.004), j = i / 2 * 3, cc = cA.clone().lerp(cB, Math.random() * .45);
    pos[j] = p.x; pos[j + 1] = p.y; pos[j + 2] = p.z;
    cols[j] = cc.r; cols[j + 1] = cc.g; cols[j + 2] = cc.b;
    aC[i / 2] = contOf(LAND[i], LAND[i + 1]); aR[i / 2] = Math.random();
  }
  var lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  lg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  lg.setAttribute('aC', new THREE.BufferAttribute(aC, 1));
  lg.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
  lg.setAttribute('aText', new THREE.BufferAttribute(aText, 3));
  // the word "TDM" sampled into points (done when the show starts, so the brand font is loaded)
  function makeText() {
    var W = 512, H = 200, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 172px Archivo, "Arial Black", Arial, sans-serif';
    g.fillText('TDM', W / 2, H / 2 + 8);
    var d = g.getImageData(0, 0, W, H).data, px = [];
    for (var y = 0; y < H; y += 3) for (var x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 128) px.push(x, y);
    var m = px.length / 2; if (!m) return;
    for (var n = 0; n < ND; n++) {
      var k = (n < m ? n : Math.floor(Math.random() * m)) * 2;
      aText[n * 3] = (px[k] / W - .5) * 2.2 + (Math.random() - .5) * .01;
      aText[n * 3 + 1] = -(px[k + 1] / H - .5) * .86;
      aText[n * 3 + 2] = (Math.random() - .5) * .14;
    }
    lg.attributes.aText.needsUpdate = true;
  }
  var show = { mix: 0, c: [0, 1, 2, 3, 4, 5].map(function () { return { v: 0 }; }) };
  var landMat = new THREE.ShaderMaterial({
    uniforms: { uSize: { value: 4 }, uMix: { value: 0 }, uTime: { value: 0 }, uCA: { value: new THREE.Vector4() }, uCB: { value: new THREE.Vector2() }, uCenter: { value: new THREE.Vector3() } },
    transparent: true, depthWrite: false, vertexColors: true,
    vertexShader: [
      'attribute vec3 aText; attribute float aC; attribute float aR;',
      'uniform float uSize, uMix, uTime; uniform vec4 uCA; uniform vec2 uCB; uniform vec3 uCenter;',
      'varying vec3 vC; varying float vF;',
      'void main(){',
      '  float cs = aC < .5 ? uCA.x : aC < 1.5 ? uCA.y : aC < 2.5 ? uCA.z : aC < 3.5 ? uCA.w : aC < 4.5 ? uCB.x : uCB.y;',
      '  float d0 = aR * .45;',
      '  float m = smoothstep(d0, d0 + .55, uMix) * (1. - smoothstep(d0, d0 + .55, cs));',   // 1 = part of the word, 0 = on the globe
      '  vec4 mvG = modelViewMatrix * vec4(position, 1.);',
      '  vec3 n = normalize(normalMatrix * normalize(position));',
      '  float fG = dot(n, normalize(-mvG.xyz));',
      '  vec3 tp = uCenter + aText + vec3(0., 0., 1.3 + sin(aText.x * 2.5 + uTime * 1.8) * .06);',   // the word floats just in front of the earth
      '  vec3 mv = mix(mvG.xyz, tp, m);',
      '  mv.z += sin(m * 3.14159) * .7;',                                                   // dots leap toward you mid-flight
      '  vF = mix(fG, 1., m);',
      '  vC = mix(color, vec3(.99, .36, .03), m * .85);',
      '  gl_PointSize = uSize * (1. + m * .3);',
      '  gl_Position = projectionMatrix * vec4(mv, 1.);',
      '}'
    ].join('\n'),
    fragmentShader: 'varying vec3 vC; varying float vF; void main(){ if (vF < 0.) discard; vec2 d = gl_PointCoord-.5; float r = length(d); if (r > .5) discard; gl_FragColor = vec4(vC, smoothstep(.5,.3,r)*(.35+.65*smoothstep(0.,.35,vF))); }'
  });
  globe.add(new THREE.Points(lg, landMat));

  /* ---------- pins ---------- */
  var nodes = [];
  function addNode(parent, lat, lng, color, size) {
    var g = new THREE.Group(); g.position.copy(v3(lat, lng, 1.01)); parent.add(g);
    var core = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('#ffffff', color), depthWrite: false }));
    core.scale.setScalar(size * .09); g.add(core);
    var ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('rgba(0,0,0,0)', color), transparent: true, depthWrite: false }));
    ring.scale.setScalar(size * .2); g.add(ring);
    var n = { g: g, ring: ring, size: size, phase: Math.random() * 6 };
    nodes.push(n); return n;
  }
  var SERV = cards.map(function (c) {
    return { lat: +c.dataset.lat, lng: +c.dataset.lng, c: getComputedStyle(c).getPropertyValue('--c').trim() || '#FD6508' };
  });
  var servNodes = SERV.map(function (s) { return addNode(globe, s.lat, s.lng, s.c, 1); });

  /* ---------- continents: each module is born on one, then joins the orbit ---------- */
  var CONT = [
    { n: 'Asia', lat: 34, lng: 95 }, { n: 'Africa', lat: 5, lng: 20 }, { n: 'Europe', lat: 50, lng: 12 },
    { n: 'North America', lat: 45, lng: -100 }, { n: 'South America', lat: -15, lng: -60 }
  ];
  var contObj = cards.map(function (c, i) {
    var k = CONT[i % CONT.length], o = new THREE.Object3D();
    o.position.copy(v3(k.lat, k.lng, 1.01)); globe.add(o);
    addNode(globe, k.lat, k.lng, SERV[i].c, 2);               // pulsing beacon on the continent
    return o;
  });
  var noAnim = reduce || typeof gsap === 'undefined';
  var launch = cards.map(function () { return { p: noAnim ? 1 : 0 }; });
  var contTag = document.createElement('div'); contTag.className = 'cont-tag'; stage.appendChild(contTag);
  var contI = -1;
  // TDM: the centre of the universe everything revolves around
  var core = document.createElement('div'); core.className = 'tdm-core'; core.innerHTML = '<i></i><i></i><b>TDM</b>'; stage.appendChild(core);
  // the show: the earth's dots gather into "TDM"; for each module its continent rebuilds on
  // the globe, the module rises out of it, the dots rejoin "TDM"; at the end the word
  // spreads back into the globe. The menu intro waits for this ("tdm:modules-done").
  function done() {
    if (window.__tdmModulesDone) return;
    window.__tdmModulesDone = true; window.dispatchEvent(new Event('tdm:modules-done'));
  }
  function launchAll() {
    if (!renderer) { done(); return; }
    if (noAnim || !desktop) { launch.forEach(function (l) { l.p = 1; }); done(); return; }
    makeText();
    var tl = gsap.timeline({ onComplete: done });
    tl.to(core, { autoAlpha: 0, duration: .4 }, 0)
      .to(show, { mix: 1, duration: 1.8, ease: 'power2.inOut' }, 0);            // globe → "TDM"
    var t = 2.1;
    cards.forEach(function (c, i) {
      var k = CONT[i % CONT.length], ci = show.c[i % CONT.length];
      tl.add(function () {
        target = faceLng(k.lng); contI = i;                                       // the earth turns to the continent
        contTag.textContent = k.n; contTag.style.setProperty('--c', SERV[i].c); contTag.classList.add('on');
      }, t)
        .to(ci, { v: 1, duration: 1, ease: 'power2.out' }, t)                     // its dots fly back and build it
        .to(launch[i], { p: 1, duration: 1.3, ease: 'power2.inOut' }, t + .6)     // the module rises out of it
        .to(ci, { v: 0, duration: .9, ease: 'power2.in' }, t + 1.9);              // and the dots rejoin "TDM"
      t += 2.5;
    });
    tl.add(function () { contTag.classList.remove('on'); contI = -1; if (hotI === -1) target = null; returning = true; }, t)
      .to(show, { mix: 0, duration: 1.8, ease: 'power2.inOut' }, t)              // "TDM" spreads back into the globe
      .to(core, { autoAlpha: 1, duration: .6 }, t + 1.4);
    // the show pauses while the menu is open, and carries on when it closes
    function sync() { document.body.classList.contains('menu-open') ? tl.pause() : tl.resume(); }
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] }); sync();
  }
  // safety net: never leave a module hidden
  setTimeout(function () { launch.forEach(function (l) { if (l.p < 1 && !document.body.classList.contains('menu-open')) l.p = 1; }); }, 40000);
  // extra reach cities (small dots)
  [[22.57, 88.36], [17.39, 78.49], [13.08, 80.27], [23.02, 72.57], [18.52, 73.86], [26.91, 75.79],
   [51.5, -0.1], [40.7, -74], [35.7, 139.7], [-33.9, 151.2]].forEach(function (e) { addNode(globe, e[0], e[1], '#FD6508', .5); });

  /* ---------- arcs with travelling pulses ---------- */
  var arcs = [];
  function arc(parent, a, b, color, opacity) {
    var A = v3(a[0], a[1], 1.01), B = v3(b[0], b[1], 1.01);
    var mid = A.clone().add(B).multiplyScalar(.5), d = A.distanceTo(B);
    if (mid.length() < .05) mid = A.clone().cross(new THREE.Vector3(0, 1, 0));   // antipodal guard
    mid.normalize().multiplyScalar(1.01 + Math.max(d, .15) * .45);
    var curve = new THREE.QuadraticBezierCurve3(A, mid, B);
    var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(64)),
      new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: opacity || .5 }));
    parent.add(line);
    var pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('#fff', color), depthWrite: false }));
    pulse.scale.setScalar(.05); parent.add(pulse);
    var a2 = { curve: curve, pulse: pulse, t: Math.random(), sp: .14 + Math.random() * .1, parent: parent };
    arcs.push(a2); return a2;
  }
  var SL = SERV.map(function (s) { return [s.lat, s.lng]; });
  for (var k = 0; k < SL.length; k++) arc(globe, SL[k], SL[(k + 1) % SL.length], SERV[k].c, .45);

  /* ---------- the visitor: pin, beam, arcs to every service city ---------- */
  var you = new THREE.Group(); globe.add(you);
  var youNode = null, youBeamTop = new THREE.Object3D(), homeAngle = faceLng(78.9), youLoc = null;
  function setVisitor(loc) {
    youLoc = loc;
    while (you.children.length) you.remove(you.children[0]);
    arcs = arcs.filter(function (a) { return a.parent !== you; });
    nodes = nodes.filter(function (n) { return n !== youNode; });

    youNode = addNode(you, loc.lat, loc.lng, '#2FA9D6', 1.5);
    var base = v3(loc.lat, loc.lng, 1.01), top = v3(loc.lat, loc.lng, 1.2);
    you.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([base, top]),
      new THREE.LineBasicMaterial({ color: 0x2FA9D6, transparent: true, opacity: .9 })));
    youBeamTop = new THREE.Object3D(); youBeamTop.position.copy(top); you.add(youBeamTop);
    SL.forEach(function (s, n) {
      if (Math.abs(s[0] - loc.lat) + Math.abs(s[1] - loc.lng) > .6) arc(you, [loc.lat, loc.lng], s, '#2FA9D6', .55);
    });

    youCity.textContent = loc.city + (loc.country && loc.country !== loc.city ? ', ' + loc.country : '');
    homeAngle = faceLng(loc.lng);
    if (!drag) target = null;
    returning = true;
  }
  if (window.TDMLocation) TDMLocation.onChange(setVisitor);

  /* ---------- rotation ---------- */
  function faceLng(lng) {                       // globe Y-rotation that turns this longitude to the camera
    var p = v3(0, lng, 1); return -Math.atan2(p.x, p.z);
  }
  function nearest(a) {                          // same angle, closest to current rotation
    while (a - rotY > Math.PI) a -= Math.PI * 2;
    while (rotY - a > Math.PI) a += Math.PI * 2;
    return a;
  }
  var rotY = homeAngle, target = null, drag = null, returning = true, idleAt = 0;
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, r: rotY }; target = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (drag) rotY = drag.r + (e.clientX - drag.x) * .008; });
  function release() { if (drag) { drag = null; idleAt = performance.now() + 2500; returning = true; } }
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);

  var hotI = -1;
  function hot(i) {
    hotI = i;
    cards.forEach(function (c, n) { c.classList.toggle('is-hot', n === i); });
    target = i > -1 ? faceLng(SERV[i].lng) : null;
    if (i === -1) returning = true;
  }
  cards.forEach(function (c, i) {
    c.addEventListener('pointerenter', function () { hot(i); });
    c.addEventListener('pointerleave', function () { hot(-1); c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
    // tilt the card toward the pointer
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--tx', (-y * 16).toFixed(1) + 'deg'); c.style.setProperty('--ty', (x * 18).toFixed(1) + 'deg');
    });
    c.addEventListener('focus', function () { hot(i); });
    c.addEventListener('blur', function () { hot(-1); });
  });

  /* ---------- leader lines (SVG) ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var leads = cards.map(function (c, i) {
    var g = document.createElementNS(NS, 'g');
    var path = document.createElementNS(NS, 'path'); path.setAttribute('stroke', SERV[i].c);
    var d1 = document.createElementNS(NS, 'circle'); d1.setAttribute('r', 3.5); d1.setAttribute('fill', SERV[i].c);
    var d2 = document.createElementNS(NS, 'circle'); d2.setAttribute('r', 7); d2.setAttribute('fill', 'none'); d2.setAttribute('stroke', SERV[i].c);
    g.appendChild(path); g.appendChild(d2); g.appendChild(d1); svg.appendChild(g);
    return { g: g, path: path, d1: d1, d2: d2 };
  });

  /* ---------- sizing ---------- */
  var desktop = true;
  function resize() {
    var w = cv.clientWidth, h = cv.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    desktop = innerWidth >= 900;
    camera.position.z = desktop ? 6.4 : 4.3;
    camera.updateProjectionMatrix();
    landMat.uniforms.uSize.value = Math.max(2.2, h / 240) * Math.min(devicePixelRatio || 1, 2);
    stage.classList.toggle('orbiting', desktop);
    if (!desktop) { cards.forEach(function (c) { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; }); launch.forEach(function (l) { l.p = 1; }); }
  }
  addEventListener('resize', resize); resize();

  /* ---------- per-frame: cards orbit in screen space around the globe ---------- */
  var tmp = new THREE.Vector3(), camDir = new THREE.Vector3(), orbitA = -Math.PI / 2, bobT = 0;
  function project(obj) {
    obj.getWorldPosition(tmp);
    var facing = tmp.clone().normalize().dot(camDir.copy(camera.position).sub(tmp).normalize());
    tmp.project(camera);
    return { x: (tmp.x * .5 + .5) * cv.clientWidth, y: (-tmp.y * .5 + .5) * cv.clientHeight, f: facing };
  }
  function placeCards(dt) {
    if (!desktop) return;
    if (hotI === -1 && !reduce) orbitA += dt * .12;
    if (!reduce) bobT += dt;
    var w = cv.clientWidth, h = cv.clientHeight;
    var o = project(globe);                                   // globe centre on screen
    var cw = cards[0].offsetWidth, ch = cards[0].offsetHeight;
    var rx = Math.max(180, Math.min(w / 2 - cw / 2 - 14, 420)), ry = Math.min(h * .13, 110);
    cards.forEach(function (c, i) {
      var a = orbitA + i * Math.PI * 2 / cards.length;
      var depth = (Math.sin(a) + 1) / 2;                       // 1 = in front of the globe
      var x = o.x + Math.cos(a) * rx, y = Math.min(h - ch / 2 - 10, o.y + Math.sin(a) * ry + 40);
      var sc = (.7 + depth * .34) * (hotI === i ? 1.08 : 1);
      var ry3 = hotI === i ? 0 : -Math.cos(a) * 32, rx3 = hotI === i ? 0 : -Math.sin(a) * 8;
      // still launching: fly out of its continent, spinning, growing
      var L = launch[i].p, e = 1 - Math.pow(1 - L, 3);
      if (L < 1) {
        var s0 = project(contObj[i]);
        x = s0.x + (x - s0.x) * e; y = s0.y + (y - s0.y) * e;
        sc *= .12 + .88 * e; ry3 += (1 - e) * 200;
      }
      c.style.transform = 'translate(' + (x - c.offsetWidth / 2).toFixed(1) + 'px,' + (y - c.offsetHeight / 2).toFixed(1) + 'px) ' +
        'translateY(' + (hotI === i ? -6 : Math.sin(bobT * 1.6 + i * 1.3) * 9).toFixed(1) + 'px) ' +
        'rotateY(' + ry3.toFixed(1) + 'deg) rotateX(' + rx3.toFixed(1) + 'deg) ' +
        'rotateX(var(--tx,0deg)) rotateY(var(--ty,0deg)) rotateZ(' + (hotI === i ? 0 : Math.sin(bobT + i) * 1.5).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      c.style.opacity = (L <= 0 ? 0 : Math.min(1, L * 4) * (.5 + depth * .5)).toFixed(2);
      c.style.zIndex = L < 1 ? 7 : hotI === i ? 6 : depth > .5 ? 4 : 1;   // far side slips behind the earth
      c._depth = L < 1 ? 0 : depth;
    });
    core.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px)';
    if (contI > -1) { var ct = project(contObj[contI]); contTag.style.transform = 'translate(' + ct.x.toFixed(1) + 'px,' + ct.y.toFixed(1) + 'px)'; }
  }
  function updateLines() {
    if (!desktop) return;
    var sr = stage.getBoundingClientRect();
    cards.forEach(function (c, i) {
      var n = project(servNodes[i].g);
      var b = c.getBoundingClientRect();
      var bx = b.left - sr.left, by = b.top - sr.top, cx = bx + b.width / 2;
      var ax = n.x < bx ? bx : n.x > bx + b.width ? bx + b.width : cx;
      var ay = n.y < by ? by : by + b.height;
      var L = leads[i];
      L.path.setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Q' + (ax + (n.x - ax) * .5).toFixed(1) + ' ' + ay.toFixed(1) + ' ' + n.x.toFixed(1) + ' ' + n.y.toFixed(1));
      L.d1.setAttribute('cx', n.x); L.d1.setAttribute('cy', n.y); L.d2.setAttribute('cx', n.x); L.d2.setAttribute('cy', n.y);
      var vis = Math.max(0, Math.min(1, (n.f + .05) * 4)) * Math.max(0, Math.min(1, ((c._depth || 0) - .3) * 3));
      L.g.style.opacity = (vis * (hotI === -1 ? .55 : hotI === i ? 1 : .15)).toFixed(2);
      L.path.setAttribute('stroke-width', hotI === i ? 2.4 : 1.3);
      L.path.setAttribute('stroke-dasharray', hotI === i ? 'none' : '4 5');
    });
  }
  function placeYouTag() {
    if (!youNode) return;
    var t = project(youBeamTop);
    youTag.style.transform = 'translate(' + t.x.toFixed(1) + 'px,' + t.y.toFixed(1) + 'px)';
    youTag.style.opacity = Math.max(0, Math.min(1, (t.f + .1) * 3)).toFixed(2);
  }

  /* ---------- loop ---------- */
  var px = 0, py = 0, tpx = 0, tpy = 0, introing = true;
  addEventListener('pointermove', function (e) {
    tpx = e.clientX / innerWidth - .5; tpy = e.clientY / innerHeight - .5;
  }, { passive: true });
  var visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: .02 }).observe(stage);
  var clock = new THREE.Clock(), t0 = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || document.body.classList.contains('menu-open')) { clock.getDelta(); return; }
    var dt = Math.min(clock.getDelta(), .05); t0 += dt;
    if (!drag) {
      var goal;
      if (target !== null) goal = nearest(target);
      else if (performance.now() > idleAt) goal = nearest(homeAngle) + (reduce ? 0 : Math.sin(t0 * .22) * .55); // sway around the visitor
      if (goal !== undefined) rotY += (goal - rotY) * (1 - Math.exp(-dt * (target !== null ? 4.5 : returning ? 1.6 : 3)));
    }
    globe.rotation.y = rotY;
    // feed the dot show
    var U = landMat.uniforms;
    U.uMix.value = show.mix; U.uTime.value = t0;
    U.uCA.value.set(show.c[0].v, show.c[1].v, show.c[2].v, show.c[3].v); U.uCB.value.set(show.c[4].v, show.c[5].v);
    camera.updateMatrixWorld(); globe.updateMatrixWorld();
    U.uCenter.value.setFromMatrixPosition(globe.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    // 3D depth: the earth leans toward the pointer and breathes in and out
    px += (tpx - px) * Math.min(dt * 3, 1); py += (tpy - py) * Math.min(dt * 3, 1);
    tiltG.rotation.x = .3 + py * .28;
    tiltG.rotation.z = -px * .12;
    if (!introing) tiltG.position.z = reduce ? 0 : Math.sin(t0 * .6) * .12;
    nodes.forEach(function (n) {
      var k = ((t0 * .9 + n.phase) % 1.6) / 1.6;
      n.ring.scale.setScalar(n.size * (.12 + k * .22));
      n.ring.material.opacity = 1 - k;
    });
    arcs.forEach(function (a) { a.t = (a.t + dt * a.sp) % 1; a.pulse.position.copy(a.curve.getPoint(a.t)); });
    renderer.render(scene, camera);
    placeCards(dt); updateLines(); placeYouTag();
  }

  /* ---------- intro (after the loader on the home page) ---------- */
  function intro() {
    if (typeof gsap === 'undefined' || reduce) { if (renderer) frame(); done(); return; }
    gsap.set('.hero .js-fade', { opacity: 0, y: 18 });
    gsap.set('.hero .js-panel', { opacity: 0, y: 20 });
    gsap.set(cards, { autoAlpha: 0 });
    if (renderer) { tiltG.scale.setScalar(.6); frame(); }
    function go() {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (renderer) {
        tl.to(tiltG.scale, { x: 1.18, y: 1.18, z: 1.18, duration: .9, ease: 'power3.out' }, 0)
          .fromTo(tiltG.position, { z: -1.5 }, { z: .9, duration: .9, ease: 'power3.out' }, 0)
          .to(tiltG.scale, { x: 1, y: 1, z: 1, duration: 1, ease: 'back.out(1.6)' }, .9)
          .to(tiltG.position, { z: 0, duration: 1, ease: 'back.out(1.6)', onComplete: function () { introing = false; } }, .9);
      }
      tl.fromTo(cv, { opacity: 0 }, { opacity: 1, duration: 1 }, 0)
        .to('.hero .js-fade', { opacity: 1, y: 0, duration: .7, stagger: .09 }, .5)
        .set(cards, { autoAlpha: 1 }, .7)
        .from(core ? core.querySelector('b') : [], { scale: 0, rotation: -180, duration: 1, ease: 'back.out(2)' }, .6)
        .add(launchAll, 1.2)
        .to('.hero .js-panel', { opacity: 1, y: 0, duration: .7 }, .9);
    }
    if (window.__tdmReady) go(); else window.addEventListener('tdm:ready', go, { once: true });
  }
  intro();
})();