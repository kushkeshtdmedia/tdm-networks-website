/* ==========================================================================
   testimonials.js — "TDM across India", inside the earth's magnetic field
   1. the earth spins inside its magnetic field lines
   2. when the section comes into view the whole world turns to India and
      zooms in; Noida lights up as TDM HQ
   3. one testimonial at a time: an arc flies from Noida to that client's
      city, a pin drops, and the quote pops out of the pin as a 3D card
      (flies in on the z-axis, holds, flies away), then the next city
   Pins stay lit, so India fills up city by city — pan-India presence.
   Testimonials + their cities live in <ul id="magData"> in index.html.
   ========================================================================== */
(function () {
  var stage = document.getElementById('magStage');
  var cv = document.getElementById('magCv');
  var card = document.getElementById('magCard');
  var data = document.getElementById('magData');
  if (!stage || !cv || !card || !data) return;
  var ctx = cv.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = typeof gsap !== 'undefined';
  var D2R = Math.PI / 180;

  function v3(lat, lng) { var la = lat * D2R, lo = lng * D2R; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; }

  var HQ = { city: 'Noida', lat: 28.54, lng: 77.39 };
  HQ.v = v3(HQ.lat, HQ.lng);
  var FOCUS = { lat: 22.5, lng: 79 };          // centre of India on screen

  var T = [].slice.call(data.querySelectorAll('li')).map(function (li) {
    return { q: li.textContent.trim(), who: li.dataset.who, role: li.dataset.role, c: li.dataset.c || '#FD6508',
             ini: li.dataset.i || '', city: li.dataset.city, v: v3(+li.dataset.lat, +li.dataset.lng), shown: false };
  });

  /* ---------- city chips under the globe ---------- */
  var chipsEl = document.getElementById('magCities'), chips = [];
  if (chipsEl) {
    chipsEl.innerHTML = '<span class="hq"><i></i>Noida · HQ</span>' + T.map(function (t) {
      return '<span style="--c:' + t.c + '"><i></i>' + t.city + '</span>';
    }).join('');
    chips = [].slice.call(chipsEl.querySelectorAll('span')).slice(1);
  }
  var numEl = document.getElementById('magNum');

  /* ---------- geometry ---------- */
  var W, H, R, cx, cy, dpr, small;
  var LINES = [], LAND = [], COVER = [];
  var SHELLS = [
    { L: 1.7, c: [254, 22, 22] }, { L: 2.4, c: [253, 101, 8] },
    { L: 3.3, c: [254, 157, 1] }, { L: 4.6, c: [47, 169, 214] }
  ];
  function build() {
    LINES = [];
    SHELLS.forEach(function (s, si) {
      var t0 = Math.asin(Math.sqrt(1 / s.L));
      for (var a = 0; a < 10; a++) {
        var phi = a / 10 * Math.PI * 2 + si * .17, pts = [];
        for (var k = 0; k <= 56; k++) {
          var th = t0 + (Math.PI - 2 * t0) * k / 56, r = s.L * Math.pow(Math.sin(th), 2);
          pts.push([r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)]);
        }
        LINES.push({ pts: pts, c: s.c, si: si, ph: Math.random() });
      }
    });
    var src = window.TDM_LAND || [];
    LAND = []; COVER = [];
    for (var i = 0; i < src.length; i += 2) { LAND.push(v3(src[i], src[i + 1])); COVER.push(null); }
  }
  function resize() {
    var r = stage.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; small = W < 720;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W * (small ? .22 : .15), H * .21);
    cx = W / 2; cy = small ? H * .42 : H * .5;
  }

  /* ---------- camera (gsap tweens these) ---------- */
  var view = { spin: 0, pitch: .32, roll: -.22, zoom: 1, field: 1 };
  var ZOOM = 4.2, px = 0, py = 0, MAG = .2;
  var cS, sS, cP, sP, cR, sR, cM = Math.cos(MAG), sM = Math.sin(MAG), RZ;
  function setRot() {
    RZ = R * view.zoom;
    cS = Math.cos(view.spin + px * .05); sS = Math.sin(view.spin + px * .05);
    var p = view.pitch + py * .05; cP = Math.cos(p); sP = Math.sin(p);
    cR = Math.cos(view.roll); sR = Math.sin(view.roll);
  }
  function proj(p, mag, out, lift) {
    var k = lift || 1, x = p[0] * k, y = p[1] * k, z = p[2] * k, t;
    if (mag) { t = y * cM - z * sM; z = y * sM + z * cM; y = t; }
    t = x * cS + z * sS; z = -x * sS + z * cS; x = t;
    t = x * cR - y * sR; y = x * sR + y * cR; x = t;
    t = y * cP - z * sP; z = y * sP + z * cP; y = t;
    var D = 9, s = D / (D - z);
    out[0] = cx + x * RZ * s; out[1] = cy - y * RZ * s; out[2] = z; out[3] = s;
    return out;
  }
  var P = [0, 0, 0, 1], Q = [0, 0, 0, 1];
  function hidden(o) { var dx = o[0] - cx, dy = o[1] - cy; return o[2] < 0 && dx * dx + dy * dy < RZ * RZ * 1.02; }

  /* ---------- pins + arcs ---------- */
  var pins = [], arcs = [], time = 0;
  function addPin(v, c, label, hq) {
    pins.push({ v: v, c: c, label: label, hq: !!hq, t0: time, left: !hq && v[0] * HQ.v[2] - v[2] * HQ.v[0] < 0 });
    var cos = Math.cos((hq ? 6 : 4) * D2R);            // light up the land around the pin
    for (var i = 0; i < LAND.length; i++) {
      var l = LAND[i];
      if (l[0] * v[0] + l[1] * v[1] + l[2] * v[2] > cos) COVER[i] = c;
    }
  }
  function slerp(a, b, t) {
    var d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) || 1e-6, s = Math.sin(d);
    var ka = Math.sin((1 - t) * d) / s, kb = Math.sin(t * d) / s;
    return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
  }

  /* ---------- drawing (light theme) ---------- */
  function hexA(c, a) {
    var n = parseInt(c.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function fieldLines(front) {
    var f = view.field;
    ctx.lineWidth = small ? .9 : 1.2;
    LINES.forEach(function (ln) {
      ctx.strokeStyle = 'rgba(' + ln.c + ',' + ((front ? .26 + ln.si * .04 : .08) * f).toFixed(3) + ')';
      ctx.beginPath(); var open = false;
      for (var k = 0; k < ln.pts.length; k++) {
        proj(ln.pts[k], true, P);
        var ok = front ? P[2] >= 0 : (P[2] < 0 && !hidden(P));
        if (ok) { open ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1]); open = true; } else open = false;
      }
      ctx.stroke();
    });
  }
  function fieldPulses() {
    var f = view.field;
    LINES.forEach(function (ln) {
      var u = (time * .07 * (1 + ln.si * .15) + ln.ph) % 1;
      var fi = u * (ln.pts.length - 1), k = fi | 0, w = fi - k, a = ln.pts[k], b = ln.pts[Math.min(k + 1, ln.pts.length - 1)];
      proj([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w], true, P);
      if (hidden(P) || P[2] < 0) return;
      ctx.fillStyle = 'rgba(' + ln.c + ',' + (.8 * f).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(P[0], P[1], 2.6 * P[3], 0, 7); ctx.fill();
    });
  }
  function earth() {
    var halo = ctx.createRadialGradient(cx, cy, RZ * .95, cx, cy, RZ * 1.3);
    halo.addColorStop(0, 'rgba(254,157,1,.22)'); halo.addColorStop(1, 'rgba(254,157,1,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, RZ * 1.3, 0, 7); ctx.fill();
    var body = ctx.createRadialGradient(cx - RZ * .35, cy - RZ * .4, RZ * .05, cx, cy, RZ);
    body.addColorStop(0, '#FFFFFF'); body.addColorStop(.65, '#FBEFE0'); body.addColorStop(1, '#EED7BC');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, RZ, 0, 7); ctx.fill();
    var ds = (small ? 1.3 : 1.7) * Math.sqrt(view.zoom);
    for (var i = 0; i < LAND.length; i++) {
      proj(LAND[i], false, P);
      if (P[2] < .04 || P[0] < -10 || P[0] > W + 10 || P[1] < -10 || P[1] > H + 10) continue;
      var s = ds * P[3];
      ctx.fillStyle = COVER[i] ? hexA(COVER[i], (.45 + P[2] * .5).toFixed(2)) : 'rgba(29,19,12,' + (.1 + P[2] * .32).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(P[0], P[1], s * .6, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(253,101,8,.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, RZ, 0, 7); ctx.stroke();
  }
  function drawArcs() {
    arcs.forEach(function (a) {
      if (a.p <= 0) return;
      ctx.strokeStyle = hexA(a.c, .85); ctx.lineWidth = 2; ctx.setLineDash([]);
      ctx.beginPath(); var n = 40, last = null;
      for (var i = 0; i <= n * a.p; i++) {
        var t = i / n, v = slerp(HQ.v, a.v, t);
        proj(v, false, P, 1 + .05 * Math.sin(Math.PI * t));
        if (P[2] < 0) continue;
        i === 0 ? ctx.moveTo(P[0], P[1]) : ctx.lineTo(P[0], P[1]); last = [P[0], P[1]];
      }
      ctx.stroke();
      if (last && a.p < 1) { ctx.fillStyle = a.c; ctx.beginPath(); ctx.arc(last[0], last[1], 4, 0, 7); ctx.fill(); }
    });
  }
  function drawPins() {
    ctx.font = (small ? '600 10px ' : '600 11.5px ') + '"IBM Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = 'middle';
    pins.forEach(function (p) {
      proj(p.v, false, P);
      if (P[2] < .05) return;
      var age = time - p.t0, k = Math.min(1, age / .55);
      var pop = 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2);   // back-out
      var h = (p.hq ? 34 : 22) * pop, r = (p.hq ? 7 : 5) * pop;
      var ring = (age * .7) % 1;                      // pulse on the ground
      ctx.strokeStyle = hexA(p.c, (1 - ring) * .7); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(P[0], P[1], 4 + ring * (p.hq ? 30 : 20), (4 + ring * (p.hq ? 30 : 20)) * .45, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#1D130C'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(P[0], P[1] - h); ctx.stroke();
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(P[0], P[1] - h, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      if (k > .6) {
        var txt = p.label.toUpperCase(), ty = P[1] - h;
        ctx.textAlign = p.left ? 'right' : 'left';
        var tx = p.left ? P[0] - r - 6 : P[0] + r + 6;
        ctx.globalAlpha = Math.min(1, (k - .6) / .4);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(251,247,242,.95)'; ctx.strokeText(txt, tx, ty);
        ctx.fillStyle = p.hq ? '#C9110F' : '#1D130C'; ctx.fillText(txt, tx, ty);
        ctx.globalAlpha = 1;
      }
    });
  }

  /* ---------- the 3D testimonial card ---------- */
  var cur = -1, active = null, side = 1, timer = null;
  function cardAnchor() { if (!active) return null; proj(active.v, false, Q); return Q[2] > 0 ? [Q[0], Q[1] - 20] : null; }
  function placeCard() {
    var a = cardAnchor(); if (!a) return;
    var cw = card.offsetWidth, ch = card.offsetHeight, x, y;
    if (small) { x = (W - cw) / 2; y = H - ch - 10; }
    else {
      x = side > 0 ? a[0] + 70 : a[0] - 70 - cw;
      x = Math.max(12, Math.min(W - cw - 12, x));
      y = Math.max(12, Math.min(H - ch - 12, a[1] - ch / 2));
    }
    card.style.left = x.toFixed(1) + 'px'; card.style.top = y.toFixed(1) + 'px';
    var op = hasG ? +gsap.getProperty(card, 'opacity') : 1;
    if (op > .05) {                                     // dashed leader from pin to card
      var ex = small ? x + cw / 2 : (side > 0 ? x : x + cw), ey = small ? y : y + ch / 2;
      ctx.save(); ctx.globalAlpha = op; ctx.strokeStyle = active.c; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = active.c; ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  function fillCard(t) {
    card.style.setProperty('--c', t.c);
    card.innerHTML = '<div class="mp-face"><span class="mp-city"><i></i>' + t.city + '</span>' +
      '<blockquote>' + t.q + '</blockquote>' +
      '<footer><b class="mp-av">' + t.ini + '</b><span><strong>' + t.who + '</strong><small>' + t.role + '</small></span></footer></div>';
  }
  function cardIn() {
    if (!hasG || reduce) { card.style.opacity = 1; return; }
    gsap.fromTo(card,
      { opacity: 0, z: -700, rotationY: side * 55, rotationX: 22, scale: .55 },
      { opacity: 1, z: 0, rotationY: side * -9, rotationX: 4, scale: 1, duration: 1.1, ease: 'back.out(1.35)', overwrite: true });
  }
  function cardOut(done) {
    if (!hasG || reduce || !active) { done(); return; }
    gsap.to(card, { opacity: 0, z: 420, rotationY: side * -40, rotationX: -10, scale: 1.08, duration: .6, ease: 'power2.in', overwrite: true, onComplete: done });
  }

  function show(i) {
    clearTimeout(timer);
    cur = (i + T.length) % T.length;
    var t = T[cur];
    if (numEl) numEl.textContent = ('0' + (cur + 1)).slice(-2) + ' / ' + ('0' + T.length).slice(-2);
    chips.forEach(function (c, j) { c.classList.toggle('now', j === cur); });
    cardOut(function () {
      active = t;
      proj(t.v, false, Q); side = Q[0] >= cx ? 1 : -1;
      fillCard(t);
      var land = function () {
        if (!t.shown) { t.shown = true; addPin(t.v, t.c, t.city); chips[cur] && chips[cur].classList.add('on'); }
        cardIn();
      };
      var arc = arcs.filter(function (a) { return a.t === t; })[0];
      if (!arc) {
        arc = { t: t, v: t.v, c: t.c, p: 0 }; arcs.push(arc);
        if (hasG && !reduce) gsap.to(arc, { p: 1, duration: .9, ease: 'power2.inOut', onComplete: land });
        else { arc.p = 1; land(); }
      } else land();
    });
    if (!reduce) timer = setTimeout(function next() {
      if (!visible || hover || document.hidden) { timer = setTimeout(next, 800); return; }
      show(cur + 1);
    }, 5600);
  }
  var hover = false;
  card.addEventListener('pointerenter', function () { hover = true; });
  card.addEventListener('pointerleave', function () { hover = false; });
  var prevB = document.getElementById('magPrev'), nextB = document.getElementById('magNext');
  prevB && prevB.addEventListener('click', function () { if (started) show(cur - 1); });
  nextB && nextB.addEventListener('click', function () { if (started) show(cur + 1); });

  /* ---------- intro: the world turns to India ---------- */
  var started = false;
  function intro() {
    if (started) return; started = true;
    var to = -FOCUS.lng * D2R, d = (((to - view.spin) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    var spinTo = view.spin + d + 2 * Math.PI;           // one extra full turn on the way
    if (!hasG || reduce) {
      view.spin = spinTo; view.pitch = FOCUS.lat * D2R; view.roll = 0; view.zoom = ZOOM; view.field = .5;
      addPin(HQ.v, '#FE1616', 'Noida · TDM HQ', true);
      T.forEach(function (t, j) { t.shown = true; addPin(t.v, t.c, t.city); arcs.push({ t: t, v: t.v, c: t.c, p: 1 }); chips[j] && chips[j].classList.add('on'); });
      show(0); return;
    }
    gsap.timeline()
      .to(view, { spin: spinTo, duration: 3, ease: 'power3.inOut' })
      .to(view, { pitch: FOCUS.lat * D2R, roll: 0, duration: 2.6, ease: 'power2.inOut' }, .3)
      .to(view, { zoom: ZOOM, field: .5, duration: 1.8, ease: 'power3.inOut' }, 1.4)
      .add(function () { addPin(HQ.v, '#FE1616', 'Noida · TDM HQ', true); }, 3.1)
      .add(function () { show(0); }, 3.9);
  }

  /* ---------- loop ---------- */
  var running = false, visible = false, last = 0;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (document.body.classList.contains('menu-open')) { last = now; return; }
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now; time += dt;
    if (!started) view.spin += .12 * dt;
    setRot();
    ctx.clearRect(0, 0, W, H);
    fieldLines(false);
    earth();
    fieldLines(true); fieldPulses();
    drawArcs(); drawPins();
    placeCard();
  }
  function still() { setRot(); ctx.clearRect(0, 0, W, H); fieldLines(false); earth(); fieldLines(true); drawArcs(); drawPins(); placeCard(); }

  stage.addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1;
  });
  stage.addEventListener('pointerleave', function () { px = py = 0; });

  build(); resize();
  addEventListener('resize', function () { resize(); if (reduce) still(); });
  if (reduce) { intro(); time = 9; still(); return; }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible && !running) { running = true; last = 0; requestAnimationFrame(frame); }
    else if (!visible) running = false;
    if (visible && es[0].intersectionRatio > .35) intro();
  }, { root: document.getElementById('page'), threshold: [0, .35, .6] }) : null;
  if (io) io.observe(stage); else { running = visible = true; requestAnimationFrame(frame); intro(); }
})();