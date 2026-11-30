/* menu — page swing, index / wall / services views, roll-up hover text */
(function () {
  if (typeof gsap === 'undefined') return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.getElementById('page');
  var menu = document.getElementById('menu');
  var openBtn = document.getElementById('open-menu');
  var closeBtn = document.getElementById('close-menu');
  if (!page || !menu) return;

  if (typeof CustomEase !== 'undefined') {
    gsap.registerPlugin(CustomEase);
    CustomEase.create('tilt', 'M0,0 C0.55,0 0.45,1 1,1');
  }
  var EASE = (typeof CustomEase !== 'undefined') ? 'tilt' : 'power3.inOut';
  var open = false;
  // on phones the page swings almost fully aside (a thin tilted strip stays visible) so the menu gets the whole screen
  var phone = window.matchMedia('(max-width: 760px)');
  function SX() { return phone.matches ? -110 : -50; }
  function SR() { return phone.matches ? 0 : 12; }

  function openMenu() {
    open = true;
    document.body.classList.add('menu-open');
    menu.setAttribute('aria-hidden', 'false');
    openBtn && openBtn.setAttribute('aria-expanded', 'true');
    menu.classList.remove('is-wall');
    gsap.to(page, { xPercent: SX(), rotation: SR(), scale: 1, yPercent: 0, opacity: 1, duration: reduce ? 0 : .77, ease: EASE, overwrite: true });
    if (!reduce) gsap.fromTo(menu.querySelectorAll('.menu-anim'),
      { opacity: 0, x: 48 },
      { opacity: 1, x: 0, duration: .7, stagger: .055, delay: .22, ease: 'power3.out', overwrite: true });
  }
  // the old Testimonials wall view (kept in case you want it back)
  function showWall() {
    if (!open) { open = true; document.body.classList.add('menu-open'); menu.setAttribute('aria-hidden', 'false'); }
    if (menu.classList.contains('is-services') && window.__svcOut) window.__svcOut();
    menu.classList.remove('is-services');
    menu.classList.add('is-wall');
    gsap.to(page, { xPercent: SX(), rotation: SR(), scale: .85, yPercent: 0, opacity: 0, duration: reduce ? 0 : .55, ease: EASE, overwrite: true });
    if (window.__wallIn) window.__wallIn();
  }
  function backToIndex() {
    if (window.__wallOut) window.__wallOut();
    menu.classList.remove('is-wall');
    gsap.to(page, { xPercent: SX(), rotation: SR(), scale: 1, opacity: 1, duration: reduce ? 0 : .6, ease: EASE, overwrite: true });
    if (!reduce) gsap.fromTo(menu.querySelectorAll('.menu-anim'), { opacity: 0, x: 48 },
      { opacity: 1, x: 0, duration: .6, stagger: .045, delay: .1, ease: 'power3.out', overwrite: true });
  }
  function closeMenu() {
    open = false;
    document.body.classList.remove('menu-open');
    menu.setAttribute('aria-hidden', 'true');
    openBtn && openBtn.setAttribute('aria-expanded', 'false');
    if (window.__wallOut && menu.classList.contains('is-wall')) window.__wallOut();
    if (window.__svcOut && menu.classList.contains('is-services')) window.__svcOut();
    menu.classList.remove('is-wall', 'is-services');
    gsap.to(page, { xPercent: 0, rotation: 0, scale: 1, yPercent: 0, opacity: 1, duration: reduce ? 0 : .7, ease: EASE, overwrite: true,
      clearProps: 'transform', onComplete: function () { if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh(); } });
  }
  openBtn && openBtn.addEventListener('click', openMenu);
  closeBtn && closeBtn.addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) closeMenu(); });

  // any attempt to scroll while the menu is out puts the page back
  var ty0 = null;
  window.addEventListener('wheel', function (e) { if (open && Math.abs(e.deltaY) > 3) closeMenu(); }, { passive: true });
  window.addEventListener('touchstart', function (e) { ty0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    if (open && ty0 !== null && Math.abs(e.touches[0].clientY - ty0) > 14) { ty0 = null; closeMenu(); }
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (open && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].indexOf(e.key) > -1) closeMenu();
  });

  var wb = document.getElementById('wallBack');
  wb && wb.addEventListener('click', backToIndex);
  function showServices(pick) {
    if (!open) { open = true; document.body.classList.add('menu-open'); menu.setAttribute('aria-hidden', 'false'); }
    if (menu.classList.contains('is-wall') && window.__wallOut) window.__wallOut();
    menu.classList.remove('is-wall');
    menu.classList.add('is-services');
    gsap.to(page, { xPercent: SX(), rotation: SR(), scale: .85, opacity: 0, duration: reduce ? 0 : .55, ease: EASE, overwrite: true });
    if (window.__svcIn) window.__svcIn(pick);
  }
  var sb = document.getElementById('svcBack');
  sb && sb.addEventListener('click', function () {
    if (window.__svcOut) window.__svcOut();
    menu.classList.remove('is-services');
    backToIndex();
  });
  menu.querySelectorAll('.menu-sub a[data-svc]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); showServices(+a.dataset.pick); });
  });
  // Services → Digital Marketing dropdown: on touch screens the first tap opens the list
  menu.querySelectorAll('.msub-dd-btn').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var dd = b.parentNode;
      if (matchMedia('(hover: none)').matches && !dd.classList.contains('open')) { e.preventDefault(); e.stopImmediatePropagation(); dd.classList.add('open'); }
    }, true);
  });

  // wait until the page has swung back (its transform skews positions), then scroll
  function scrollToEl(el) {
    if (!el) return;
    gsap.delayedCall(reduce ? 0 : .8, function () {
      page.scrollTo({ top: page.scrollTop + el.getBoundingClientRect().top, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  // menu links close the panel, then take you to the section
  menu.querySelectorAll('.menu-link, .menu-cta, [data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.hasAttribute('data-wall')) { e.preventDefault(); showWall(); return; }
      if (a.hasAttribute('data-svc')) { e.preventDefault(); showServices(); return; }
      var href = a.getAttribute('href') || '';
      e.preventDefault();
      closeMenu();
      if (href.charAt(0) === '#') {                 // same-page anchor
        scrollToEl(href.length > 1 && document.querySelector(href));
        return;
      }
      var url = new URL(href, location.href);
      var norm = function (x) { return x.replace(/index\.html$/, ''); };
      if (norm(url.pathname) === norm(location.pathname) && url.hash) {    // e.g. index.html#leadership while on the home page
        scrollToEl(document.querySelector(url.hash));
        return;
      }
      gsap.delayedCall(reduce ? 0 : .5, function () { window.location.href = href; });
    });
  });

  /* ---- character roll-up on hover ---- */
  if (reduce || typeof SplitText === 'undefined') return;
  gsap.registerPlugin(SplitText);

  document.fonts && document.fonts.ready.then(function () {
    document.querySelectorAll('.roll-up').forEach(function (el) {
      var label = el.textContent.trim();
      if (!label) return;

      var out = SplitText.create(el, { type: 'chars', mask: 'chars' });

      var clone = document.createElement('span');
      clone.className = 'roll-clone';
      clone.textContent = label;
      clone.setAttribute('aria-hidden', 'true');
      el.appendChild(clone);

      var into = SplitText.create(clone, { type: 'chars', mask: 'chars' });
      gsap.set(into.chars, { yPercent: 100 });

      var roll = gsap.timeline({
        paused: true,
        defaults: {
          duration: .45, ease: 'power3.inOut',
          stagger: Math.min(.022, .25 / label.length)
        }
      })
        .to(out.chars, { yPercent: -100 })
        .to(into.chars, { yPercent: 0 }, 0);

      var target = el.closest('a, button') || el;
      target.addEventListener('mouseenter', function () { roll.play(); });
      target.addEventListener('mouseleave', function () { roll.reverse(); });
    });
  });
})();