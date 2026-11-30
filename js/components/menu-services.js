/* menu services view — film strip, dust, floating 3D cards */
/* services view — film strip, drifting dust, floating 3D service cards */
(function () {
  if (typeof gsap === 'undefined') return;
  var stage = document.querySelector('.svc-stage'); if (!stage) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(stage.querySelectorAll('.scard'));
  var main = cards.filter(function (c) { return !c.classList.contains('deco'); });
  var rows = [].slice.call(stage.querySelectorAll('.sl-row'));
  var plane = document.getElementById('svcPlane');
  var holes = stage.querySelector('.film-holes'), frames = stage.querySelector('.film-frames');
  var floats = [], running = false, px = 0, py = 0;

  // gentle float per card, different depth for each so the stack reads as 3D
  cards.forEach(function (c, i) {
    gsap.set(c, { z: c.classList.contains('deco') ? -120 - (i % 3) * 60 : (i % 2 ? 40 : -10) });
  });

  function hot(i) {
    main.forEach(function (c) { c.classList.toggle('is-hot', +c.dataset.i === i); });
    rows.forEach(function (r) { r.classList.toggle('is-hot', +r.dataset.i === i); });
  }
  rows.forEach(function (r) {
    var i = +r.dataset.i;
    r.addEventListener('pointerenter', function () { hot(i); });
    r.addEventListener('pointerleave', function () { hot(-1); });
    r.querySelector('button').addEventListener('click', function () {
      if (r.classList.contains('has-sub')) r.classList.toggle('open');
      hot(i);
    });
  });
  main.forEach(function (c) {
    var i = +c.dataset.i;
    c.addEventListener('pointerenter', function () { hot(i); });
    c.addEventListener('pointerleave', function () { hot(-1); });
    c.addEventListener('focus', function () { hot(i); });
    c.addEventListener('blur', function () { hot(-1); });
  });
  stage.addEventListener('pointermove', function (e) { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; });

  // dust: small warm and blue sparks drifting from the strip toward the cards
  var cv = document.getElementById('svcDust'), g = cv.getContext('2d'), dots = [];
  function size() { cv.width = innerWidth * Math.min(devicePixelRatio || 1, 2); cv.height = innerHeight * Math.min(devicePixelRatio || 1, 2); }
  addEventListener('resize', size); size();
  var COLS = ['254,157,1', '253,101,8', '84,196,233', '254,22,22'];
  function spawn(d) {
    d = d || {};
    d.x = (.35 + Math.random() * .25) * cv.width; d.y = (.45 + Math.random() * .35) * cv.height;
    d.vx = (.4 + Math.random() * 1.2) * (cv.width / 1440); d.vy = -(.15 + Math.random() * .7) * (cv.height / 860);
    d.r = (.6 + Math.random() * 2.2) * (cv.width / 1440); d.a = 0; d.life = 0; d.max = 180 + Math.random() * 260;
    d.c = COLS[(Math.random() * COLS.length) | 0];
    return d;
  }
  for (var n = 0; n < 140; n++) { var d = spawn(); d.life = Math.random() * d.max; dots.push(d); }

  function tick() {
    var t = performance.now() / 1000;
    if (holes) holes.style.strokeDashoffset = (-t * 40) % 26;
    if (frames) frames.style.strokeDashoffset = (-t * 40) % 122;
    gsap.set(plane, { rotationY: -18 - px * 8, rotationX: 6 + py * 5 });
    cards.forEach(function (c, i) { c.style.translate = '0 ' + (Math.sin(t * .8 + i * 1.3) * 6).toFixed(2) + 'px'; });
    g.clearRect(0, 0, cv.width, cv.height);
    dots.forEach(function (d) {
      d.life++; d.x += d.vx; d.y += d.vy;
      var k = d.life / d.max; d.a = k < .2 ? k / .2 : 1 - (k - .2) / .8;
      if (d.life > d.max) spawn(d);
      g.beginPath(); g.arc(d.x, d.y, d.r, 0, 6.283);
      g.fillStyle = 'rgba(' + d.c + ',' + (d.a * .75).toFixed(3) + ')'; g.fill();
    });
  }

  window.__svcIn = function (pick) {
    if (!running) { running = true; gsap.ticker.add(tick); }
    if (typeof pick === 'number') { hot(pick); if (pick === 3) rows[3].classList.add('open'); } else hot(-1);
    if (reduce) return;
    var path = stage.querySelector('.film g');
    gsap.fromTo(path, { opacity: 0, x: -260, y: 120 }, { opacity: 1, x: 0, y: 0, duration: 1.2, ease: 'expo.out' });
    gsap.fromTo(cards, { opacity: 0, scale: .6, rotationY: 30 },
      { opacity: function (i) { return cards[i].classList.contains('deco') ? .8 : 1; }, scale: 1, rotationY: 0,
        duration: 1, ease: 'expo.out', stagger: { each: .06, from: 'start' }, delay: .25 });
    gsap.fromTo('.svc-side > *', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .7, stagger: .08, delay: .2, ease: 'power3.out' });
    gsap.fromTo('.svc-dock', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .7, ease: 'back.out(1.6)', delay: .5 });
  };
  window.__svcOut = function () {
    if (running) { running = false; gsap.ticker.remove(tick); }
    hot(-1);
  };
})();
