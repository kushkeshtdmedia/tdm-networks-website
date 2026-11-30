/* menu wall — testimonials & events on a concave 3D arc */
/* menu wall — testimonials & events on a concave 3D arc */
(function () {
  var wall = document.getElementById('wall'), view = document.getElementById('wallView');
  if (!wall || typeof gsap === 'undefined') return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ART = {
    r: 'linear-gradient(135deg,#FE1616,#FD6508)', o: 'linear-gradient(135deg,#FD6508,#FE9D01)',
    a: 'linear-gradient(135deg,#FE9D01,#F2C14E)', b: 'linear-gradient(135deg,#2FA9D6,#54C4E9)',
    g: 'linear-gradient(135deg,#FE1616,#FD6508 50%,#FE9D01)'
  };
  // t = testimonial, e = event
  var ITEMS = [
    ['t','o','“They rebuilt our funnel in six weeks and CAC fell by half.”','Meera Kapoor','CMO · Novapparel','Testimonial','MK'],
    ['e','b','Spatial Ads Masterclass','14 OCT','Bengaluru · Hands-on workshop','Workshop'],
    ['t','r','“The 3D product pages paid for the whole retainer in a quarter.”','Arjun Sethi','Founder · Kaddence Audio','Testimonial','AS'],
    ['e','a','Attribution Without Guesswork','22 OCT','Live webinar · 45 min','Webinar'],
    ['t','b','“First agency that showed us what actually happened, not what they hoped.”','Lena Holm','VP Growth · Fjörd','Testimonial','LH'],
    ['e','o','D2C Founders Breakfast','02 NOV','Mumbai · Invite only','Meetup'],
    ['t','a','“Creative, media and data finally talk to each other.”','Rahul Nair','Head of Marketing · Volta','Testimonial','RN'],
    ['e','r','WebGL for Performance Teams','09 NOV','Online · Build session','Workshop'],
    ['t','o','“We scaled to twelve markets without adding headcount.”','Priya Menon','COO · Meridian Co','Testimonial','PM'],
    ['e','g','TDM Growth Summit 2026','28 NOV','New Delhi · 600+ marketers, one day','Flagship event', 1],
    ['t','b','“Weekly reports we actually read. That alone was worth it.”','Tom Becker','CEO · Axiom Labs','Testimonial','TB'],
    ['e','a','Creator Economy Roundtable','05 DEC','Singapore · Panel + Q&A','Panel'],
    ['t','r','“ROAS went from 1.9x to 4.1x in two quarters.”','Sana Iqbal','Growth Lead · Helix Health','Testimonial','SI'],
    ['e','b','Lifecycle Loops Lab','12 DEC','London · Half-day lab','Workshop'],
    ['t','a','“The team treats our budget like it is their own money.”','Karan Mehta','Director · Pulse Fitness','Testimonial','KM'],
    ['e','o','Year-End Media Review','18 DEC','Live webinar · Open Q&A','Webinar'],
    ['t','o','“Fast, honest, and allergic to vanity metrics.”','Ishita Rao','CMO · Nimbus Cloud','Testimonial','IR'],
    ['e','r','3D Creative Showcase','15 JAN','New York · Studio open night','Showcase'],
    ['t','b','“Our best hire this year wasn’t a person — it was TDM.”','David Cho','Founder · Zephyr Home','Testimonial','DC']
  ];
  // three rows on a concave arc: 6 / 7 / 6
  var ROWS = [{ n: 6, y: -1, off: 10 }, { n: 7, y: 0, off: 0 }, { n: 6, y: 1, off: 10 }];
  var STEP = 19, cards = [];
  var k = 0;
  ROWS.forEach(function (row) {
    for (var c = 0; c < row.n; c++) {
      var it = ITEMS[k++]; if (!it) return;
      var ang = (c - (row.n - 1) / 2) * STEP;
      var el = document.createElement('article');
      el.className = 'wcard' + (it[7] ? ' feat' : '');
      var art = it[0] === 't'
        ? '<div class="w-art" style="--art:' + ART[it[1]] + '"><span class="w-q">“</span><span class="w-av">' + it[6] + '</span></div>' +
          '<div class="w-body"><h4>' + it[2] + '</h4><p>' + it[3] + ' — ' + it[4] + '</p><span class="w-tag">' + it[5] + '</span></div>'
        : '<div class="w-art" style="--art:' + ART[it[1]] + '"><span class="w-date">' + it[3].split(' ')[0] +
          '<small>' + it[3].split(' ')[1] + ' 2026</small></span></div>' +
          '<div class="w-body"><h4>' + it[2] + '</h4><p>' + it[4] + '</p><span class="w-tag">' + it[5] + '</span></div>';
      el.innerHTML = '<div class="wcard-in">' + art + '</div>';
      wall.appendChild(el);
      cards.push({ el: el, ang: ang, row: row.y, feat: !!it[7] });
    }
  });

  var R = 1000, rowGap = 220;
  function layout() {
    var w = innerWidth, h = innerHeight;
    var cw = Math.max(150, Math.min(250, w * .165)), ch = Math.round(cw * .86);
    if (ch * 3.6 > h * .8) { ch = Math.round(h * .8 / 3.6); cw = Math.round(ch / .86); }
    view.style.setProperty('--cw', cw + 'px'); view.style.setProperty('--ch', ch + 'px');
    R = Math.max(760, w * .78);
    rowGap = ch * 1.12;
    cards.forEach(function (c) {
      var s = c.feat ? 1.28 : 1;
      c.base = { rotationY: c.ang, z: 0, y: c.row * rowGap + (c.feat ? 0 : 0), scale: s };
      gsap.set(c.el, { transformOrigin: '50% 50% ' + R + 'px', z: -R, rotationY: c.ang, y: c.row * rowGap, scale: s });
    });
    gsap.set(wall, { z: R - 190 });
  }
  addEventListener('resize', layout); layout();

  // a slow sway + pointer parallax while open
  var sway = null, px = 0, py = 0;
  view.addEventListener('pointermove', function (e) {
    px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5;
  });
  function tick() {
    var t = performance.now() / 1000;
    gsap.set(wall, { rotationY: Math.sin(t * .25) * 4 - px * 10, rotationX: py * -4 });
  }

  window.__wallIn = function () {
    if (reduce) return;
    gsap.fromTo(cards.map(function (c) { return c.el; }),
      { opacity: 0, z: -R - 900, rotationY: function (i) { return cards[i].ang * 2.2; } },
      { opacity: 1, z: -R, rotationY: function (i) { return cards[i].ang; }, scale: function (i) { return cards[i].feat ? 1.3 : 1; }, duration: 1.1, ease: 'expo.out',
        stagger: { each: .035, from: 'center' }, delay: .15, overwrite: true });
    gsap.fromTo('.wall-head, .wall-sub', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: .6, delay: .2, stagger: .08 });
    gsap.fromTo('.wall-floor', { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out', delay: .1 });
    gsap.fromTo('.wall-dock', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .7, ease: 'back.out(1.6)', delay: .55 });
    if (!sway) { sway = tick; gsap.ticker.add(sway); }
  };
  window.__wallOut = function () {
    if (sway) { gsap.ticker.remove(sway); sway = null; }
    if (reduce) return;
    gsap.to(cards.map(function (c) { return c.el; }), { opacity: 0, z: -R - 500, duration: .45, ease: 'power2.in', stagger: { each: .015, from: 'edges' } });
  };
})();
