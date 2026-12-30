// === KOJOH SHARED SIDEBAR + SOFT NAVIGATION ===
// Injects a persistent left navigation rail (icon-only collapsed, labeled
// when expanded), present on every app page, styled as part of the KOJOH
// UI rather than a bolted-on dashboard drawer.
// Also implements client-side "soft" navigation between app pages so
// clicking a sidebar link swaps content instead of a full page reload.

(function () {
  var PAGES = [
    { group: 'EXPLORE', items: [
      { href: '/', label: 'Home', icon: 'home' },
      { href: '/search', label: 'Datasets', icon: 'search' },
      { href: '/practice', label: 'Practice', icon: 'code' },
      { href: '/skills', label: 'Skill check', icon: 'target' },
      { href: '/pricing', label: 'Pricing', icon: 'tag' }
    ]},
    { group: 'YOU', items: [
      { href: '/recommendations', label: 'Recommended for you', icon: 'star' },
      { href: '/saved', label: 'Saved', icon: 'bookmark' },
      { href: '/purchases', label: 'Purchases', icon: 'bag' },
      { href: '/leaderboard', label: 'Leaderboard', icon: 'trophy' },
      { href: '/settings', label: 'Settings', icon: 'gear' }
    ]},
    { group: 'MORE', items: [
      { href: '/blog', label: 'Blog and guides', icon: 'book' },
      { href: '/about', label: 'About KOJOH', icon: 'info' },
      { href: '/help', label: 'Help & contact', icon: 'help' },
      { href: '/creators', label: 'KOJOH Creators', icon: 'users' },
      { href: '/suggestions', label: 'Suggestions', icon: 'bulb' }
    ]}
  ];

  var ICONS = {
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>',
    star: '<polygon points="12 2 15 8 22 9 17 14 18 21 12 18 6 21 7 14 2 9 9 8 12 2"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    help: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 21.5h4"/><path d="M12 2.5a6 6 0 0 0-3.5 10.9c.6.45.9 1 .9 1.6v.5h5.2v-.5c0-.6.3-1.15.9-1.6A6 6 0 0 0 12 2.5z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4a2 2 0 0 0 0 4h1M17 5h3a2 2 0 0 1 0 4h-1"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>'
  };

  function svg(name, size, stroke) {
    size = size || 18;
    stroke = stroke || 1.75;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + stroke + '" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  function currentFile() {
    var p = window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
    if (p === '' || p === '/index') return '/';
    if (p === '/folder' || p === '/dataset' || p === '/challenge') return '/search';
    if (p === '/certificate') return '/practice';
    return p;
  }

  function isExpandedPref() {
    try { return localStorage.getItem('kojoh-sidebar-expanded') === '1'; } catch (e) { return false; }
  }
  function setExpandedPref(val) {
    try { localStorage.setItem('kojoh-sidebar-expanded', val ? '1' : '0'); } catch (e) {}
  }

  function buildSidebarHTML() {
    var cur = currentFile();
    var html = '';
    html += '<div class="ksb-top">';
    html += '  <button type="button" class="ksb-hamburger" id="ksbToggle" aria-label="Toggle navigation">';
    html += '    <span></span><span></span><span></span>';
    html += '  </button>';
    html += '  <a href="/" class="ksb-wordmark" data-ksb-link>KOJOH</a>';
    html += '  <button type="button" class="ksb-collapse-btn" id="ksbCollapseBtn" aria-label="Collapse navigation">' + svg('chevronLeft', 16, 2) + '</button>';
    html += '</div>';
    html += '<nav class="ksb-nav">';
    PAGES.forEach(function (section) {
      html += '<div class="ksb-group-label">' + section.group + '</div>';
      section.items.forEach(function (item) {
        var active = item.href === cur ? ' active' : '';
        html += '<a href="' + item.href + '" class="ksb-item' + active + '" data-ksb-link title="' + item.label + '">';
        html += '<span class="ksb-item-icon">' + svg(item.icon) + '</span>';
        html += '<span class="ksb-item-label">' + item.label + '</span>';
        html += '</a>';
      });
    });
    html += '</nav>';
    // Start with the right link: a signed-in visitor must never be sent to the login page.
    var meNow = readMe();
    html += '<a class="ksb-me" id="ksbMe" data-ksb-link href="' + (meNow ? '/settings#profile' : '/auth') + '" title="' + escHtml(meNow ? meNow.name : 'Log in') + '">' + meInner(meNow) + '</a>';
    return html;
  }

  // ---------- Profile chip (bottom of the rail, on every page) ----------
  function readMe() {
    try { return JSON.parse(localStorage.getItem('kojoh-me') || 'null'); } catch (e) { return null; }
  }
  function escHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function meInner(me) {
    var face = me && me.avatar
      ? '<img src="' + escHtml(me.avatar) + '" alt="">'
      : (me ? escHtml(me.initials || '?') : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>');
    return '<span class="ksb-me-face">' + face + '</span>'
      + '<span class="ksb-item-label ksb-me-text"><b>' + escHtml(me ? me.name : 'Log in') + '</b>'
      + '<small>' + (me ? 'Profile and settings' : 'or create an account') + '</small></span>';
  }
  function paintMe(me) {
    var a = document.getElementById('ksbMe');
    if (!a) return;
    a.innerHTML = meInner(me);
    a.setAttribute('href', me ? '/settings#profile' : '/auth');
    a.setAttribute('title', me ? me.name : 'Log in');
    a.classList.toggle('active', !!me && currentFile() === '/settings');
  }
  // Pages with Supabase call this once they know who is signed in (null = guest).
  window.kojohSetMe = function (me) {
    try { if (me) localStorage.setItem('kojoh-me', JSON.stringify(me)); else localStorage.removeItem('kojoh-me'); } catch (e) {}
    paintMe(me);
  };

  function applyExpandedState(expanded) {
    var rail = document.getElementById('ksbRail');
    if (!rail) return;
    rail.classList.toggle('expanded', expanded);
    document.body.classList.toggle('ksb-expanded', expanded);
  }

  function collapse() {
    applyExpandedState(false);
    setExpandedPref(false);
  }

  // ---------- Tuck away while the page is being scrolled ----------
  // Reading shouldn't have a menu sitting on top of the page, so the rail
  // slides off to the left edge on scroll down and slides back when the
  // reader scrolls up, returns to the top, or reaches for the edge handle.
  var TUCK_AFTER = 140;  // px scrolled before tucking is allowed at all
  var TUCK_DELTA = 26;   // needs a deliberate scroll, not a nudge
  var UNTUCK_DELTA = 40; // and a deliberate scroll back up to bring it in
  var lastScrollY = 0;
  var anchorY = 0;
  var scrollDir = 0;
  var scrollTicking = false;

  function setTucked(tucked) {
    var rail = document.getElementById('ksbRail');
    if (!rail) return;
    if (tucked && rail.classList.contains('expanded')) collapse();
    rail.classList.toggle('tucked', tucked);
    document.body.classList.toggle('ksb-tucked', tucked);
  }

  // Pages open full screen things like the data table over the top of the
  // rail. They call this to get it out of the way, and again to bring it
  // back, without reaching into the rail's own classes.
  var heldForOverlay = false;
  window.kojohNav = {
    collapse: collapse,
    hideForOverlay: function () {
      heldForOverlay = true;
      collapse();
      setTucked(true);
    },
    restoreAfterOverlay: function () {
      if (!heldForOverlay) return;
      heldForOverlay = false;
      setTucked(false);
    },
    isHeld: function () { return heldForOverlay; }
  };

  // Distance is measured from the last point where the scroll direction
  // changed, not frame to frame, so it takes a deliberate scroll to move
  // the rail rather than the smallest flick of the wheel.
  function onScroll() {
    if (window.kojohNav && window.kojohNav.isHeld()) return;
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      document.body.classList.toggle('ksb-scrolled', y > 24);
      var dir = y > lastScrollY ? 1 : (y < lastScrollY ? -1 : scrollDir);

      if (dir !== scrollDir) {
        // Turned around: measure from where the turn happened, not from
        // here, so a single fast scroll still counts its full distance.
        scrollDir = dir;
        anchorY = lastScrollY;
      }

      if (y <= TUCK_AFTER) {
        setTucked(false);
        anchorY = y;
      } else if (dir === 1 && y - anchorY > TUCK_DELTA) {
        setTucked(true);         // scrolling down: get out of the way
      } else if (dir === -1 && anchorY - y > UNTUCK_DELTA) {
        setTucked(false);        // scrolling back up: come back
      }

      lastScrollY = y;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // After navigating from the expanded panel, the panel gets out of the way
  // on its own as soon as the pointer moves onto the page, so the content
  // goes full width. The CSS width/padding transitions animate the close.
  var autoCloseArmed = false;
  var autoCloseTimer = null;
  var AUTO_CLOSE_DELAY = 450; // let the pointer settle before closing

  document.addEventListener('pointerover', function (e) {
    if (!autoCloseArmed) return;
    var rail = document.getElementById('ksbRail');
    if (!rail || !rail.classList.contains('expanded')) {
      autoCloseArmed = false;
      clearTimeout(autoCloseTimer);
      return;
    }
    // Back inside the panel: cancel any pending close, they're still using it.
    if (e.target && e.target.closest && e.target.closest('#ksbRail')) {
      clearTimeout(autoCloseTimer);
      autoCloseTimer = null;
      return;
    }
    if (autoCloseTimer) return; // already counting down
    autoCloseTimer = setTimeout(function () {
      autoCloseTimer = null;
      autoCloseArmed = false;
      collapse();
    }, AUTO_CLOSE_DELAY);
  });

  function ensureSidebar() {
    var existing = document.getElementById('ksbRail');
    if (existing) existing.remove();
    var mobileTrigger = document.getElementById('ksbMobileTrigger');
    if (mobileTrigger) mobileTrigger.remove();

    var rail = document.createElement('aside');
    rail.id = 'ksbRail';
    rail.className = 'ksb-rail';
    rail.innerHTML = buildSidebarHTML();
    document.body.insertBefore(rail, document.body.firstChild);
    document.body.classList.add('ksb-has-rail');

    var overlay = document.getElementById('ksbOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'ksbOverlay';
      overlay.className = 'ksb-overlay';
      document.body.appendChild(overlay);
    }

    // A small independent trigger that stays clickable on mobile even when
    // the rail itself is collapsed down to width 0 (off-canvas).
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = 'ksbMobileTrigger';
    trigger.className = 'ksb-mobile-trigger';
    trigger.setAttribute('aria-label', 'Open navigation');
    trigger.innerHTML = '<span></span><span></span><span></span>';
    document.body.appendChild(trigger);

    // Phones: a slim top bar behind the trigger once the page is scrolled,
    // so the button never sits on top of a heading.
    var mbar = document.getElementById('ksbMobileBar');
    if (mbar) mbar.remove();
    mbar = document.createElement('a');
    mbar.id = 'ksbMobileBar';
    mbar.className = 'ksb-mobile-bar';
    mbar.href = '/';
    mbar.setAttribute('aria-label', 'KOJOH home');
    mbar.innerHTML = '<span>KOJOH</span>';
    document.body.appendChild(mbar);

    // Edge handle: only visible once the rail has tucked itself away.
    var edge = document.getElementById('ksbEdge');
    if (edge) edge.remove();
    edge = document.createElement('button');
    edge.type = 'button';
    edge.id = 'ksbEdge';
    edge.className = 'ksb-edge';
    edge.setAttribute('aria-label', 'Show navigation');
    document.body.appendChild(edge);
    edge.addEventListener('pointerenter', function () { setTucked(false); });
    edge.addEventListener('click', function () { setTucked(false); });

    lastScrollY = anchorY = window.scrollY || window.pageYOffset || 0;
    scrollDir = 0;
    applyExpandedState(isExpandedPref());

    document.getElementById('ksbToggle').addEventListener('click', function () {
      var next = !rail.classList.contains('expanded');
      applyExpandedState(next);
      setExpandedPref(next);
    });
    document.getElementById('ksbCollapseBtn').addEventListener('click', collapse);
    trigger.addEventListener('click', function () {
      applyExpandedState(true);
      setExpandedPref(true);
    });
    overlay.addEventListener('click', collapse);
  }

  // ---------- Soft navigation (fetch + swap, no full reload) ----------
  var SKIP_SRC_PATTERNS = [/nav\.js/, /supabase-js/, /supabase-config\.js/, /config\.js/];

  function shouldSkipScript(scriptEl) {
    if (!scriptEl.src) return false;
    return SKIP_SRC_PATTERNS.some(function (re) { return re.test(scriptEl.src); });
  }

  function runScriptsInOrder(scripts, i, done) {
    if (i >= scripts.length) { done(); return; }
    var old = scripts[i];
    if (shouldSkipScript(old)) { runScriptsInOrder(scripts, i + 1, done); return; }
    var s = document.createElement('script');
    for (var j = 0; j < old.attributes.length; j++) {
      var attr = old.attributes[j];
      s.setAttribute(attr.name, attr.value);
    }
    if (old.src) {
      s.onload = function () { runScriptsInOrder(scripts, i + 1, done); };
      s.onerror = function () { runScriptsInOrder(scripts, i + 1, done); };
      document.body.appendChild(s);
    } else {
      s.textContent = old.textContent;
      document.body.appendChild(s);
      runScriptsInOrder(scripts, i + 1, done);
    }
  }

  // Only the <body> gets swapped on a soft navigation, so any stylesheet
  // the destination page needs and this one doesn't have yet (pages.css,
  // settings.css, ...) has to be pulled into <head> first, otherwise the
  // swapped-in page renders unstyled. Resolves once they've loaded so the
  // swap never shows a flash of unstyled content.
  function ensureStylesheets(doc) {
    var wanted = Array.prototype.slice.call(doc.querySelectorAll('link[rel="stylesheet"]'));
    var have = Array.prototype.slice.call(document.querySelectorAll('link[rel="stylesheet"]'))
      .map(function (l) { return l.getAttribute('href'); });
    var pending = [];

    wanted.forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href || have.indexOf(href) !== -1) return;
      have.push(href);
      var el = document.createElement('link');
      el.rel = 'stylesheet';
      el.href = href;
      pending.push(new Promise(function (resolve) {
        var done = false;
        function finish() { if (!done) { done = true; resolve(); } }
        el.onload = finish;
        el.onerror = finish;
        setTimeout(finish, 800); // never block the navigation on a slow sheet
      }));
      document.head.appendChild(el);
    });

    // A handful of pages keep a small page-specific <style> block in their
    // own <head> instead of a separate stylesheet (e.g. /purchases).
    // That block lives in the <head> we never touch on a soft nav, so
    // without this it silently vanishes until a hard refresh brings the
    // whole document back. Copy any block this page doesn't already have.
    var haveStyle = Array.prototype.slice.call(document.querySelectorAll('style[data-ksb-style]'))
      .map(function (s) { return s.textContent; });
    Array.prototype.slice.call(doc.querySelectorAll('style')).forEach(function (style) {
      var css = style.textContent || '';
      if (!css.trim() || haveStyle.indexOf(css) !== -1) return;
      haveStyle.push(css);
      var el = document.createElement('style');
      el.setAttribute('data-ksb-style', '1');
      el.textContent = css;
      document.head.appendChild(el);
    });

    return pending.length ? Promise.all(pending) : Promise.resolve();
  }

  function swapTo(url, pushHistory) {
    fetch(url, { credentials: 'same-origin' })
      .then(function (res) { return res.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var newBody = doc.body;
        if (!newBody) { window.location.href = url; return; }

        return ensureStylesheets(doc).then(function () { return { doc: doc, newBody: newBody }; });
      })
      .then(function (parsed) {
        if (!parsed) return;
        var doc = parsed.doc;
        var newBody = parsed.newBody;

        document.title = doc.title || document.title;

        // Pull out this new page's own scripts before wiping the body
        // (querySelectorAll on newBody still works after we detach it).
        var scripts = Array.prototype.slice.call(newBody.querySelectorAll('script'));

        // Replace content
        document.body.innerHTML = newBody.innerHTML;
        document.body.className = newBody.className;

        // Update the URL BEFORE rebuilding the sidebar, so the active-link
        // detection (which reads window.location) reflects the new page.
        if (pushHistory !== false) {
          window.history.pushState({ ksbNav: true }, '', url);
        }

        // Re-attach the sidebar (body content, and its classes, were
        // fully replaced, so re-apply the ksb-has-rail/expanded state too).
        ensureSidebar();
        ensureLegalFooter();

        window.scrollTo(0, 0);

        runScriptsInOrder(scripts, 0, function () { /* done */ });
      })
      .catch(function () {
        window.location.href = url; // fall back to a real navigation on any failure
      });
  }
  window.kojohSoftNav = swapTo;

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-ksb-link]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    e.preventDefault();

    var rail = document.getElementById('ksbRail');
    var wasExpanded = !!(rail && rail.classList.contains('expanded'));
    var isMobile = !!(window.matchMedia && window.matchMedia('(max-width: 720px)').matches);

    if (a.classList.contains('ksb-wordmark')) {
      // The KOJOH wordmark goes home and closes the panel straight away.
      collapse();
    } else if (isMobile) {
      // On mobile the rail is an overlay drawer, so close it after a nav pick.
      collapse();
    } else if (wasExpanded) {
      // On desktop it stays open until the pointer moves onto the page.
      autoCloseArmed = true;
    }

    if (href === currentFile()) return;
    swapTo(href, true);
  });

  window.addEventListener('popstate', function () {
    swapTo((window.location.pathname || '/') + window.location.search, false);
  });

  // ---------- Ready helper other page scripts can use so their init logic
  // re-runs correctly after a soft-navigation swap (DOMContentLoaded only
  // fires once per real page load). ----------
  window.kReady = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };

  window.kReady(ensureSidebar);

  // Floating Instagram and LinkedIn buttons (bottom right).
  // Seasonal sale strip and sale prices (does nothing outside the sale dates).
  if (!document.getElementById('kTrafficJs')) { var tj = document.createElement('script'); tj.id = 'kTrafficJs'; tj.src = '/traffic.js'; tj.defer = true; document.head.appendChild(tj); }
  if (!document.getElementById('kSaleJs')) { var sl = document.createElement('script'); sl.id = 'kSaleJs'; sl.src = '/sale.js'; sl.defer = true; document.head.appendChild(sl); }
  if (!document.getElementById('kSocialJs')) { var sj = document.createElement('script'); sj.id = 'kSocialJs'; sj.src = '/social-float.js'; sj.defer = true; document.head.appendChild(sj); }

  // ---------- Legal footer on every page (payment gateways look for these links) ----------
  function ensureLegalFooter() {
    if (document.getElementById('kLegalFoot')) return;
    if (!document.getElementById('kLegalFootCss')) {
      var st = document.createElement('style');
      st.id = 'kLegalFootCss';
      st.textContent = '.k-legal-foot{max-width:52rem;margin:2rem auto 1.5rem;padding:1.25rem 1.5rem 0;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:.4rem 1.1rem;align-items:center;font-size:.78rem;color:var(--muted)}'
        + '.k-legal-foot a{color:var(--muted);text-decoration:none}.k-legal-foot a:hover{color:var(--text);text-decoration:underline}.k-legal-foot .c{margin-right:auto}';
      document.head.appendChild(st);
    }
    var f = document.createElement('footer');
    f.id = 'kLegalFoot';
    f.className = 'k-legal-foot';
    f.innerHTML = '<span class="c">&copy; ' + new Date().getFullYear() + ' KOJOH</span>'
      + '<a href="/projects">Projects</a><a href="/datasets">Datasets</a><a href="/skills">Practice questions</a><a href="/data-analyst-project-ideas">Project ideas</a><a href="/sql-project-ideas">SQL projects</a><a href="/free">Free projects</a><a href="/blog">Blog</a><a href="/creators">Creators</a><a href="/pricing">Pricing</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a>'
      + '<a href="/refund">Refunds</a><a href="/shipping">Delivery</a><a href="/contact">Contact</a>';
    document.body.appendChild(f);
  }
  window.kReady(ensureLegalFooter);

  // ---------- Creator credit on project pages: live learner count (shown from 25 up) ----------
  function fillLearners() {
    var el = document.querySelector('[data-kj-learners]'); if (!el) return;
    var tries = 0;
    (function go() {
      if (!window.kojohSupa || !window.supabase) { if (++tries < 40) setTimeout(go, 250); return; }
      window.kojohSupa().rpc('dataset_learners', { p_slug: el.getAttribute('data-kj-learners') }).then(function (r) {
        var n = r && r.data;
        if (typeof n === 'number' && n >= 25) { el.textContent = n.toLocaleString('en-IN') + ' learners'; el.hidden = false; }
      });
    })();
  }
  window.kReady(fillLearners);
})();
