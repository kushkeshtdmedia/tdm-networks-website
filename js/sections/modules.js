/* ==========================================================================
   modules.js — "Our modules" board
   1. As the section rises into view, hundreds of tiny TDM cubes (points) fly
      in from every side and lock together into the screen.
   2. Each screen HOLDS still while you scroll, so its content can be read.
   3. On further scroll the screen bursts into tiny cubes that fill the whole
      stage, float for a moment while they recolour, then fly back and lock
      together as the next screen. Ten screens — two per module.
   4. The heading lives: "Five modules, one board" first; once the board is
      built, "Five modules," folds away and the heading rolls to the module on
      screen, with the sub-section underneath ("Store signage & façades").
   5. "Pause your scroll": the board plays by itself — 8 s per screen, with a
      timer, arrows, play/pause and a "Skip to next section" button.
   ========================================================================== */
(function () {
  var sec = document.getElementById('modules');
  var board = document.getElementById('modBoard');
  var tpl = document.getElementById('modFaces');
  if (!sec || !board || !tpl) return;
  var page = document.getElementById('page');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frame = board.parentNode;
  var bezel = document.createElement('div'); bezel.className = 'mod-bezel'; frame.insertBefore(bezel, frame.firstChild);
  var hint = sec.querySelector('.mod-hint');

  /* ---------- the ten screens ---------- */
  var src = [].slice.call(tpl.content.querySelectorAll('.mf'));
  var S = src.length, MAXT = S - 1;
  var dotsEl = document.getElementById('modDots');
  function hexes(str) {
    var m = (str || '').match(/#[0-9a-f]{6}/gi) || ['#FD6508', '#FE9D01'];
    return m.map(function (h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; });
  }
  var slides = src.map(function (f) {
    var el = f.cloneNode(true); el.classList.add('mod-slide'); el.setAttribute('aria-hidden', 'true');
    board.insertBefore(el, dotsEl);
    var d = document.createElement('i'); if (dotsEl) dotsEl.appendChild(d);
    return { el: el, dot: d, m: +f.dataset.m, s: f.dataset.s || '', cols: hexes(f.style.getPropertyValue('--bg')), op: -1 };
  });
  function grad(cs, t) {
    if (cs.length === 1) return cs[0].slice();
    var n = cs.length - 1, x = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(x), f = x - i, a = cs[i], b = cs[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }

  /* ---------- the tiny cubes (drawn on one canvas, so hundreds stay smooth) ---------- */
  var cv = document.createElement('canvas'); cv.className = 'mod-px'; cv.setAttribute('aria-hidden', 'true');
  frame.appendChild(cv);
  var cx = cv.getContext('2d');
  var W = 0, H = 0, BX = 0, BY = 0, MX = 0, MY = 0, CW = 0, CH = 0, cell = 0, cellY = 0, dpr = 1, pts = [];
  function size() {
    W = board.clientWidth; H = board.clientHeight; BX = board.offsetLeft; BY = board.offsetTop;
    MX = Math.round(W * .3); MY = Math.round(H * .35);
    CW = frame.clientWidth + MX * 2; CH = frame.clientHeight + MY * 2;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = CW * dpr; cv.height = CH * dpr;
    cv.style.width = CW + 'px'; cv.style.height = CH + 'px'; cv.style.left = -MX + 'px'; cv.style.top = -MY + 'px';
    var target = innerWidth < 600 ? 14 : 18;              // size of one cube ("point") in px
    var GX = Math.max(12, Math.round(W / target)); cell = W / GX;
    var GY = Math.max(8, Math.round(H / cell)); cellY = H / GY;
    pts = [];
    for (var y = 0; y < GY; y++) for (var x = 0; x < GX; x++) {
      var nx = (x + .5) / GX, ny = (y + .5) / GY, rnd = Math.random;
      var lit = (nx > .56 && nx < .94 && ny > .15 && ny < .85) ? .2 : 0;   // the picture area glows a little
      if (rnd() < .04) lit = .55;                                          // a few sparkles
      var p = { gx: MX + BX + x * cell, gy: MY + BY + y * cellY,
        nx: nx, ny: ny,
        sx: (rnd() - .5) * W * .45 + (nx - .5) * W * .25, sy: (rnd() - .5) * H * .5 + (ny - .5) * H * .25, sz: -150 + rnd() * 550,
        d: Math.min(1, nx * .75 + rnd() * .25), spin: rnd() * 6.283, vr: (rnd() - .5) * 6 };
      p.c = slides.map(function (s) {
        var c = grad(s.cols, nx * .62 + ny * .38);
        return [c[0] + (255 - c[0]) * lit, c[1] + (255 - c[1]) * lit, c[2] + (255 - c[2]) * lit];
      });
      pts.push(p);
    }
  }
  size(); addEventListener('resize', size);

  function rgb(c, k) { return 'rgb(' + Math.round(c[0] * k) + ',' + Math.round(c[1] * k) + ',' + Math.round(c[2] * k) + ')'; }
  // draw every cube: uFn(p) → 0 = locked in the screen, 1 = fully scattered; mixFn(p) → 0 old colour, 1 new colour
  function drawPts(ia, ib, mixFn, uFn, spread, ph) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, CW, CH);
    var ox = CW / 2, oy = CH / 2;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], u = uFn(p), mix = mixFn(p);
      var ca = p.c[ia], cb = p.c[ib];
      var c = [ca[0] + (cb[0] - ca[0]) * mix, ca[1] + (cb[1] - ca[1]) * mix, ca[2] + (cb[2] - ca[2]) * mix];
      if (u <= 0.001) {                                    // locked: tiles join into one smooth screen
        cx.fillStyle = rgb(c, 1); cx.fillRect(p.gx, p.gy, cell + .7, cellY + .7); continue;
      }
      var z = p.sz * u, sc = 900 / (900 - z);
      var wx = Math.cos(p.ny * 7 + ph * 9) * W * .05 * u, wy = Math.sin(p.nx * 8 + ph * 10) * H * .09 * u;   // gentle wave while floating
      var X = ox + (p.gx + p.sx * u * spread + wx - ox) * sc, Y = oy + (p.gy + p.sy * u * spread + wy - oy) * sc;
      var s = cell * (1 - .38 * Math.min(1, u * 2)) * sc;
      var dep = s * .45 * Math.min(1, u * 3), ang = p.spin + u * p.vr;
      var dx = Math.cos(ang) * dep, dy = dep * .8;
      cx.fillStyle = rgb(c, 1); cx.fillRect(X, Y, s, s);                       // front
      if (dep > .4) {
        cx.fillStyle = rgb(c, 1.18);                                           // top (lighter)
        cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X + s, Y); cx.lineTo(X + s + dx, Y - dy); cx.lineTo(X + dx, Y - dy); cx.fill();
        var ex = dx >= 0 ? X + s : X;
        cx.fillStyle = rgb(c, .62);                                            // side (darker)
        cx.beginPath(); cx.moveTo(ex, Y); cx.lineTo(ex + dx, Y - dy); cx.lineTo(ex + dx, Y + s - dy); cx.lineTo(ex, Y + s); cx.fill();
      }
    }
    cv.style.visibility = 'visible';
  }
  function hidePts() { if (cv.style.visibility !== 'hidden') { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cv.style.visibility = 'hidden'; } }
  function setOp(x, o) { if (Math.abs(x.op - o) < .001) return; x.op = o; x.el.style.opacity = o.toFixed(3); x.el.style.visibility = o > .001 ? 'visible' : 'hidden'; }

  /* ---------- heading, sub-section, list ---------- */
  var items = [].slice.call(document.querySelectorAll('#modList li'));
  var names = items.map(function (li) { var b = li.querySelector('button'); return b ? b.textContent.replace(/^\s*\d+\s*/, '').trim() : ''; });
  var cols = items.map(function (li) { var b = li.querySelector('button'); return b ? getComputedStyle(b).getPropertyValue('--c').trim() : '#FD6508'; });
  var drum = document.getElementById('modDrum'), sub = document.getElementById('modSub');
  var num = document.getElementById('modNum'), bar = document.getElementById('modBar');
  function roll(box, text, col) {                    // old line rolls away in 3D, new one rolls in
    if (!box) return;
    var tag = box === drum ? 'b' : 'span';
    var old = box.querySelector(tag + ':not(.out)');
    if (old && old.textContent === text) return;
    var nb = document.createElement(tag); nb.textContent = text; nb.className = 'in'; if (col) nb.style.color = col;
    box.appendChild(nb);
    requestAnimationFrame(function () { requestAnimationFrame(function () { nb.className = ''; }); });
    if (old) { old.className = 'out'; setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 700); }
  }
  var live = false, curM = -1, curS = -1;
  function setLive(on) {
    if (on === live) return; live = on;
    sec.classList.toggle('is-live', on);               // "Five modules," folds away
    if (on) { curM = curS = -1; }
    else { roll(drum, 'one board', ''); roll(sub, 'Pause your scroll for a moment — see how TDM can grow your business.'); items.forEach(function (li) { li.classList.remove('on'); }); }
  }
  function show(si) {
    var m = slides[si].m;
    if (m !== curM) {
      curM = m;
      items.forEach(function (li, j) { li.classList.toggle('on', j === m); });
      if (num) num.textContent = ('0' + (m + 1)).slice(-2);
      roll(drum, names[m], cols[m]);
      frame.style.setProperty('--mc', cols[m]);
    }
    if (si !== curS) {
      curS = si;
      var pair = slides.filter(function (x) { return x.m === m; }), k = pair.indexOf(slides[si]) + 1;
      roll(sub, k + '/' + pair.length + ' · ' + slides[si].s);
      slides.forEach(function (x, j) { x.el.classList.toggle('on', j === si); x.dot.classList.toggle('on', j === si); x.el.setAttribute('aria-hidden', j === si ? 'false' : 'true'); });
    }
  }

  /* ---------- scroll → motion ---------- */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { return x * x * (3 - 2 * x); }
  var HOLD = .12;                                      // share of each step where the screen stays still (each side) — the rest is the cube transition
  var A = reduce ? 1 : 0, T = 0;
  function targets() {
    var rc = sec.getBoundingClientRect(), span = Math.max(1, sec.offsetHeight - innerHeight);
    var a = clamp(1 - rc.top / (innerHeight * .9));    // cubes assemble while the section rises into view
    var pr = clamp(-rc.top / span);                    // then each screen holds, bursts, rebuilds
    return { a: a, t: pr * MAXT, p: pr };
  }

  function render() {
    var g = targets();
    if (reduce) { A = 1; T = Math.round(g.t); }
    else { A += (g.a - A) * .12; T += (g.t - T) * .1; if (Math.abs(g.t - T) < .0005) T = g.t; }
    if (bar) bar.style.width = (g.p * 100).toFixed(1) + '%';

    var b = Math.min(MAXT, Math.floor(T)), f = b >= MAXT ? 0 : T - b;
    var p = clamp((f - HOLD) / (1 - 2 * HOLD));         // 0 = holding screen b, 1 = holding screen b+1
    var nb = Math.min(MAXT, b + 1);
    var si = p < .5 ? b : nb;

    // heading + list
    setLive(A > .92 && g.a > .9);
    if (live) show(si);
    items.forEach(function (li, j) {
      var pair = slides.map(function (x, k) { return x.m === j ? k : -1; }).filter(function (k) { return k > -1; });
      var lo = pair[0], hi = pair[pair.length - 1];
      li.style.setProperty('--fill', live ? clamp((T - lo + .5) / (hi - lo + 1)).toFixed(3) : 0);
    });
    board.style.opacity = ease(clamp((A - .45) / .35)).toFixed(3);
    frame.style.setProperty('--glow', ease(clamp((A - .86) / .14)).toFixed(3));

    if (reduce) { slides.forEach(function (x, j) { setOp(x, j === si ? 1 : 0); }); hidePts(); return; }

    if (A < .985) {
      // 1 · intro: cubes fly in and build the first screen
      var a = A;
      drawPts(si, si, function () { return 0; }, function (q) { return 1 - ease(clamp((a - q.d * .45) / .5)); }, 3.2, 1 - a);
      slides.forEach(function (x, j) { setOp(x, j === si ? clamp((A - .95) / .035) : 0); });
      frame.style.setProperty('--turn', '0');
    } else if (p > 0 && p < 1) {
      // 2 · the screen bursts into cubes that fill the whole stage, float there (and change colour),
      //     then fly back and lock together as the next screen
      drawPts(b, nb, function (q) { return ease(clamp((clamp((p - q.d * .15) / .85) - .35) / .3)); },
        function (q) {
          var k = clamp((p - q.d * .15) / .85);                       // this cube's own progress
          return k < .3 ? ease(k / .3) : k > .7 ? ease((1 - k) / .3) : 1;   // burst out · float · fly back
        }, 3.2, p * 1.6);
      slides.forEach(function (x, j) {
        setOp(x, j === b ? 1 - ease(clamp(p / .08)) : j === nb ? ease(clamp((p - .92) / .08)) : 0);
      });
      frame.style.setProperty('--turn', Math.sin(p * Math.PI).toFixed(3));
    } else {
      // 3 · holding: the screen stays still so it can be read
      hidePts();
      var hs = p >= 1 ? nb : b;
      slides.forEach(function (x, j) { setOp(x, j === hs ? 1 : 0); });
      frame.style.setProperty('--turn', '0');
    }
  }

  var running = false;
  function loop() { if (!running) return; render(); requestAnimationFrame(loop); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      if (on && !running) { running = true; loop(); } else if (!on) running = false;
    }, { rootMargin: '30% 0px' }).observe(sec);
  } else { running = true; loop(); }
  render();

  /* ---------- "pause and watch": autoplay, timer, prev / play / next, skip ---------- */
  var scroller = page || document.scrollingElement || document.documentElement;
  var stage = sec.querySelector('.mod-stage');
  var pauseCard = document.createElement('div'); pauseCard.className = 'mod-pause';
  pauseCard.innerHTML = '<span class="mp-ico"><i></i><i></i></span><b>Pause your scroll</b><small>Watch how TDM can grow your business — the board plays by itself.</small>';
  document.body.appendChild(pauseCard);
  var sub0 = sub && sub.querySelector('span'); if (sub0) sub0.textContent = 'Pause your scroll for a moment — see how TDM can grow your business.';
  var ctrl = document.createElement('div'); ctrl.className = 'mod-ctrl';
  ctrl.innerHTML =
    '<div class="mc-play"><button type="button" class="mc-btn" data-a="prev" aria-label="Previous screen">←</button>' +
    '<button type="button" class="mc-btn mc-pp" data-a="pp" aria-label="Pause autoplay"><span class="mc-ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle class="mc-prog" cx="18" cy="18" r="16"/></svg></span><i class="mc-ic"></i></button>' +
    '<button type="button" class="mc-btn" data-a="next" aria-label="Next screen">→</button>' +
    '<span class="mc-time"></span>' +
    '<span class="mc-msg" aria-live="polite">Playing</span></div>' +
    '<button type="button" class="mc-skip" data-a="skip">Skip to next section <i>↓</i></button>';
  stage.appendChild(ctrl);
  if (hint) hint.style.display = 'none';
  function fmt(t) { return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  var timeEl = ctrl.querySelector('.mc-time'), msg = ctrl.querySelector('.mc-msg'), prog = ctrl.querySelector('.mc-prog'), ppBtn = ctrl.querySelector('.mc-pp');

  var SCREEN_SEC = 8;                                  // ← each screen takes 8 seconds (4.5 s cube transition + 3.5 s reading)
  var MOVE = 4500, IDLE = 1200, DWELL = SCREEN_SEC * 1000 - MOVE;   // ms: cube transition, wait after scrolling, time on screen
  var playing = !reduce, lastUser = 0, lastStep = 0, tw = null;
  function secTop() { return scroller.scrollTop + sec.getBoundingClientRect().top; }
  function topFor(i) { return secTop() + (sec.offsetHeight - innerHeight) * i / MAXT; }
  function tweenTo(top, dur) {                         // our own smooth scroll, so the cube effect plays slowly and evenly
    if (tw) cancelAnimationFrame(tw.raf);
    var from = scroller.scrollTop, t0 = performance.now();
    if (reduce || Math.abs(top - from) < 2) { scroller.scrollTop = top; tw = null; return; }
    tw = {};
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = dur >= 3000 ? k : (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);   // long moves glide evenly so the cubes are seen
      scroller.scrollTop = from + (top - from) * e;
      if (k < 1 && tw) tw.raf = requestAnimationFrame(step); else { tw = null; lastStep = performance.now(); }
    })(t0);
  }
  function goTo(i) { i = Math.max(0, Math.min(MAXT, i)); tweenTo(topFor(i), MOVE); }
  function current() { return Math.max(0, Math.min(MAXT, Math.round(T))); }
  function user() { lastUser = performance.now(); if (tw) { cancelAnimationFrame(tw.raf); tw = null; } }
  ['wheel', 'touchstart', 'touchmove'].forEach(function (ev) { (page || window).addEventListener(ev, user, { passive: true }); });
  addEventListener('keydown', function (e) { if (/Arrow|Page|Space|Home|End/.test(e.code)) user(); });

  function setPlaying(on) {
    playing = on; lastStep = performance.now();
    ctrl.classList.toggle('is-paused', !on);
    ppBtn.setAttribute('aria-label', on ? 'Pause autoplay' : 'Play autoplay');
  }
  setPlaying(playing);
  function skip() {
    setPlaying(false);
    var next = sec.nextElementSibling;
    var top = next ? scroller.scrollTop + next.getBoundingClientRect().top : secTop() + sec.offsetHeight;
    tweenTo(top, 1100);
  }
  ctrl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a, cur = current();
    lastUser = 0;
    if (a === 'pp') setPlaying(!playing);
    else if (a === 'prev') { lastStep = performance.now(); goTo(cur - 1); }
    else if (a === 'next') { lastStep = performance.now(); goTo(cur + 1); }
    else if (a === 'skip') skip();
  });

  (function tick() {
    requestAnimationFrame(tick);
    if (!running) { pauseCard.classList.remove('on'); return; }
    var now = performance.now(), rc = sec.getBoundingClientRect();
    var pinned = rc.top <= 2 && rc.bottom >= innerHeight - 2;
    var near = rc.top < innerHeight * .35 && rc.bottom > innerHeight;
    pauseCard.classList.toggle('on', !live && rc.top < innerHeight * .75 && rc.top > -innerHeight * .2 && !document.body.classList.contains('menu-open'));
    sec.classList.toggle('is-ctrl', live && near);
    var cur = current(), atEnd = cur >= MAXT && pinned;
    ctrl.classList.toggle('is-end', atEnd);
    var idle = now - lastUser > IDLE;
    var wait = 0, txt;
    if (!playing) txt = 'Paused — use the arrows or scroll';
    else if (atEnd) txt = 'That’s everything — continue below';
    else if (!idle) txt = 'You’re scrolling — autoplay resumes when you stop';
    else {
      txt = 'Playing';
      if (live && near && !tw) {
        if (!pinned && rc.top > 2) { goTo(0); }                      // ease the board into place, then play
        else {
          wait = Math.min(1, (now - Math.max(lastStep, lastUser + IDLE)) / DWELL);
          txt = 'Next screen in ' + Math.max(0, Math.ceil(DWELL * (1 - wait) / 1000)) + 's';
          if (wait >= 1) goTo(cur + 1);
        }
      } else if (tw) txt = 'Changing screen…';
    }
    if (msg.textContent !== txt) msg.textContent = txt;
    var spent = Math.min(S * SCREEN_SEC, cur * SCREEN_SEC + (wait * DWELL + MOVE) / 1000 | 0);
    timeEl.innerHTML = '<b>' + fmt(spent) + '</b> / ' + fmt(S * SCREEN_SEC);
    prog.style.strokeDashoffset = (100.5 * (1 - wait)).toFixed(1);
  })();

  // pick a module from the list → glide to its first screen
  items.forEach(function (li, j) {
    li.querySelector('button').addEventListener('click', function () {
      var first = 0; slides.some(function (x, k) { if (x.m === j) { first = k; return true; } });
      lastUser = 0; lastStep = performance.now();
      goTo(first);
    });
  });
})();