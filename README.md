# TDM Networks — multi-page site (HTML · CSS · JS · three.js)

The original single-file build, split into one page per section with a shared shell.

## Run it

Open it through a local server, not by double-clicking — three.js won't load
textures over `file://`.

```bash
npx serve .            # or: python3 -m http.server 8080
# or VS Code → "Open with Live Server"
```

## Folder structure

```
tdm-website/
├── index.html            Home — loader + 3D cube hero
├── modules.html          Modules — three.js globe with orbiting cards
├── leadership.html       Leadership roster
├── partners.html         Partner cube marquee + stat cubes
├── contact.html          Enquiry form
│
├── assets/img/           logo, logo-mark parts, team portraits (were base64)
│
├── css/
│   ├── base.css          tokens (colours, fonts), reset, #page shell, buttons, .sec furniture
│   ├── navigation.css    top nav, logo mark, menu buttons, sound toggle
│   ├── menu.css          full-screen menu: index, testimonials wall, services view
│   ├── footer.css        ticker + footer
│   ├── loader.css        home-page loader only
│   ├── theme.css         "Ivory Press" type layer — always load LAST
│   └── sections/         hero · modules · leadership · partners · contact
│
└── js/
    ├── components/       shared on every page
    │   ├── layout.js     ← NAV, MENU, FOOTER markup lives here (edit once, applies everywhere)
    │   ├── logo-mark.js  three.js spinning logo in the nav
    │   ├── menu.js       menu open/close, page swing, link routing between pages
    │   ├── menu-wall.js  testimonials & events 3D wall
    │   ├── menu-services.js  services film strip + floating cards
    │   ├── cube-intro.js cube that flies from the logo into "Menu"
    │   ├── sound.js      Web Audio UI sounds
    │   └── loader.js     home loader (index.html only)
    ├── core/
    │   ├── scroll-reveal.js  ScrollTrigger setup, heading reveals, #anchor scrolling
    │   └── page-chrome.js    sticky nav, footer ticker / uptime / back-to-top
    ├── sections/         one script per page: hero-scene, modules-globe, leadership, partners, contact-form
    └── data/land-dots.js lat/lng points for the globe
```

## Script order (matters)

Every page loads, in this order:

1. CDN libraries — three.js r128, GSAP + CustomEase + SplitText + ScrollTrigger
2. `js/components/layout.js` — **first**, it injects nav/menu/footer synchronously
3. the other shared components + `js/core/*`
4. that page's own scripts from `js/sections/`

## Adding a new page

1. Copy `contact.html` → `services.html`; set `<body data-page="services">` and the `<title>`.
2. Replace what's inside `<main>` with your sections.
3. Add `css/sections/services.css` (before `theme.css`) and `js/sections/services.js` (after the shared scripts).
4. Add the link to the menu in `js/components/layout.js`.

For a new three.js scene, follow `js/sections/hero-scene.js`: grab a `<canvas>`,
build the renderer/scene/camera, and pause the render loop when the canvas is
off-screen (IntersectionObserver) or the menu is open.

## Changes made while splitting

- Section anchors (`#modules`, `#clients`, …) now point to pages; the menu animates closed, then navigates.
- The menu highlights the page you're on.
- The logo-to-menu cube intro auto-plays only on the home page; on other pages it plays on clicking Menu.
- Fixed: the hero `<section>` was never closed in the original (it ended with a stray `</main>`).
- Fixed: footer `.node` clashed with the leadership `.node` cards — footer now uses `.fnode`.
- Removed unused CSS/JS for the old hover card deck and the old flip-roster (no markup used them).
