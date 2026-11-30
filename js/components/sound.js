/* interface sound — synthesised with Web Audio, no files to load */
(function () {
  var btn = document.getElementById('sfxToggle');
  if (!btn || !(window.AudioContext || window.webkitAudioContext)) { btn && btn.remove(); return; }

  var on = true, ctx = null, master = null;
  var unlocked = false;   // browsers only allow audio after a real click / tap / key press
  try { if (localStorage.getItem('tdm-sfx') === 'off') on = false; } catch (e) {}
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');

  function boot() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.14;
    master.connect(ctx.destination);
  }

  // a context starts suspended until a real gesture; resume() is async, so
  // anything scheduled before it settles is silently dropped
  function ensure(cb) {
    boot();
    if (ctx.state === 'suspended') {
      var p = ctx.resume();
      if (p && p.then) { p.then(cb).catch(function () {}); return; }
    }
    cb();
  }

  function unlock() {
    unlocked = true;
    boot();
    if (ctx.state === 'suspended') ctx.resume();
    var b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource();
    src.buffer = b; src.connect(master); src.start(0);
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { once: true, capture: true });
  });

  function tone(freq, endFreq, dur, type, vol) {
    if (!on || !unlocked) return;   // stay silent until the visitor has interacted
    ensure(function () {
      var t = ctx.currentTime + 0.01;
      var osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol == null ? 1 : vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + dur + 0.03);
    });
  }

  var SFX = {
    tick:  function () { tone(1180, 820, .05, 'triangle', .5); },   // hover / deal
    click: function () { tone(660, 420, .09, 'triangle', 1); },     // buttons, links
    deal:  function () { tone(320, 190, .13, 'sine', .9); },        // card to front
    open:  function () { tone(300, 720, .26, 'sine', .85); },       // menu out
    close: function () { tone(680, 260, .24, 'sine', .85); }        // menu back
  };

  btn.addEventListener('click', function () {
    on = !on;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    try { localStorage.setItem('tdm-sfx', on ? 'on' : 'off'); } catch (e) {}
    if (on) { unlocked = true; boot(); SFX.click(); }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest('a, button');
    if (!el || el === btn) return;
    if (el.id === 'open-menu') return SFX.open();
    if (el.id === 'close-menu' || el.closest('.menu-link')) return SFX.close();
    if (el.classList.contains('circle')) return SFX.deal();
    SFX.click();
  }, true);

  document.querySelectorAll('.card, .gcard').forEach(function (c) {
    c.addEventListener('pointerenter', function () { SFX.tick(); });
  });
  document.querySelectorAll('.nav-links a, .nav-cta, .menu-link, .btn, .mcube').forEach(function (el) {
    el.addEventListener('pointerenter', function () { SFX.tick(); });
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && ctx && ctx.state === 'running') ctx.suspend();
  });
})();