/* nav logo mark — three.js, three parts spinning + orbiting in their box */
/* nav logo mark: spin + depth trip + slow orbit, confined to the mark's own box */
(function () {
  var canvas = document.getElementById('logoMark');
  if (!canvas || typeof THREE === 'undefined') return;
  var SPIN_PERIOD = 4, Z_PERIOD = 4, Z_BACK = -2.2, Z_FRONT = 1.4,
      SCALE_FAR = 0.72, SCALE_NEAR = 1.0, ORBIT_PERIOD = 12, ORBIT_FILL = 0.18, S = 2.2;
  var PARTS = [
  { src:"assets/img/mark-1.png", w:0.530, h:0.470, cx:-0.125, cy: 0.225, depth: 0.00 },
  { src:"assets/img/mark-2.png",  w:0.450, h:0.515, cx: 0.180, cy: 0.013, depth: 0.16 },
  { src:"assets/img/mark-3.png", w:0.450, h:0.505, cx:-0.160, cy:-0.183, depth: 0.30 }
];
  window.__tdmCubeSrc = PARTS[1].src;
  var renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8);
  var rig = new THREE.Group(), spin = new THREE.Group();
  rig.add(spin); scene.add(rig);
  var loader = new THREE.TextureLoader();
  PARTS.forEach(function (p) {
    var tex = loader.load(p.src); tex.anisotropy = 8;
    var m = new THREE.Mesh(new THREE.PlaneGeometry(p.w * S, p.h * S),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.position.set(p.cx * S, p.cy * S, p.depth * 0.6);
    spin.add(m);
  });
  var sc = document.createElement('canvas'); sc.width = sc.height = 128;
  var g = sc.getContext('2d'), grd = g.createRadialGradient(64,64,2,64,64,62);
  grd.addColorStop(0,'rgba(90,55,25,.35)'); grd.addColorStop(1,'rgba(90,55,25,0)');
  g.fillStyle = grd; g.fillRect(0,0,128,128);
  var shadow = new THREE.Mesh(new THREE.PlaneGeometry(S * 1.1, S * 1.1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.position.set(0.1, -0.12, -0.3); rig.add(shadow);

  var orbitX = 0.5, orbitY = 0.5;
  function resize() {
    var w = canvas.clientWidth || 46, h = canvas.clientHeight || 46;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    var halfH = Math.tan((camera.fov * Math.PI / 180) / 2) * camera.position.z;
    orbitY = halfH * ORBIT_FILL;
    orbitX = Math.min(halfH * camera.aspect * ORBIT_FILL, orbitY * 1.7);
  }
  addEventListener('resize', resize); resize();

  var hoverTarget = 1, hover = 1;
  var wrap = canvas.closest('a') || canvas;
  wrap.addEventListener('pointerenter', function () { hoverTarget = 1.08; });
  wrap.addEventListener('pointerleave', function () { hoverTarget = 1; });

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    var t = reduced ? 1 : clock.getElapsedTime();
    spin.rotation.z = -(t / SPIN_PERIOD) * Math.PI * 2;
    var mid = (Z_FRONT + Z_BACK) / 2, amp = (Z_FRONT - Z_BACK) / 2;
    var near = -Math.cos((t / Z_PERIOD) * Math.PI * 2);
    rig.position.z = mid + amp * near;
    var orbit = (t / ORBIT_PERIOD) * Math.PI * 2;
    rig.position.x = Math.cos(orbit) * orbitX;
    rig.position.y = Math.sin(orbit) * orbitY;
    var k = (near + 1) / 2;
    shadow.scale.setScalar(1.4 - k * 0.4);
    shadow.material.opacity = 0.35 + k * 0.45;
    hover += (hoverTarget - hover) * 0.12;
    rig.scale.setScalar((SCALE_FAR + (SCALE_NEAR - SCALE_FAR) * k) * hover);
    renderer.render(scene, camera);
  }
  frame();
})();
