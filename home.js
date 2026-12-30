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

  // ---- "66 projects, 13 free" from the live list ----
  var facts = $('hmFacts'), S = window.kojohSupa && window.SUPABASE_URL && window.supabase ? window.kojohSupa() : null;
  if (facts && S) S.from('datasets').select('is_free').then(function(r){
    var d = (r && r.data) || []; if (!d.length) return;
    var free = d.filter(function(x){ return x.is_free; }).length;
    facts.innerHTML = '<li><b>' + d.length + '</b>projects</li><li><b>' + free + '</b>free to start</li><li><b>4</b>tools: SQL, Python, Excel, Power BI</li>';
    facts.hidden = false;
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
