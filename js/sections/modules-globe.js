/* modules globe — three.js earth, nodes, arcs, orbiting cards */
/* modules globe — ivory earth, land dots, module nodes, arcs, orbit rings, leader lines to cards */
(function () {
  var stage = document.getElementById('globeStage'), cv = document.getElementById('globeCv');
  if (!stage || !cv || typeof THREE === 'undefined') return;
  var LAND = window.TDM_LAND || [];
  var cards = [].slice.call(stage.querySelectorAll('.gcard'));
  var svg = document.getElementById('gLines');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MODS = [
    { lat: 28.6, lng: 77.2, c: '#FD6508' }, { lat: 51.5, lng: -0.1, c: '#FE9D01' },
    { lat: 25.2, lng: 55.3, c: '#54C4E9' }, { lat: 1.35, lng: 103.8, c: '#FE1616' },
    { lat: -26.2, lng: 28.0, c: '#C9110F' }
  ];
  var EXTRA = [[40.7, -74], [35.7, 139.7], [-33.9, 151.2], [-23.5, -46.6], [55.8, 37.6], [6.5, 3.4], [19.1, 72.9], [48.9, 2.35]];

  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  camera.position.set(0, 0, 5.2);
  var tiltG = new THREE.Group(); tiltG.rotation.x = .32; scene.add(tiltG);
  var globe = new THREE.Group(); tiltG.add(globe);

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

  // ivory sphere with a warm fresnel rim
  var sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 72), new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-max(dot(vN,vV),0.),3.2); vec3 base = mix(vec3(1.,.992,.975), vec3(.98,.95,.9), 1.-vN.y*.5-.5); vec3 col = mix(base, vec3(1.,.66,.3), f*.45); gl_FragColor = vec4(col,1.); }'
  }));
  globe.add(sphere);
  // soft warm halo behind the globe
  var halo = new THREE.Mesh(new THREE.SphereGeometry(1.16, 48, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(dot(vN,vV),0.)+.02, 3.2); gl_FragColor = vec4(1.,.6,.2, f*.55); }'
  }));
  tiltG.add(halo);

  // graticule
  var gmat = new THREE.LineBasicMaterial({ color: 0x8C5A2B, transparent: true, opacity: .12 });
  for (var la = -60; la <= 60; la += 30) {
    var pts = []; for (var lo = -180; lo <= 180; lo += 4) pts.push(v3(la, lo, 1.001));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gmat));
  }
  for (var lo2 = -180; lo2 < 180; lo2 += 30) {
    var pts2 = []; for (var la2 = -88; la2 <= 88; la2 += 4) pts2.push(v3(la2, lo2, 1.001));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), gmat));
  }

  // land as dots
  var pos = new Float32Array(LAND.length / 2 * 3), cols = new Float32Array(LAND.length / 2 * 3);
  var cA = new THREE.Color('#6B4527'), cB = new THREE.Color('#D2691E');
  for (var i = 0; i < LAND.length; i += 2) {
    var p = v3(LAND[i], LAND[i + 1], 1.004), j = i / 2 * 3;
    pos[j] = p.x; pos[j + 1] = p.y; pos[j + 2] = p.z;
    var mix = Math.random() * .45; var cc = cA.clone().lerp(cB, mix);
    cols[j] = cc.r; cols[j + 1] = cc.g; cols[j + 2] = cc.b;
  }
  var lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  lg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  var landMat = new THREE.ShaderMaterial({
    uniforms: { uSize: { value: 4 } }, transparent: true, depthWrite: false, vertexColors: true,
    vertexShader: 'uniform float uSize; varying vec3 vC; varying float vF; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normalize(position)); vF = dot(n, normalize(-mv.xyz)); gl_PointSize = uSize; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying vec3 vC; varying float vF; void main(){ if (vF < 0.) discard; vec2 d = gl_PointCoord-.5; float r = length(d); if (r > .5) discard; gl_FragColor = vec4(vC, smoothstep(.5,.3,r)*(.35+.65*smoothstep(0.,.35,vF))); }'
  });
  globe.add(new THREE.Points(lg, landMat));

  // module nodes + extra city nodes
  var nodes = [];
  function addNode(lat, lng, color, big) {
    var g = new THREE.Group(); g.position.copy(v3(lat, lng, 1.01)); globe.add(g);
    var core = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('#ffffff', color), color: 0xffffff, depthWrite: false }));
    core.scale.setScalar(big ? .09 : .045); g.add(core);
    var ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('rgba(0,0,0,0)', color), transparent: true, depthWrite: false }));
    ring.scale.setScalar(big ? .2 : .1); g.add(ring);
    var n = { g: g, ring: ring, big: big, phase: Math.random() * 6, color: color };
    nodes.push(n); return n;
  }
  var modNodes = MODS.map(function (m) { return addNode(m.lat, m.lng, m.c, true); });
  EXTRA.forEach(function (e) { addNode(e[0], e[1], '#FD6508', false); });

  // arcs with travelling pulses
  var arcs = [];
  function arc(a, b, color) {
    var A = v3(a[0], a[1], 1.01), B = v3(b[0], b[1], 1.01);
    var mid = A.clone().add(B).multiplyScalar(.5), d = A.distanceTo(B);
    mid.normalize().multiplyScalar(1.01 + d * .42);
    var curve = new THREE.QuadraticBezierCurve3(A, mid, B);
    var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),
      new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: .55 }));
    globe.add(line);
    var pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('#fff', color), depthWrite: false }));
    pulse.scale.setScalar(.05); globe.add(pulse);
    arcs.push({ curve: curve, pulse: pulse, t: Math.random(), sp: .12 + Math.random() * .1 });
  }
  var LL = MODS.map(function (m) { return [m.lat, m.lng]; });
  arc(LL[1], LL[2], '#FE9D01'); arc(LL[2], LL[0], '#FD6508'); arc(LL[0], LL[3], '#FE1616');
  arc(LL[2], LL[4], '#C9110F'); arc(LL[1], LL[0], '#FD6508'); arc(LL[4], LL[3], '#FE1616');
  arc(LL[1], EXTRA[0], '#54C4E9'); arc(LL[3], EXTRA[1], '#54C4E9'); arc(LL[3], EXTRA[2], '#54C4E9');
  arc(LL[4], EXTRA[3], '#FE9D01'); arc(LL[1], EXTRA[4], '#FE9D01'); arc(LL[0], EXTRA[6], '#FD6508');

  // orbit rings around the globe (not rotating with it)
  var rings = [];
  [[1.42, .72, .18, '#FD6508'], [1.58, .56, -.22, '#FE9D01'], [1.3, .9, .05, '#54C4E9']].forEach(function (r, k) {
    var pts = []; for (var a = 0; a <= 128; a++) { var t = a / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r[0], 0, Math.sin(t) * r[0] * r[1])); }
    var ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: new THREE.Color(r[3]), transparent: true, opacity: .45 }));
    var holder = new THREE.Group(); holder.rotation.z = r[2]; holder.rotation.x = .12 * k; holder.add(ring); scene.add(holder);
    var comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex('#fff', r[3]), depthWrite: false }));
    comet.scale.setScalar(.07); holder.add(comet);
    rings.push({ r: r, comet: comet, t: k * 2.1 });
  });

  // sizing
  var W = 0, H = 0;
  function resize() {
    W = cv.clientWidth; H = cv.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.z = W < 700 ? 4.4 : 5.2;
    camera.updateProjectionMatrix();
    landMat.uniforms.uSize.value = Math.max(2.2, H / 220) * Math.min(devicePixelRatio || 1, 2);
  }
  addEventListener('resize', resize); resize();

  // rotation: gentle sway around a centre facing the module desks; drag to spin; hover a card to face its node
  var CENTER = -Math.PI * .72, rotY = CENTER, target = null, drag = null, vel = 0;
  function faceAngle(n) {
    var p = n.g.position; return -Math.atan2(p.x, p.z);
  }
  cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, r: rotY }; target = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (drag) { var nr = drag.r + (e.clientX - drag.x) * .008; vel = nr - rotY; rotY = nr; } });
  cv.addEventListener('pointerup', function () { drag = null; });

  var hotI = -1, orbitA = 0, orbitSpeed = .16, orbitOn = false;
  var ORX = 2.05, ORZ = 1.55, ORY = .62;
  function hot(i) {
    hotI = i;
    cards.forEach(function (c, k) { c.classList.toggle('is-hot', k === i); });
    if (i > -1) {
      var a = faceAngle(modNodes[i]) + (orbitOn ? 0 : 0);
      while (a - rotY > Math.PI) a -= Math.PI * 2;
      while (rotY - a > Math.PI) a += Math.PI * 2;
      target = a;
    } else target = null;
  }
  cards.forEach(function (c, i) {
    c.addEventListener('pointerenter', function () { hot(i); });
    c.addEventListener('pointerleave', function () { hot(-1); });
    c.addEventListener('focus', function () { hot(i); });
    c.addEventListener('blur', function () { hot(-1); });
  });

  // leader lines
  var NS = 'http://www.w3.org/2000/svg', leads = cards.map(function (c, i) {
    var g = document.createElementNS(NS, 'g');
    var path = document.createElementNS(NS, 'path'); path.setAttribute('stroke', MODS[i].c);
    var d1 = document.createElementNS(NS, 'circle'); d1.setAttribute('r', 3.5); d1.setAttribute('fill', MODS[i].c);
    var d2 = document.createElementNS(NS, 'circle'); d2.setAttribute('r', 7); d2.setAttribute('fill', 'none'); d2.setAttribute('stroke', MODS[i].c);
    g.appendChild(path); g.appendChild(d2); g.appendChild(d1); svg.appendChild(g);
    return { g: g, path: path, d1: d1, d2: d2 };
  });
  var tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  var cp = new THREE.Vector3();
  function placeCards(dt) {
    orbitOn = innerWidth >= 900;
    stage.classList.toggle('orbiting', orbitOn);
    if (!orbitOn) { cards.forEach(function (c) { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; }); return; }
    if (hotI === -1 && !reduce) orbitA += dt * orbitSpeed;
    var sr = stage.getBoundingClientRect(), cr = cv.getBoundingClientRect();
    cards.forEach(function (c, i) {
      var a = orbitA + i * Math.PI * 2 / cards.length;
      // tilted ring: front of the ring sits lower, back sits higher, like the orbit lines
      cp.set(Math.cos(a) * ORX, -Math.sin(a) * ORY + .05, Math.sin(a) * ORZ);
      var depth = (Math.sin(a) + 1) / 2;                     // 0 = far side, 1 = nearest
      cp.project(camera);
      var x = (cp.x * .5 + .5) * cr.width + cr.left - sr.left;
      var y = (-cp.y * .5 + .5) * cr.height + cr.top - sr.top;
      var sc = (.62 + depth * .42) * (hotI === i ? 1.08 : 1);
      c.style.transform = 'translate(' + (x - c.offsetWidth / 2).toFixed(1) + 'px,' + (y - c.offsetHeight / 2).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
      c.style.opacity = (.45 + depth * .55).toFixed(2);
      c.style.zIndex = depth > .5 ? 4 : 1;                   // behind the earth on the far side
      c._depth = depth;
    });
  }
  function updateLines() {
    if (innerWidth < 900) return;
    var sr = stage.getBoundingClientRect(), cr = cv.getBoundingClientRect();
    cards.forEach(function (c, i) {
      var n = modNodes[i]; n.g.getWorldPosition(tmp);
      var facing = tmp.clone().normalize().dot(camDir.copy(camera.position).sub(tmp).normalize());
      tmp.project(camera);
      var nx = (tmp.x * .5 + .5) * cr.width + cr.left - sr.left, ny = (-tmp.y * .5 + .5) * cr.height + cr.top - sr.top;
      var b = c.getBoundingClientRect();
      var bx = b.left - sr.left, by = b.top - sr.top, cx = bx + b.width / 2, cy = by + b.height / 2;
      // anchor on the card edge nearest the node
      var ax = nx < bx ? bx : nx > bx + b.width ? bx + b.width : cx;
      var ay = ny < by ? by : ny > by + b.height ? by + b.height : cy;
      if (ax === cx && ay === cy) ay = by + b.height;
      var mx = ax + (nx - ax) * .5, my = ay;
      var L = leads[i];
      L.path.setAttribute('d', 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + nx.toFixed(1) + ' ' + ny.toFixed(1));
      L.d1.setAttribute('cx', nx); L.d1.setAttribute('cy', ny); L.d2.setAttribute('cx', nx); L.d2.setAttribute('cy', ny);
      var vis = Math.max(0, Math.min(1, (facing + .05) * 4)) * Math.max(0, Math.min(1, ((c._depth === undefined ? 1 : c._depth) - .35) * 3));
      L.g.style.opacity = (vis * (hotI === -1 || hotI === i ? 1 : .35)).toFixed(2);
      L.path.setAttribute('stroke-width', hotI === i ? 2.4 : 1.4);
      L.path.setAttribute('stroke-dasharray', hotI === i ? 'none' : '4 5');
    });
  }

  var visible = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: .05 }).observe(stage);
  else visible = true;

  var clock = new THREE.Clock(), t0 = 0;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || document.body.classList.contains('menu-open')) { clock.getDelta(); return; }
    var dt = Math.min(clock.getDelta(), .05); t0 += dt;
    if (!drag) {
      if (target !== null) rotY += (target - rotY) * (1 - Math.exp(-dt * 4.5));
      else if (!reduce) { vel *= Math.pow(.94, dt * 60); rotY += vel + dt * .14; }
    }
    globe.rotation.y = rotY;
    nodes.forEach(function (n) {
      var k = ((t0 * .9 + n.phase) % 1.6) / 1.6;
      n.ring.scale.setScalar((n.big ? .12 : .06) + k * (n.big ? .22 : .1));
      n.ring.material.opacity = 1 - k;
    });
    arcs.forEach(function (a) { a.t = (a.t + dt * a.sp) % 1; a.pulse.position.copy(a.curve.getPoint(a.t)); });
    rings.forEach(function (r) {
      r.t += dt * .35; var q = r.r;
      r.comet.position.set(Math.cos(r.t) * q[0], 0, Math.sin(r.t) * q[0] * q[1]);
    });
    renderer.render(scene, camera);
    placeCards(dt);
    updateLines();
  }
  frame();
})();
