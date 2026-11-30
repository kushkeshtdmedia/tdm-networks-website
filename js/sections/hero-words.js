/* ==========================================================================
   hero-words.js — banner words that move like cube faces
     · headline: every word rolls in on a cube edge, pops toward the screen,
       then settles back; afterwards a random word re-rolls every few seconds
     · tag: "We do ___" — a cube that rolls through the five services
   ========================================================================== */
(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. split the headline into word cubes ---------- */
  var DEPTH = 12;                // extrusion layers per word
  var faces = [];
  document.querySelectorAll('.hero h1 .ln > span').forEach(function (line) {
    [].slice.call(line.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {                                   // plain text
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          frag.appendChild(wrap(document.createTextNode(part)));
        });
        line.replaceChild(frag, node);
      } else if (node.nodeType === 1) {                            // <em>seen</em>
        line.replaceChild(wrap(node.cloneNode(true)), node);
      }
    });
  });
  // each word = an outlined front face + DEPTH solid layers stacked behind it,
  // so it reads as an extruded block at rest and as a real solid while it rolls
  function wrap(content) {
    var w = document.createElement('span'); w.className = 'w';
    var f = document.createElement('span'); f.className = 'wf';
    for (var d = DEPTH; d >= 1; d--) {
      var layer = document.createElement('span');
      layer.className = 'wf-d'; layer.setAttribute('aria-hidden', 'true');
      layer.appendChild(content.cloneNode(true));
      // back layers step down-right and away from the viewer
      layer.style.transform = 'translate3d(' + (d * .009) + 'em,' + (d * .009) + 'em,' + (-d * 1.4) + 'px)';
      f.appendChild(layer);
    }
    var face = document.createElement('span'); face.className = 'wf-face';
    face.appendChild(content);
    f.appendChild(face);
    w.appendChild(f); faces.push(f);
    return w;
  }

  /* ---------- 2. "We do ___" service cube ---------- */
  var cube = document.getElementById('wordCube');
  var words = cube ? [].slice.call(cube.querySelectorAll('b')) : [];

  if (reduce) { if (words[0]) words[0].style.opacity = 1; return; }
  gsap.set(faces, { rotationX: -100, z: -60, opacity: 0, transformPerspective: 700 });
  gsap.set(words, { rotationX: -90, opacity: 0, transformPerspective: 500 });

  function go() {
    // headline: roll up, pop out at the viewer, settle back
    gsap.to(faces, {
      keyframes: [
        { rotationX: 12, z: 170, opacity: 1, duration: .55, ease: 'power3.out' },
        { rotationX: 0, z: 0, duration: .65, ease: 'back.out(1.8)' }
      ],
      stagger: .1, delay: .1
    });
    // after the intro, a word rolls a full 360° round the cube now and then
    setTimeout(startIdle, 600 + faces.length * 100 + 1200);
    if (words.length) roll(0, true);
  }

  var idleOn = false;
  function startIdle() {
    if (idleOn) return; idleOn = true;
    setInterval(function () {
      if (document.hidden || document.body.classList.contains('menu-open')) return;
      var f = faces[(Math.random() * faces.length) | 0];
      gsap.to(f, {
        keyframes: [
          { rotationX: '-=180', z: 140, duration: .45, ease: 'power2.in' },
          { rotationX: '-=180', z: 0, duration: .6, ease: 'back.out(1.6)' }
        ],
        onComplete: function () { gsap.set(f, { rotationX: 0 }); }
      });
    }, 2600);
  }

  // tag cube: current face rolls up and away, next one rolls up from below
  var cur = -1;
  function roll(next, first) {
    if (cur > -1) gsap.to(words[cur], { rotationX: 90, opacity: 0, duration: .6, ease: 'power3.in' });
    gsap.fromTo(words[next], { rotationX: -90, opacity: 0 },
      { rotationX: 0, opacity: 1, duration: .7, delay: first ? .3 : .25, ease: 'back.out(1.7)' });
    gsap.fromTo(cube, { z: 0 }, { z: 60, duration: .35, yoyo: true, repeat: 1, ease: 'power2.out', delay: first ? .3 : .2 });
    cur = next;
    setTimeout(function tick() {
      if (document.hidden) { setTimeout(tick, 2200); return; }   // wait while the tab is hidden
      roll((cur + 1) % words.length, false);
    }, 2200);
  }

  if (window.__tdmReady) go(); else window.addEventListener('tdm:ready', go, { once: true });
})();