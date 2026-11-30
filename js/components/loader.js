/* ==========================================================================
   loader.js — home loader: "galaxy to earth" (ivory theme)
   1 · on the site's ivory paper, a spiral galaxy of tiny TDM-coloured cubes spins in
   2 · the cubes pull together into the earth (land = cubes) — the leftovers
       settle into an orbit ring around it
   3 · the TDM Networks badge lands, counter hits 100
   4 · an ivory circle opens from the earth straight into the site
   Click / tap to speed it up. Never blocks the page for more than 9s.
   ========================================================================== */
(function () {
  var L = document.getElementById('tdmLoader'); if (!L) return;
  function done() {
    document.body.classList.remove('is-loading');
    if (L.parentNode) L.parentNode.removeChild(L);
    window.__tdmReady = true;
    window.dispatchEvent(new Event('tdm:ready'));
  }
  if (typeof gsap === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; }
  document.body.classList.add('is-loading');

  var cv = document.getElementById('ldGx'), ctx = cv.getContext('2d');
  var iris = L.querySelector('.ld-iris'), logo = L.querySelector('.ld-brand');
  var pctEl = document.getElementById('ldPct'), bar = L.querySelector('.ld-pct i'), msg = document.getElementById('ldMsg');
  var W, H, DPR, CX, CY, R;
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    CX = W / 2; CY = H * (W < 620 ? .42 : .43);
    R = Math.min(W * (W < 620 ? .36 : .5), H * .25);
  }
  size(); addEventListener('resize', size);

  /* ---- particles ---- */
  var LAND = window.TDM_LAND || [];
  var WARM = ['#FE1616', '#FD6508', '#FE9D01', '#C9110F', '#FF7A2E', '#E85A00'];
  var COOL = ['#2FA9D6', '#54C4E9', '#1F8DB8'];
  var P = [], i, nLand = Math.floor(LAND.length / 2), nRing = W < 620 ? 380 : 620;
  var D = Math.PI / 180;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  for (i = 0; i < nLand + nRing; i++) {
    var land = i < nLand, arm = i % 3, rr = Math.pow(Math.random(), .62);
    var p = {
      // galaxy position: three spiral arms
      gr: rr, ga: arm * 2.094 + rr * 3.6 + rnd(-.32, .32) * (1.2 - rr), gz: rnd(-1, 1) * (1 - rr) * .25,
      land: land, s: land ? rnd(1.5, 2.4) : rnd(1.1, 2), tw: Math.random() * 6.28,
      c: land ? pick(WARM) : (Math.random() < .7 ? pick(COOL) : pick(WARM)),
      d: rr * .55 + Math.random() * .2            // inner arms reach the earth first
    };
    if (land) { p.lat = LAND[i * 2] * D; p.lng = LAND[i * 2 + 1] * D; }
    else { p.ra = Math.random() * 6.283; p.rr = rnd(1.42, 1.78); p.rz = rnd(-.035, .035); }
    P.push(p);
  }
  var STARS = [];
  for (i = 0; i < 220; i++) STARS.push({ x: Math.random(), y: Math.random(), s: Math.random() * 1.3 + .3, t: Math.random() * 6.28 });

  /* ---- timeline values that the draw loop reads ---- */
  var S = { gIn: 0, spin: 0, morph: 0, glow: 0, zoom: 1, ui: 0 };
  var prog = { p: 0 };
  var t0 = performance.now(), alive = true;
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  function frame(now) {
    if (!alive) return;
    var t = (now - t0) / 1000;
    ctx.globalCompositeOperation = 'source-over';
    // ivory paper + soft brand glows + the site's faint grid
    ctx.fillStyle = '#F7F1E9'; ctx.fillRect(0, 0, W, H);
    var g = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * .7);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(.55, 'rgba(244,237,228,.6)'); g.addColorStop(1, 'rgba(234,223,209,1)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var g1 = ctx.createRadialGradient(W * .15, H * .85, 0, W * .15, H * .85, W * .45);
    g1.addColorStop(0, 'rgba(84,196,233,.14)'); g1.addColorStop(1, 'rgba(84,196,233,0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W * .85, H * .15, 0, W * .85, H * .15, W * .45);
    g2.addColorStop(0, 'rgba(254,157,1,.16)'); g2.addColorStop(1, 'rgba(254,157,1,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(29,19,12,.045)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var gx0 = (W / 2) % 64; gx0 < W; gx0 += 64) { ctx.moveTo(gx0 + .5, 0); ctx.lineTo(gx0 + .5, H); }
    for (var gy0 = (H / 2) % 64; gy0 < H; gy0 += 64) { ctx.moveTo(0, gy0 + .5); ctx.lineTo(W, gy0 + .5); }
    ctx.stroke();
    for (var k = 0; k < STARS.length; k++) {
      var st = STARS[k]; ctx.globalAlpha = .12 + .2 * (.5 + .5 * Math.sin(t * 2 + st.t));
      ctx.fillStyle = k % 3 ? '#FD6508' : '#2FA9D6'; ctx.fillRect(st.x * W, st.y * H, st.s, st.s);
    }
    ctx.globalAlpha = 1;

    // the earth: a peach glass sphere, like the hero globe
    var Z = S.zoom, ER = R * Z;
    if (S.glow > 0) {
      var a = ctx.createRadialGradient(CX, CY, ER * .85, CX, CY, ER * 1.4);
      a.addColorStop(0, 'rgba(254,157,1,' + .28 * S.glow + ')'); a.addColorStop(1, 'rgba(254,157,1,0)');
      ctx.fillStyle = a; ctx.beginPath(); ctx.arc(CX, CY, ER * 1.4, 0, 6.283); ctx.fill();
      var b = ctx.createRadialGradient(CX - ER * .35, CY - ER * .4, 0, CX, CY, ER);
      b.addColorStop(0, 'rgba(255,255,255,' + S.glow + ')'); b.addColorStop(.7, 'rgba(255,240,224,' + .95 * S.glow + ')'); b.addColorStop(1, 'rgba(255,214,170,' + .95 * S.glow + ')');
      ctx.fillStyle = b; ctx.beginPath(); ctx.arc(CX, CY, ER, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(253,101,8,' + .25 * S.glow + ')'; ctx.lineWidth = 1.2; ctx.stroke();
    }

    var rot = t * .45 - 2.89, tilt = .38, ct = Math.cos(tilt), sn = Math.sin(tilt);
    var GR = Math.max(W, H) * .62 * (.35 + .65 * S.gIn), gs = t * .5 + S.spin;
    for (var j = 0; j < P.length; j++) {
      var q = P[j];
      // 1 · galaxy
      var ang = q.ga + gs * (1.4 - q.gr * .6);
      var gx = CX + Math.cos(ang) * q.gr * GR, gy = CY + (Math.sin(ang) * q.gr * GR) * .42 + q.gz * GR * .3;
      // 2 · earth / ring target
      var x3, y3, z3;
      if (q.land) {
        var lo = q.lng + rot, cl = Math.cos(q.lat);
        x3 = cl * Math.sin(lo); y3 = -Math.sin(q.lat); z3 = cl * Math.cos(lo);
        var y2 = y3 * ct - z3 * sn; z3 = y3 * sn + z3 * ct; y3 = y2;
      } else {
        var ra = q.ra + t * .35;
        x3 = Math.cos(ra) * q.rr; z3 = Math.sin(ra) * q.rr; y3 = q.rz;
        var ry = y3 * Math.cos(1.2) - z3 * Math.sin(1.2); z3 = y3 * Math.sin(1.2) + z3 * Math.cos(1.2); y3 = ry;
        var rx = x3 * Math.cos(.35) - y3 * Math.sin(.35); y3 = x3 * Math.sin(.35) + y3 * Math.cos(.35); x3 = rx;
      }
      var ex = CX + x3 * ER, ey = CY + y3 * ER;
      // 3 · blend with a swirl
      var m = Math.min(1, Math.max(0, (S.morph * 1.6 - q.d))); m = ease(m);
      var sw = Math.sin(m * Math.PI) * 60 * (1 - q.gr * .5);
      var px = gx + (ex - gx) * m - Math.sin(ang) * sw, py = gy + (ey - gy) * m + Math.cos(ang) * sw * .4;
      var al = (.25 + .75 * S.gIn) * (.75 + .25 * Math.sin(t * 3 + q.tw));
      if (m > 0) { var face = z3 > 0 ? 1 : (q.land ? 0 : .25); al = al * (1 - m) + m * face; }
      if (al < .02) continue;
      var sz = q.s * (1 + m * (Z - 1) * .5) * (q.land && z3 > 0 ? 1 + z3 * .35 * m : 1);
      ctx.globalAlpha = al; ctx.fillStyle = q.c;
      ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---- the story ---- */
  var tl = gsap.timeline({ onComplete: function () { alive = false; done(); } });
  tl.to(S, { gIn: 1, duration: 1.6, ease: 'power3.out' }, 0)
    .to(S, { spin: 2.4, duration: 3, ease: 'power2.inOut' }, 0)
    .call(function () { msg.textContent = 'Shaping the world'; }, null, 1.35)
    .to(S, { morph: 1, duration: 2, ease: 'power1.inOut' }, 1.3)
    .to(S, { glow: 1, duration: 1.1, ease: 'power2.out' }, 2.4)
    .to(prog, { p: 100, duration: 3.6, ease: 'power1.inOut', onUpdate: function () {
        var v = Math.round(prog.p); pctEl.textContent = (v < 10 ? '0' : '') + v; bar.style.setProperty('--p', prog.p / 100);
      } }, 0)
    .fromTo(logo, { opacity: 0, y: 24, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .8, ease: 'back.out(1.6)' }, 2.9)
    .call(function () { msg.textContent = 'Welcome'; }, null, 3.4)
    // open into the site
    .to(S, { zoom: 1.25, duration: .9, ease: 'power2.in' }, 3.85)
    .to('.ld-ui', { opacity: 0, y: 12, duration: .35, ease: 'power2.in' }, 3.9)
    .fromTo(iris, { '--r': '0px' }, { '--r': function () { return Math.hypot(W, H) + 'px'; }, duration: .95, ease: 'power3.in',
        onStart: function () { iris.style.setProperty('--cx', CX + 'px'); iris.style.setProperty('--cy', CY + 'px'); } }, 4)
    .to(L, { opacity: 0, duration: .35, ease: 'power1.out' }, 4.9);

  setTimeout(function () { if (!window.__tdmReady) tl.progress(1); }, 9000);
  L.addEventListener('click', function () { tl.timeScale(3); });
})();