// The project pages' side panel: a button at the top left opens a menu with
// Home and every project, and the page slides right to make room for it.
// Loaded first inside <body>, before anything is drawn, so a project opened
// from the panel appears with the panel already open. The state lasts while
// moving between projects; home.js clears it, so projects opened from the home
// page start with the panel closed.
(function () {
  // The menu's order. Keep it the same as the list in index.html.
  var projects = [
    ['woodland-rest', 'Woodland Rest'],
    ['greitzer-memorial-park', 'Greitzer Memorial Park'],
    ['before-the-stadium', 'Before the Stadium'],
    ['reconnecting-across-chester', 'Reconnecting Across Chester'],
    ['mcda-for-the-opc', 'MCDA for the OPC'],
    // Archived; uncomment to bring back: ['synergy', 'Synergy'],
    ['complete-ing-south-main', 'Complete-ing South Main'],
    // Archived; uncomment to bring back: ['event-emissions', 'Emissions Calculator'],
    ['third-rail', 'Third Rail'],
    ['spomen-dom', 'Spomen Dom']
  ];
  var KEY = 'panel-open';
  var root = document.documentElement;
  // Phones and portrait windows: the menu covers the page, so it always starts closed.
  var small = matchMedia('(max-width: 759px), (max-aspect-ratio: 1/1)');

  var path = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
  var slug = path[path.length - 1];
  var items = projects.map(function (p) {
    return '<li>' + (p[0] === slug
      ? '<span aria-current="page">' + p[1] + '</span>'
      : '<a href="../' + p[0] + '/">' + p[1] + '</a>') + '</li>';
  }).join('');

  document.currentScript.insertAdjacentHTML('afterend',
    '<div class="panel-bar">' +
      '<button class="panel-toggle" type="button" aria-controls="panel">' +
        '<svg class="panel-arrow-open" viewBox="0 0 29 10" aria-hidden="true"><path d="M0 5H21" fill="none"/><path d="M29 5 20 1.5V8.5Z" stroke="none"/></svg>' +
        '<svg class="panel-arrow-close" viewBox="0 0 29 10" aria-hidden="true"><path d="M8 5H29" fill="none"/><path d="M0 5 9 1.5V8.5Z" stroke="none"/></svg>' +
      '</button>' +
    '</div>' +
    '<nav class="panel" id="panel" aria-label="Projects">' +
      '<a class="panel-home" href="../../">Home</a>' +
      '<h2 class="panel-title">Projects</h2>' +
      '<ul class="panel-list">' + items + '</ul>' +
    '</nav>');
  var toggle = document.querySelector('.panel-toggle');

  function isOpen() { return root.classList.contains('panel-open'); }
  function set(open) {
    root.classList.toggle('panel-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close project menu' : 'Open project menu');
  }
  function remember(open) {
    try { sessionStorage.setItem(KEY, open ? '1' : '0'); } catch (e) {}
  }
  function remembered() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  // Full-bleed images resize as the page slides, which would push the text being
  // read up or down. Hold whatever is in the middle of the window in place.
  var holding = 0;
  function holdPlace() {
    var mine = ++holding;
    if (window.scrollY < 1) return;
    var mid = window.innerHeight / 2, best = null, rect, gap = Infinity;
    document.querySelectorAll('.project img, .project p, .project h1, .project h2, .project h3, .project li').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.height) return;
      var d = Math.max(r.top - mid, mid - r.bottom, 0);
      if (d < gap) { gap = d; best = el; rect = r; }
    });
    if (!best) return;
    var part = Math.min(1, Math.max(0, (mid - rect.top) / rect.height));
    var want = rect.top + part * rect.height;
    var until = performance.now() + 900;
    root.style.overflowAnchor = 'none';
    (function step(now) {
      if (mine !== holding) return;
      var r = best.getBoundingClientRect();
      var off = r.top + part * r.height - want;
      if (Math.abs(off) > .5) window.scrollBy({ top: off, behavior: 'instant' });
      if (now < until) requestAnimationFrame(step);
      else root.style.overflowAnchor = '';
    })(performance.now());
  }
  // The reader scrolling takes over.
  ['wheel', 'touchmove'].forEach(function (type) {
    window.addEventListener(type, function () { holding++; root.style.overflowAnchor = ''; }, { passive: true });
  });

  function change(open) {
    root.classList.add('panel-anim'); // transitions only run after a click, never on load
    if (!small.matches) holdPlace();
    set(open);
    remember(open);
  }

  toggle.addEventListener('click', function () { change(!isOpen()); });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isOpen()) { change(false); toggle.focus(); }
  });

  // Never leave the phone menu covering a page: not when a window becomes
  // narrow, nor when the browser's Back button returns to this page.
  function closeIfSmall() {
    if (!small.matches) return;
    root.classList.remove('panel-anim');
    set(false);
  }
  small.addEventListener('change', closeIfSmall);
  window.addEventListener('pageshow', function (event) { if (event.persisted) closeIfSmall(); });

  set(remembered() && !small.matches);
})();
