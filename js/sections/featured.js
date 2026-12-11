/* ==========================================================================
   featured.js — "Featured work" as 3D photo cubes on display stands
   Built from <ul id="fwData"> in index.html — one cube per work category
   (no brand names, only photos). The cube keeps turning to the next photo
   every few seconds and floats on its stand. Hover = it lifts and stops,
   click = opens the category large with all its photos. Filter by type.
   A missing photo shows a brand-colour face instead.
   Photos: put them in a folder per category and set data-folder, e.g.
   data-folder="assets/img/work/events" → events/1.jpg, 2.jpg, 3.jpg, 4.jpg …
   Two or more folders for one cube: data-folder="assets/img/work/events, assets/img/work/mice"
   Every photo in the folder is found by itself: numbers may have gaps
   (deleted photos are simply skipped) and photos past data-count are found
   too. data-count is only where the search starts to give up (default 4).
   The cube keeps turning through all of them; the large view shows them all.
   (.jpg, .jpeg, .png or .webp all work — the right one is found by itself).
   ========================================================================== */
(function () {
  var grid = document.getElementById('fwGrid'), data = document.getElementById('fwData');
  if (!grid || !data) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = typeof gsap !== 'undefined';
  var EXT = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
  var found = {};                                     // photo name → working absolute url ('' = not there)
  function abs(u) { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } }   // so CSS url() never looks inside css/sections/

  var P = [].slice.call(data.querySelectorAll('li')).map(function (li) {
    var d = li.dataset;
    return { title: li.querySelector('b') ? li.querySelector('b').textContent : li.textContent.trim(),
             desc: li.querySelector('span') ? li.querySelector('span').textContent : '',
             folder: d.folder || '', count: +d.count || 4,
             imgs: (d.imgs || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
             logo: d.logo, client: d.client, type: d.type, city: d.city, c: d.c || '#FD6508',
             tags: (d.tags || '').split(',').filter(Boolean) };
  });

  // find the photo: try it as written, then with each extension; cb(url) or cb('') if none exists
  var waiting = {};
  function resolve(name, cb) {
    if (name in found) return cb(found[name]);
    if (waiting[name]) return waiting[name].push(cb);
    waiting[name] = [cb];
    var tries = /\.[a-z0-9]{3,4}$/i.test(name) ? [name] : EXT.map(function (e) { return name + '.' + e; }), i = 0;
    (function next() {
      if (i >= tries.length) return done('');
      var u = abs(tries[i++]), im = new Image();
      im.onload = function () { done(u); }; im.onerror = next; im.src = u;
    })();
    function done(u) { found[name] = u; waiting[name].forEach(function (f) { f(u); }); delete waiting[name]; }
  }
  function resolveAll(names, cb) {                    // every photo of a project → list of the ones that exist, in order
    var out = [], left = names.length;
    if (!left) return cb([]);
    names.forEach(function (n, k) { resolve(n, function (ok) { out[k] = ok; if (!--left) cb(out.filter(Boolean)); }); });
  }
  // every photo of a folder: 1, 2, 3 … skipping missing numbers; stops after 12 misses in a row past data-count
  var scans = {};
  function scanFolder(folder, min, cb) {
    var sc = scans[folder];
    if (sc) { if (sc.list) cb(sc.list); else sc.cbs.push(cb); return; }
    sc = scans[folder] = { list: null, cbs: [cb] };
    var out = [], n = 0, miss = 0, B = 8, MAX = 600;
    (function batch() {
      var start = n + 1, res = [], left = B; n += B;
      for (var k = 0; k < B; k++) (function (k) {
        resolve(folder + '/' + (start + k), function (u) {
          res[k] = u;
          if (--left) return;
          res.forEach(function (x) { if (x) { out.push(x); miss = 0; } else miss++; });
          if (n < MAX && (n < min || miss < 12)) batch();
          else { sc.list = out; sc.cbs.forEach(function (f) { f(out); }); sc.cbs = []; }
        });
      })(k);
    })();
  }
  // several folders (data-folder="a, b") → their photos are mixed in turn: a1, b1, a2, b2 …
  function photosOf(p, cb) {
    if (!p.folder) return resolveAll(p.imgs, cb);
    var fs = p.folder.split(',').map(function (f) { return f.trim().replace(/\/$/, ''); }).filter(Boolean);
    if (fs.length === 1) return scanFolder(fs[0], p.count, cb);
    var lists = [], left = fs.length;
    fs.forEach(function (f, k) { scanFolder(f, p.count, function (l) { lists[k] = l; if (--left) return;
      var out = [], max = Math.max.apply(null, lists.map(function (x) { return x.length; }));
      for (var i = 0; i < max; i++) lists.forEach(function (x) { if (x[i]) out.push(x[i]); });
      cb(out); }); });
  }
  function logoTag(p, alt) {                          // logo hides itself if the file is missing
    return p.logo ? '<img src="' + p.logo + '" alt="' + alt + '" onerror="this.style.display=\'none\'">' : '';
  }
  function logoBox(p) { return p.logo ? '<span class="fw-logo">' + logoTag(p, p.client || '') + '</span>' : ''; }   // no logo → no box
  function meta(p) { return [p.client, p.type === p.title ? '' : p.type, p.city].filter(Boolean).join(' · ') || 'Our work'; }   // only what is filled in, never the title twice

  /* ---------- cubes ---------- */
  var SIDES = ['f', 'r', 'k', 'l'];
  var items = P.map(function (p, i) {
    var el = document.createElement('article');
    el.className = 'fw-item'; el.tabIndex = 0; el.style.setProperty('--c', p.c);
    el.setAttribute('aria-label', p.title);
    var faces = SIDES.map(function (s, k) {
      return '<div class="fc ' + s + '" data-type="' + p.type + '" data-side="' + k + '"><span class="fc-n" hidden></span></div>';
    }).join('');
    el.innerHTML =
      '<div class="fw-stage"><div class="fw-float"><div class="fw-cube">' + faces +
        '<div class="fc t">' + logoTag(p, '') + '</div><div class="fc b"></div></div></div>' +
        '<div class="fw-beam"></div><div class="fw-stand"></div><div class="fw-shadow"></div></div>' +
      '<div class="fw-cap">' + logoBox(p) +
        '<div><small>' + meta(p) + '</small><h3>' + p.title + '</h3></div></div>';
    var photos = [], faceEls = [].slice.call(el.querySelectorAll('.fc[data-side]'));
    function setFace(k, idx) {                          // put photo number idx on side k
      var f = faceEls[k], n = f.querySelector('.fc-n');
      if (!photos.length) { f.classList.add('noimg'); return; }
      idx = idx % photos.length;
      f.style.setProperty('--ph', 'url("' + photos[idx] + '")');
      if (photos.length > 1) { n.textContent = (idx + 1) + '/' + photos.length; n.hidden = false; }
    }
    photosOf(p, function (list) {                      // fewer than 4 photos? they repeat round the cube
      photos = list;
      faceEls.forEach(function (f, k) { setFace(k, k); });
    });
    el.addEventListener('click', function () { open(i); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(i); });
    grid.appendChild(el);

    var cube = el.querySelector('.fw-cube'), flo = el.querySelector('.fw-float');
    if (!hasG) return el;
    gsap.set(cube, { rotationX: -16, rotationY: -28 });
    if (reduce) return el;
    // float on the stand + turn to the next photo every few seconds
    gsap.to(flo, { y: -12, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .3 });
    // the cube keeps turning a quarter every few seconds (each turn continues from where it is)
    var paused = false, turnTw = null, wait = gsap.delayedCall(2 + i * .45, turn);
    function turn() {
      if (paused) return;
      var ry = gsap.getProperty(cube, 'rotationY'), to = Math.round((ry + 28) / 90) * 90 - 28 - 90;
      turnTw = gsap.to(cube, { rotationY: to, rotationX: -16, duration: 1.1, ease: 'back.inOut(1.3)', onComplete: function () {
        // more than 4 photos: the side now hidden at the back gets the next photo before it comes round again
        if (photos.length > 4) {
          var step = Math.round((-28 - to) / 90);
          setFace(((step + 2) % 4 + 4) % 4, step + 2);
        }
        wait = gsap.delayedCall(2.4, turn);
      } });
    }
    el.addEventListener('pointerenter', function () {
      paused = true; if (wait) wait.kill(); if (turnTw) turnTw.kill();
      var ry = gsap.getProperty(cube, 'rotationY');
      gsap.to(cube, { rotationY: Math.round((ry + 28) / 90) * 90 - 28 + 8, rotationX: -10, duration: .6, ease: 'back.out(1.6)', overwrite: 'auto' });
      gsap.to(flo, { scale: 1.08, z: 40, duration: .5, ease: 'power3.out', overwrite: 'auto' });
    });
    el.addEventListener('pointerleave', function () {
      gsap.to(flo, { scale: 1, z: 0, duration: .5, ease: 'power3.inOut', overwrite: 'auto' });
      paused = false; if (wait) wait.kill(); wait = gsap.delayedCall(1.2, turn);
    });
    return el;
  });

  /* cubes drop onto their stands as you scroll to them */
  if (hasG && !reduce && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(items.map(function (el) { return el.querySelector('.fw-stage'); }), {
      opacity: 0, y: -120, rotationX: 40, duration: 1.1, ease: 'bounce.out', stagger: .12,
      scrollTrigger: { trigger: grid, scroller: '#page', start: 'top 82%' }
    });
  }

  /* ---------- filter ---------- */
  var filter = document.getElementById('fwFilter');
  if (filter) {
    var types = ['All'].concat(P.map(function (p) { return p.type; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    filter.innerHTML = types.map(function (t, i) { return '<button type="button"' + (i ? '' : ' class="on"') + '>' + t + '</button>'; }).join('');
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      [].forEach.call(filter.children, function (x) { x.classList.toggle('on', x === b); });
      var want = b.textContent;
      items.forEach(function (el, i) { el.classList.toggle('is-hidden', want !== 'All' && P[i].type !== want); });
      if (hasG && !reduce) gsap.fromTo(items.filter(function (el) { return !el.classList.contains('is-hidden'); }),
        { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power3.out' });
    });
  }

  /* ---------- lightbox (lives on <body> so it covers everything) ---------- */
  var box = document.createElement('div');
  box.className = 'fw-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<div class="fw-panel"><button class="fw-x" type="button" aria-label="Close">✕</button>' +
    '<div class="fw-media"><div class="fw-big"></div><div class="fw-thumbs"></div></div><div class="fw-info"></div></div>';
  document.body.appendChild(box);
  var panel = box.querySelector('.fw-panel'), big = box.querySelector('.fw-big'), thumbs = box.querySelector('.fw-thumbs'), cur = 0;
  thumbs.style.overflowX = 'auto'; thumbs.style.scrollbarWidth = 'thin';      // many photos → thumbnails scroll sideways
  box.querySelector('.fw-media').style.minWidth = '0'; thumbs.style.minWidth = '0';   // …without pushing the text panel away
  big.style.cursor = 'pointer'; big.title = 'Next photo';
  function photo(url) {
    big.dataset.url = url;
    big.style.setProperty('--ph', url ? 'url("' + url + '")' : 'none');
    big.classList.toggle('noimg', !url);
    [].forEach.call(thumbs.children, function (t) {
      var on = t.dataset.url === url; t.classList.toggle('on', on);
      if (on && t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }
  function stepPhoto(d) {                             // next / previous photo of the open project
    var list = [].map.call(thumbs.children, function (t) { return t.dataset.url; }); if (list.length < 2) return;
    var at = list.indexOf(big.dataset.url); photo(list[(at + d + list.length) % list.length]);
  }
  function render(i) {
    cur = (i + P.length) % P.length; var p = P[cur], my = cur;
    panel.style.setProperty('--c', p.c);
    thumbs.innerHTML = ''; thumbs.style.display = 'none'; photo('');
    photosOf(p, function (list) {
        if (my !== cur) return;                           // only if still on this project
        thumbs.innerHTML = list.length > 1 ? list.map(function (u, j) {
          return '<button type="button" data-url="' + u + '" style="--ph:url(&quot;' + u + '&quot;);flex:none" aria-label="Photo ' + (j + 1) + '"></button>';
        }).join('') : '';
        thumbs.style.display = list.length > 1 ? '' : 'none';
        photo(list[0] || '');
    });
    panel.querySelector('.fw-info').innerHTML =
      logoBox(p) +
      '<small>' + meta(p) + '</small><h3>' + p.title + '</h3><p>' + p.desc + '</p>' +
      (p.tags.length ? '<ul>' + p.tags.map(function (t) { return '<li>' + t.trim() + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="fw-nav"><button type="button" data-d="-1" aria-label="Previous project">←</button><button type="button" data-d="1" aria-label="Next project">→</button></div>';
  }
  function open(i) {
    render(i); box.classList.add('open');
    if (hasG && !reduce) gsap.fromTo(panel, { z: -500, rotationX: 18, opacity: 0 }, { z: 0, rotationX: 0, opacity: 1, duration: .7, ease: 'back.out(1.3)' });
    panel.querySelector('.fw-x').focus();
  }
  function close() { box.classList.remove('open'); items[cur] && items[cur].focus({ preventScroll: true }); }
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.closest('.fw-x')) return close();
    var th = e.target.closest('.fw-thumbs button'); if (th) return photo(th.dataset.url);
    if (e.target === big) return stepPhoto(1);
    var nav = e.target.closest('[data-d]');
    if (nav) {
      render(cur + +nav.dataset.d);
      if (hasG && !reduce) gsap.fromTo(panel, { rotationY: 12 * nav.dataset.d, opacity: .4 }, { rotationY: 0, opacity: 1, duration: .5, ease: 'power3.out' });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') stepPhoto(1);            // arrows = next / previous photo
    if (e.key === 'ArrowLeft') stepPhoto(-1);
  });
})();