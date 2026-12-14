/* ==========================================================================
   layout.js — the shared shell every page uses.
   Edit navigation, the full-screen menu, the footer and the sound toggle HERE
   once; each page only contains its own <main> content.

   Load this FIRST (before the other site scripts) — it injects the markup
   synchronously so the scripts after it can find #menu, #siteNav, etc.
   The menu shows Home · About us · Services · Our clients · Contact on every
   screen (items marked m-hide are hidden — see css/menu.css).
   ========================================================================== */
(function () {
  var MENU = `
<nav class="menu" id="menu" aria-hidden="true">
  <button class="menu-btn menu-close" id="close-menu" type="button"><span class="roll-up">Close ✕</span></button>
  <div class="menu-inner">
    <div class="menu-head menu-anim"><span>Index</span><span>TDM Networks · a unit of TDM Group</span></div>
    <ul class="menu-list">
        <li class="menu-anim"><a class="menu-link" href="index.html#top">
          <span class="mn">01</span><span class="ml"><span class="roll-up">Home</span></span><span class="md">Where it starts</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
        <li class="menu-anim"><a class="menu-link" href="about.html">
          <span class="mn">02</span><span class="ml"><span class="roll-up">About us</span></span><span class="md">Since 2021 · TD Media</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
        <li class="menu-anim"><a class="menu-link" href="services.html">
          <span class="mn">03</span><span class="ml"><span class="roll-up">Services</span></span><span class="md">Retail branding · MICE · Digital · Merchandise · Experiential</span><span class="ma" aria-hidden="true">↗</span>
        </a>
          <div class="menu-sub"><a href="#services" data-svc="1" data-pick="0">Merchandise</a><a href="#services" data-svc="1" data-pick="1">Retail Branding</a><a href="#services" data-svc="1" data-pick="2">Experiential</a><span class="msub-dd"><a href="digital-marketing.html" class="msub-dd-btn" data-go="1" aria-haspopup="true">Digital Marketing <i aria-hidden="true">▾</i></a><span class="msub-dd-list" role="menu"><a href="digital-marketing.html#social-media-marketing" data-go="1">Social Media Marketing</a><a href="digital-marketing.html#seo" data-go="1">Search Engine Optimization (SEO)</a><a href="digital-marketing.html#paid-advertising" data-go="1">Paid Advertising (Performance Marketing)</a><a href="digital-marketing.html#content-marketing" data-go="1">Content Marketing</a><a href="digital-marketing.html#email-marketing" data-go="1">Email Marketing</a><a href="digital-marketing.html#graphic-design-video-editing" data-go="1">Graphics Designing and Video Editing</a><a href="digital-marketing.html#website-design-development" data-go="1">Website Design and Development</a><a href="digital-marketing.html#influencer-marketing" data-go="1">Influencer Marketing</a><a href="digital-marketing.html#online-reputation-management" data-go="1">Online Reputation Management (ORM)</a></span></span><a href="#services" data-svc="1" data-pick="4">MICE</a></div></li>
        <li class="menu-anim m-hide"><a class="menu-link" href="index.html#modules">
          <span class="mn">04</span><span class="ml"><span class="roll-up">Our modules</span></span><span class="md">Five modules, one board</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
        <li class="menu-anim m-hide"><a class="menu-link" href="index.html#leadership">
          <span class="mn">05</span><span class="ml"><span class="roll-up">Leadership</span></span><span class="md">The people behind it</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
        <li class="menu-anim"><a class="menu-link" href="index.html#clients">
          <span class="mn">06</span><span class="ml"><span class="roll-up">Our clients</span></span><span class="md">Brands we’ve scaled</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
        <li class="menu-anim m-hide"><a class="menu-link" href="index.html#testimonials">
          <span class="mn">07</span><span class="ml"><span class="roll-up">Testimonials</span></span><span class="md">Inside the TDM field</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
        <li class="menu-anim"><a class="menu-link" href="contact.html">
          <span class="mn">08</span><span class="ml"><span class="roll-up">Contact</span></span><span class="md">Tell us what to move</span><span class="ma" aria-hidden="true">↗</span>
        </a></li>
    </ul>
    <div class="menu-foot">
      <a class="menu-cta menu-anim" href="contact.html">
        <span class="mc-k">Have a brief?</span><span class="mc-t">Start a project</span><span class="mc-a" aria-hidden="true">→</span>
      </a>
      <div class="menu-info menu-anim">
        <span class="mi-k">Say hello</span>
        <a href="mailto:hello@tdmnetworks.com">hello@tdmnetworks.com</a>
        <a href="tel:+911244567890">+91 124 456 7890</a>
      </div>
      <div class="menu-bar menu-anim">
        <span class="mb-live"><i></i> Growth desk open · 10:00–19:00 IST</span>
        <span class="mb-soc"><a href="#">LinkedIn</a><a href="#">Instagram</a><a href="#">YouTube</a><a href="#">X</a></span>
      </div>
    </div>
  </div>

  <div class="wall-stage" aria-label="Testimonials and events">
    <div class="wall-head"><span></span><b>Testimonials &amp; Events</b><span></span></div>
    <p class="wall-sub">What partners say, and where to meet us next</p>
    <div class="wall-view" id="wallView"><div class="wall" id="wall"></div></div>
    <div class="wall-floor" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="wall-dock">
      <button class="wall-back" type="button" id="wallBack">← Menu</button>
      <a class="menu-link" href="index.html#top"><span class="roll-up">Home</span></a>
      <a class="menu-link" href="about.html"><span class="roll-up">About us</span></a>
      <a class="menu-link" href="index.html#what-we-do"><span class="roll-up">What we do</span></a>
      <a class="menu-link" href="index.html#leadership"><span class="roll-up">Leadership</span></a>
      <a class="menu-link" href="index.html#clients"><span class="roll-up">Our clients</span></a>
      <a class="menu-link" href="contact.html"><span class="roll-up">Contact</span></a>
      <a class="menu-cta" href="contact.html"><span class="roll-up">Start a project →</span></a>
    </div>
  </div>

  <div class="svc-stage" aria-label="Services">
    <svg class="film" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="filmFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <mask id="filmMask"><rect width="1440" height="860" fill="url(#filmFade)"/></mask>
        <linearGradient id="filmEdge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#FE1616"/><stop offset=".5" stop-color="#FD6508"/><stop offset="1" stop-color="#FE9D01"/>
        </linearGradient>
      </defs>
      <g mask="url(#filmMask)" fill="none" stroke-linecap="butt">
        <path id="filmPath" d="M-120 820 C 160 640, 330 860, 560 700 S 860 430, 1080 400 S 1300 330, 1460 250"/>
        <use href="#filmPath" stroke="rgba(90,55,25,.18)" stroke-width="150" transform="translate(10 22)" style="filter:blur(14px)"/>
        <use href="#filmPath" stroke="url(#filmEdge)" stroke-width="136"/>
        <use href="#filmPath" stroke="#24170E" stroke-width="128"/>
        <use class="film-holes" href="#filmPath" stroke="#FBEFD9" stroke-width="112" stroke-dasharray="11 15"/>
        <use href="#filmPath" stroke="#24170E" stroke-width="86"/>
        <use href="#filmPath" stroke="url(#filmEdge)" stroke-width="80" stroke-opacity=".22"/>
        <use class="film-frames" href="#filmPath" stroke="#24170E" stroke-width="80" stroke-dasharray="4 118"/>
        <use href="#filmPath" stroke="rgba(255,236,200,.35)" stroke-width="2" transform="translate(0 -30)"/>
      </g>
    </svg>
    <canvas class="svc-dust" id="svcDust" aria-hidden="true"></canvas>

    <div class="svc-side">
      <span class="svc-k">Services · TD Media</span>
      <h2>What we put<br>in front of people</h2>
      <ul class="svc-list">
        <li class="sl-row" data-i="0"><button type="button"><span class="sl-n">01</span><span class="sl-t">Merchandise</span><span class="sl-x" aria-hidden="true"></span></button></li>
        <li class="sl-row" data-i="1"><button type="button"><span class="sl-n">02</span><span class="sl-t">Retail Branding</span><span class="sl-x" aria-hidden="true"></span></button></li>
        <li class="sl-row" data-i="2"><button type="button"><span class="sl-n">03</span><span class="sl-t">Experiential</span><span class="sl-x" aria-hidden="true"></span></button></li>
        <li class="sl-row has-sub" data-i="3"><button type="button"><span class="sl-n">04</span><span class="sl-t">Digital Marketing</span><span class="sl-x" aria-hidden="true"></span></button><div class="sl-sub"><a href="digital-marketing.html#social-media-marketing" data-go="1">Social Media Marketing</a><a href="digital-marketing.html#seo" data-go="1">Search Engine Optimization (SEO)</a><a href="digital-marketing.html#paid-advertising" data-go="1">Paid Advertising (Performance Marketing)</a><a href="digital-marketing.html#content-marketing" data-go="1">Content Marketing</a><a href="digital-marketing.html#email-marketing" data-go="1">Email Marketing</a><a href="digital-marketing.html#graphic-design-video-editing" data-go="1">Graphics Designing and Video Editing</a><a href="digital-marketing.html#website-design-development" data-go="1">Website Design and Development</a><a href="digital-marketing.html#influencer-marketing" data-go="1">Influencer Marketing</a><a href="digital-marketing.html#online-reputation-management" data-go="1">Online Reputation Management (ORM)</a></div></li>
        <li class="sl-row" data-i="4"><button type="button"><span class="sl-n">05</span><span class="sl-t">MICE</span><span class="sl-x" aria-hidden="true"></span></button></li>
      </ul>
    </div>

    <div class="svc-cards"><div class="svc-plane" id="svcPlane">
        <article class="scard" data-i="0" style="left:50%;top:2%;width:42%;--art:linear-gradient(135deg,#FE1616,#FD6508)" tabindex="0">
          <div class="sc-in"><div class="sc-art"></div><span class="sc-ico"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2-4-6-4-5-1 1 2 5 1 5 1zM12 7c2-4 6-4 5-1-1 2-5 1-5 1z"/></svg></span>
            <div class="sc-txt"><b>Merchandise</b><span>01 · Branded merch</span><p>Corporate gifts, apparel and kits — sourced, branded and delivered on time.</p></div></div>
        </article>
        <article class="scard" data-i="1" style="left:4%;top:30%;width:31%;--art:linear-gradient(135deg,#FD6508,#FE9D01)" tabindex="0">
          <div class="sc-in"><div class="sc-art"></div><span class="sc-ico"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></span>
            <div class="sc-txt"><b>Retail Branding</b><span>02 · In-store</span><p>Shop signage, displays and window graphics that turn browsers into buyers.</p></div></div>
        </article>
        <article class="scard" data-i="2" style="left:38%;top:34%;width:31%;--art:linear-gradient(135deg,#2FA9D6,#54C4E9)" tabindex="0">
          <div class="sc-in"><div class="sc-art"></div><span class="sc-ico"><svg viewBox="0 0 24 24"><path d="M12 3l2.2 5.4L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.6z"/></svg></span>
            <div class="sc-txt"><b>Experiential</b><span>03 · On-ground</span><p>Activations, pop-ups and live moments people stop to film.</p></div></div>
        </article>
        <article class="scard" data-i="3" style="left:70%;top:46%;width:29%;--art:linear-gradient(135deg,#FE9D01,#F2C14E)" tabindex="0">
          <div class="sc-in"><div class="sc-art"></div><span class="sc-ico"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/><path d="M8 11l2.5-2.5L13 11l3-3"/></svg></span>
            <div class="sc-txt"><b>Digital Marketing</b><span>04 · Online</span><p>Websites that showcase your product, plus the ads, social and SEO that fill them.</p></div></div>
        </article>
        <article class="scard" data-i="4" style="left:24%;top:66%;width:31%;--art:linear-gradient(135deg,#C9110F,#FD6508)" tabindex="0">
          <div class="sc-in"><div class="sc-art"></div><span class="sc-ico"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"/></svg></span>
            <div class="sc-txt"><b>MICE</b><span>05 · Corporate events</span><p>Meetings, incentives, conferences and exhibitions — organised for you, end to end.</p></div></div>
        </article>
        <div class="scard deco" style="left:16%;top:6%;width:11%;--art:linear-gradient(135deg,#FE9D01,#F4EDE4)"><div class="sc-in"><div class="sc-art"></div><span class="sc-ico sm"></span></div></div>
        <div class="scard deco" style="left:30%;top:14%;width:13%;--art:linear-gradient(135deg,#54C4E9,#F4EDE4)"><div class="sc-in"><div class="sc-art"></div><span class="sc-ico sm"></span></div></div>
        <div class="scard deco" style="left:84%;top:8%;width:14%;--art:linear-gradient(135deg,#FE1616,#F4EDE4)"><div class="sc-in"><div class="sc-art"></div><span class="sc-ico sm"></span></div></div>
        <div class="scard deco" style="left:4%;top:64%;width:13%;--art:linear-gradient(135deg,#FD6508,#F4EDE4)"><div class="sc-in"><div class="sc-art"></div><span class="sc-ico sm"></span></div></div>
        <div class="scard deco" style="left:58%;top:74%;width:12%;--art:linear-gradient(135deg,#54C4E9,#F4EDE4)"><div class="sc-in"><div class="sc-art"></div><span class="sc-ico sm"></span></div></div>
        <div class="scard deco" style="left:90%;top:30%;width:10%;--art:linear-gradient(135deg,#FE9D01,#F4EDE4)"><div class="sc-in"><div class="sc-art"></div><span class="sc-ico sm"></span></div></div>
    </div></div>

    <div class="wall-dock svc-dock">
      <button class="wall-back" type="button" id="svcBack">← Menu</button>
      <a class="menu-link" href="index.html#what-we-do"><span class="roll-up">What we do</span></a>
      <a class="menu-link" href="index.html#clients"><span class="roll-up">Our clients</span></a>
      <a class="menu-link" href="contact.html"><span class="roll-up">Contact</span></a>
      <a class="menu-cta" href="contact.html"><span class="roll-up">Brief us →</span></a>
    </div>
  </div>
</nav>`;

  var NAV = `
  <nav class="nav" id="siteNav">
    <a href="index.html" aria-label="TDM Networks home"><span class="logo logo-anim"><canvas id="logoMark" aria-hidden="true"></canvas><img class="logo-word" src="assets/img/logo-word.png" alt="TDM Networks — a unit of TDM Group" /></span></a>
    <a class="nav-cta" href="contact.html"><span class="roll-up">Start a project ↗</span></a>
    <button class="menu-btn" id="open-menu" type="button" aria-expanded="false" aria-controls="menu"><span class="roll-up">Menu</span></button>
  </nav>`;

  var FOOTER = `
<footer id="site-footer">
  <div class="ticker"><div class="track" id="tickTrack" data-dir="-1"></div></div>

  <!-- call to action with a turning 3D cube -->
  <div class="fcta">
    <div class="fcta-txt js-fcol">
      <span class="fk">Let’s work together</span>
      <h3>Put your brand where <em>people</em> are.</h3>
      <a class="fbtn" href="contact.html">Start a project <i>→</i></a>
    </div>
    <div class="fcube-wrap" aria-hidden="true">
      <div class="fcube" id="fCube">
        <b class="s1">Retail</b><b class="s2">MICE</b><b class="s3">Digital</b><b class="s4">Gifting</b><b class="s5">TDM</b><b class="s6">TDM</b>
      </div>
      <span class="fcube-shadow"></span>
    </div>
  </div>

  <div class="fcols">
    <div class="fcol js-fcol">
      <img class="flogo" alt="TDM Networks" id="flogo" src="assets/img/logo-footer.png" />
      <p class="fblurb">An advertising and marketing company putting brands in front of people — in the store, on screen, online and in the room.</p>
    </div>
    <div class="fcol js-fcol">
      <h4>What we do</h4>
      <ul>
        <li><a href="services.html#retail-branding">Retail branding</a></li>
        <li><a href="services.html#mice">MICE &amp; events</a></li>
        <li><a href="services.html#digital-marketing">Digital marketing</a></li>
        <li><a href="services.html#merchandise">Merchandise &amp; gifting</a></li>
        <li><a href="services.html#experiential">Experiential</a></li>
      </ul>
    </div>
    <div class="fcol js-fcol">
      <h4>Areas we focus on</h4>
      <ul class="ftags">
        <li><span data-t="Retail &amp; FMCG">Retail &amp; FMCG</span></li>
        <li><span data-t="Education">Education</span></li>
        <li><span data-t="Healthcare">Healthcare</span></li>
        <li><span data-t="Fashion &amp; beauty">Fashion &amp; beauty</span></li>
        <li><span data-t="Home &amp; interiors">Home &amp; interiors</span></li>
        <li><span data-t="Corporate">Corporate</span></li>
      </ul>
    </div>
    <div class="fcol js-fcol">
      <h4>Company</h4>
      <ul>
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html">About us</a></li>
        <li><a href="services.html">Services</a></li>
        <li><a href="index.html#clients">Our clients</a></li>
        <li><a href="contact.html">Contact</a></li>
      </ul>
    </div>
  </div>

  <!-- giant 3D wordmark -->
  <div class="fword" id="fWord" aria-hidden="true"><span>TDM</span><span>NETWORKS</span></div>

  <div class="fbar">
    <span>© 2026 TDM Networks · A unit of TDM Group</span>
    <span>Made in India</span>
    <button class="totop" id="toTop" type="button">↑ Back to top</button>
  </div>
</footer>`;

  var SFX = `
<button class="sfx-toggle" id="sfxToggle" type="button" aria-pressed="true" aria-label="Toggle interface sound">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 9v6h4l5 4V5L8 9H4z"/>
    <path class="wave" d="M16.5 8.5a5 5 0 0 1 0 7"/>
    <path class="wave" d="M19 6a8.5 8.5 0 0 1 0 12"/>
    <path class="off-slash" d="M17 9.5l4 5M21 9.5l-4 5"/>
  </svg>
</button>`;

  var page = document.getElementById('page');
  page.insertAdjacentHTML('beforebegin', MENU);   // menu sits behind #page
  page.insertAdjacentHTML('afterbegin', NAV);     // nav is the first thing inside #page
  page.insertAdjacentHTML('beforeend', FOOTER);   // footer closes every page
  page.insertAdjacentHTML('afterend', SFX);       // sound toggle floats on top

  // pages without the loader are "ready" straight away
  if (!document.getElementById('tdmLoader')) window.__tdmReady = true;
})();