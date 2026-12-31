// KOJOH home hero, profile panel theme switch and the profile card on settings.
// nav.js re-runs this file on every soft navigation, so each run stops the one before it.
(function(){
  if (window.__kojohHomeStop) window.__kojohHomeStop();
  var $ = function(id){ return document.getElementById(id); };

  // ---- Theme switch in the profile panel ----
  function mark(){ var b = $('pfTheme'); if (b) b.setAttribute('aria-pressed', String(document.documentElement.getAttribute('data-theme') === 'dark')); }
  window.pfToggleTheme = function(){ if (window.kojohToggleTheme) window.kojohToggleTheme(); mark(); };
  mark();

  // ---- Data in orbit around the KOJOH planet ----
  var svg = $('hmOrbit');
  if (svg) {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var back = $('hmBack'), front = $('hmFront'), pupils = $('hmPupils'), NS = 'http://www.w3.org/2000/svg';
    var items = ['hmTable', 'hmChart', 'hmCoin', 'hmMedal'].map(function(id, i){
      var u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#' + id); u.setAttribute('class', 'hm-item'); front.appendChild(u);
      return { el: u, a: i * Math.PI / 2 };
    });
    var tilt = -14 * Math.PI / 180, look = { x: 0, y: 0 }, want = { x: 0, y: 0 }, mouseAt = 0;
    var draw = function(t){
      var lead = null;
      items.forEach(function(it){
        var a = it.a + t, x = Math.cos(a) * 194, y = Math.sin(a) * 78, d = Math.sin(a);
        var X = 230 + x * Math.cos(tilt) - y * Math.sin(tilt), Y = 205 + x * Math.sin(tilt) + y * Math.cos(tilt);
        var home = d < 0 ? back : front; if (it.el.parentNode !== home) home.appendChild(it.el);
        it.el.setAttribute('transform', 'translate(' + X.toFixed(1) + ' ' + Y.toFixed(1) + ') scale(' + (0.92 + d * 0.2).toFixed(3) + ')');
        if (!lead || d > lead.d) lead = { d: d, x: X, y: Y };
      });
      return lead;
    };
    var aim = function(dx, dy){ var l = Math.hypot(dx, dy) || 1, m = Math.min(9, l / 14); want.x = dx / l * m; want.y = dy / l * m; };
    draw(0.7);
    if (!still) {
      var raf = 0, t = 0.7, last = 0, seen = true;
      var frame = function(now){
        raf = 0; if (!document.contains(svg)) return stop();
        var dt = Math.min(50, now - (last || now)); last = now; t += dt * 0.00032;
        var lead = draw(t); if (now - mouseAt > 2500) aim(lead.x - 230, lead.y - 198);
        look.x += (want.x - look.x) * 0.08; look.y += (want.y - look.y) * 0.08;
        pupils.setAttribute('transform', 'translate(' + look.x.toFixed(2) + ' ' + look.y.toFixed(2) + ')');
        play();
      };
      var play = function(){ if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); };
      var move = function(e){ var r = svg.getBoundingClientRect(); if (!r.width) return; mouseAt = performance.now(); aim(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
      var vis = function(){ last = 0; play(); };
      // Not drawn while the hero is off screen, on phones or in a hidden tab.
      var io = new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; last = 0; play(); }); io.observe(svg);
      window.addEventListener('pointermove', move, { passive: true }); document.addEventListener('visibilitychange', vis);
      var stop = function(){ cancelAnimationFrame(raf); raf = 0; seen = false; io.disconnect(); window.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', vis); window.__kojohHomeStop = null; };
      window.__kojohHomeStop = stop;
    }
  }

  // ---- New Year countdown, in the notch and under the top bar on phones ----
  // Midnight is the visitor's own midnight: new Date(year, 0, 1) uses the time zone of their device.
  // After it, the same clock counts down to the end of the sale (one moment for everyone).
  var clocks = document.querySelectorAll('[data-ny]');
  if (clocks.length) {
    if (window.__kojohNy) clearInterval(window.__kojohNy);
    var two = function(n){ return String(n).padStart(2, '0'); };
    var tickNy = function(){
      if (!document.contains(clocks[0])) { clearInterval(window.__kojohNy); return; }
      var now = new Date(), end = 0, label = '';
      if (now.getMonth() === 11 && now.getDate() >= 20) { end = new Date(now.getFullYear() + 1, 0, 1).getTime(); label = (now.getFullYear() + 1) + ' starts in'; }
      else if (window.kojohSale && window.kojohSale.active()) { end = window.kojohSale.info.end; label = 'Happy ' + now.getFullYear() + '! Sale ends in'; }
      var s = Math.floor((end - now.getTime()) / 1000), show = end > 0 && s >= 0;
      var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      clocks.forEach(function(el){
        if (el.hidden === show) { el.hidden = !show; if (el.parentNode.classList.contains('nv-tick')) el.parentNode.classList.toggle('has-ny', show); }
        if (!show) return;
        if (el.getAttribute('data-ny') !== label) {
          el.setAttribute('data-ny', label); el.setAttribute('role', 'timer'); el.setAttribute('aria-label', label);
          el.innerHTML = '<span class="ny-l">' + label + '</span>' + ['Days', 'Hours', 'Mins', 'Secs'].map(function(x){ return '<span class="ny-b"><b></b><small>' + x + '</small></span>'; }).join('');
        }
        el.querySelectorAll('b').forEach(function(b, i){ var t = two(v[i]); if (b.textContent !== t) b.textContent = t; });
      });
    };
    tickNy(); window.__kojohNy = setInterval(tickNy, 1000);
  }

  // ---- Outside India: the Global data folder and projects come first ----
  var RG = window.kojohRegion;
  if (RG && !RG.india) {
    var gf = document.querySelector('.fd-global'), jf = $('jobFolders');
    if (gf && jf) jf.insertBefore(gf, jf.firstElementChild);
  }

  // ---- "66 projects, 13 free" from the live list ----
  var facts = $('hmFacts'), S = window.kojohSupa && window.SUPABASE_URL && window.supabase ? window.kojohSupa() : null;
  if (facts && S) S.from('datasets').select('id, slug, title, short_description, price, is_free, meta, difficulty, created_at, art_boy_url, art_girl_url').then(function(r){
    var d = (r && r.data) || []; if (!d.length) return;
    var free = d.filter(function(x){ return x.is_free; }).length;
    facts.innerHTML = '<li><b>' + d.length + '</b>projects</li><li><b>' + free + '</b>free to start</li><li><b>4</b>tools: SQL, Python, Excel, Power BI</li>';
    facts.hidden = false;
    var box = $('hmGlobal'), g = RG && !RG.india ? d.filter(RG.isGlobal) : []; if (!box || !g.length) return;
    g.sort(function(a, b){ return new Date(b.created_at || 0) - new Date(a.created_at || 0); });
    var E = window.kojohEsc;
    box.innerHTML = '<div class="hm-head"><div><h2 class="section-title">Global data projects</h2><p class="page-sub">Businesses in the US, UK, Europe and beyond, in dollars, pounds and euros.</p></div>'
      + '<a class="k-btn" href="/folder?slug=global-data">See all ' + g.length + '</a></div><div class="hm-free">'
      + g.slice(0, 6).map(function(x){
        return '<a class="hm-fcard" href="/dataset?slug=' + encodeURIComponent(x.slug) + '"><img src="/assets/art/thumb/g-' + E(x.slug) + '.webp" alt="" width="220" height="190" loading="lazy" onerror="this.src=\'/assets/art/thumb/gl1.webp\'">'
          + '<span><b>' + E(x.title.split(':')[0]) + '</b><span>' + E(x.title.split(':').slice(1).join(':').trim()) + '</span><small>' + window.kojohMoney(x) + '</small></span></a>';
      }).join('') + '</div>';
    box.hidden = false;
  }, function(){});

  // ---- Settings: the same profile card ----
  var name = $('stName');
  if (name && S) {
    S.auth.getSession().then(function(r){
      var u = r.data && r.data.session && r.data.session.user; if (!u) return;
      S.from('profiles').select('*').eq('id', u.id).maybeSingle().then(function(p){
        var d = (p && p.data) || {};
        name.textContent = [d.first_name, d.last_name].filter(Boolean).join(' ') || d.username || 'Your profile';
        $('stHandle').textContent = d.username ? '@' + d.username : '';
      });
    });
    // The photo is already drawn in the form below, so copy it whenever it changes.
    var src = $('photoFace'), dst = $('stFace');
    if (src && dst) { var copy = function(){ dst.innerHTML = src.innerHTML; }; copy(); new MutationObserver(copy).observe(src, { childList: true, subtree: true, characterData: true }); }
    if (window.kojohMyStats) window.kojohMyStats().then(function(st){ if (!st) return; $('stProjects').textContent = st.projects; $('stCerts').textContent = st.certs; $('stPoints').textContent = st.points; });
  }
})();
