/* contact teaser (home page) — 3D floating channel cards + a paper plane
   looping round them; the whole stage links to contact.html */
(function () {
  var scene = document.getElementById('cxScene');
  if (!scene || typeof gsap === 'undefined') return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasST = typeof ScrollTrigger !== 'undefined';
  if (hasST) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }
  var stage = scene.parentNode, cards = [].slice.call(scene.querySelectorAll('.cx-card')), plane = scene.querySelector('.cx-plane');

  // magnetic buttons
  [].slice.call(document.querySelectorAll('.cx-magnet')).forEach(function (b) {
    var mx = gsap.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), my = gsap.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .35); my((e.clientY - r.top - r.height / 2) * .45); });
    b.addEventListener('pointerleave', function () { mx(0); my(0); });
  });
  if (reduce) return;

  gsap.set(scene, { rotationX: 12, rotationY: -18 });
  // cards fly in from deep space, each to its own depth
  if (hasST) gsap.from(cards, { z: -900, opacity: 0, rotationY: 90, rotationX: -40, duration: 1.4, stagger: .15, ease: 'expo.out',
    scrollTrigger: { trigger: stage, start: 'top 80%' } });
  // they bob at different speeds
  cards.forEach(function (c, i) {
    gsap.to(c, { y: i % 2 ? 14 : -14, rotationZ: i % 2 ? 3 : -3, duration: 2.4 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  });
  // the scene turns toward the pointer
  var rx = gsap.quickTo(scene, 'rotationY', { duration: 1, ease: 'power3.out' }), ry = gsap.quickTo(scene, 'rotationX', { duration: 1, ease: 'power3.out' });
  stage.addEventListener('pointermove', function (e) {
    var r = stage.getBoundingClientRect();
    rx(((e.clientX - r.left) / r.width - .5) * 40); ry(-((e.clientY - r.top) / r.height - .5) * 28);
  });
  stage.addEventListener('pointerleave', function () { rx(-18); ry(12); });
  // the paper plane loops round the cards in 3D
  var o = { a: 0 };
  gsap.to(o, { a: Math.PI * 2, duration: 7, ease: 'none', repeat: -1, onUpdate: function () {
    var a = o.a, x = Math.cos(a) * 190, z = Math.sin(a) * 160 + 60, y = Math.sin(a * 2) * 40 - 30;
    plane.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + (-a * 57.3 + 90).toFixed(1) + 'deg) rotateZ(' + (Math.cos(a * 2) * 15).toFixed(1) + 'deg)';
  } });
  // hover: cards spread apart in depth
  stage.addEventListener('pointerenter', function () { cards.forEach(function (c, i) { gsap.to(c, { z: (i - 1) * 60, scale: 1.05, duration: .6, ease: 'back.out(2)', overwrite: 'auto' }); }); });
  stage.addEventListener('pointerleave', function () { cards.forEach(function (c) { gsap.to(c, { z: 0, scale: 1, duration: .8, ease: 'power3.out', overwrite: 'auto' }); }); });
})();