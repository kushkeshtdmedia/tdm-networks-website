/* ==========================================================================
   services.js — Services page: each service row flies in with 3D depth,
   the cube tilts with the pointer and the card leans as you scroll.
   (hero, ribbon, tiles, magnetic buttons and the end section come from digital.js)
   ========================================================================== */
(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof ScrollTrigger !== 'undefined') { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.defaults({ scroller: '#page' }); }
  var rows = [].slice.call(document.querySelectorAll('.sv-row'));
  if (reduce) return;

  rows.forEach(function (row) {
    var rev = row.classList.contains('sv-rev'), vis = row.querySelector('.sv-vis'), card = row.querySelector('.sv-card');
    var tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 78%' } });
    tl.from(vis, { opacity: 0, scale: .4, rotationY: rev ? 120 : -120, z: -400, duration: 1.2, ease: 'expo.out', transformPerspective: 1000 })
      .from(card, { opacity: 0, x: rev ? -120 : 120, rotationY: rev ? 35 : -35, z: -200, duration: 1.1, ease: 'power4.out', transformPerspective: 1000 }, .1)
      .from(card.querySelectorAll('.dm-svc-top, .dm-h2, .dm-tag, .dm-body'), { opacity: 0, y: 30, rotationX: -50, duration: .7, stagger: .08, ease: 'back.out(1.6)', transformPerspective: 600 }, .35)
      .from(card.querySelectorAll('.dm-list li'), { opacity: 0, x: -24, duration: .5, stagger: .06, ease: 'power3.out' }, .6)
      .from(card.querySelector('.sv-cta'), { opacity: 0, y: 20, scale: .8, duration: .6, ease: 'back.out(2)' }, .8);

    // card leans gently while the row passes
    gsap.fromTo(card, { rotationX: 6 }, { rotationX: -6, ease: 'none', transformPerspective: 1200,
      scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: .6 } });

    // the cube tilts toward the pointer
    var rx = gsap.quickTo(vis, 'rotationX', { duration: .6, ease: 'power3.out' }), ry = gsap.quickTo(vis, 'rotationY', { duration: .6, ease: 'power3.out' });
    row.addEventListener('pointermove', function (e) {
      var r = vis.getBoundingClientRect();
      ry(gsap.utils.clamp(-25, 25, (e.clientX - r.left - r.width / 2) / 12));
      rx(gsap.utils.clamp(-25, 25, -(e.clientY - r.top - r.height / 2) / 12));
    });
    row.addEventListener('pointerleave', function () { rx(0); ry(0); });
  });
})();