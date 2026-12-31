// Visitor counts for Admin > Traffic. Loaded by nav.js on every page.
// Sends counts only. The visit id is random, lives in this tab and is gone when the tab closes.
(function () {
  if (window.kojohTrack) return;
  var HOST = /(^|\.)kojohhi\.com$/.test(location.hostname);
  var BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp\/|embedly|monitor|curl|python/i;
  // Not counted: other addresses (local and Vercel previews), bots, and this browser if it is signed in to the admin.
  function mine() { try { return !!localStorage.getItem('kojoh-admin-auth') || localStorage.getItem('kojoh-nocount') === '1'; } catch (e) { return false; } }
  var off = !HOST || navigator.webdriver || BOT.test(navigator.userAgent) || mine();

  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function set(k, v) { mem[k] = v; try { sessionStorage.setItem(k, v); } catch (e) {} }
  var mem = {}, cfg = null, last = '';

  function sid() {
    var s = get('kv_id');
    if (!s) {
      var a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
      s = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      set('kv_id', s);
    }
    return s;
  }
  function ready() {
    if (window.SUPABASE_URL && window.SUPABASE_ANON_KEY) return Promise.resolve(true);
    return cfg = cfg || new Promise(function (ok) {
      var s = document.createElement('script'); s.src = '/supabase-config.js';
      s.onload = function () { ok(!!(window.SUPABASE_URL && window.SUPABASE_ANON_KEY)); }; s.onerror = function () { ok(false); };
      document.head.appendChild(s);
    });
  }
  function send(body) {
    if (off) return;
    ready().then(function (ok) {
      if (!ok) return;
      body.p_sid = sid();
      fetch(window.SUPABASE_URL + '/rest/v1/rpc/track', { method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', apikey: window.SUPABASE_ANON_KEY }, body: JSON.stringify(body) }).catch(function () {});
    });
  }

  var KNOWN = [[/(^|\.)google\./, 'Google'], [/(^|\.)bing\./, 'Bing'], [/copilot\.(microsoft|cloud)/, 'Copilot'], [/duckduckgo/, 'DuckDuckGo'], [/linkedin|lnkd\.in/, 'LinkedIn'], [/kaggle/, 'Kaggle'],
    [/whatsapp|wa\.me/, 'WhatsApp'], [/instagram/, 'Instagram'], [/facebook|fb\.com/, 'Facebook'], [/youtube|youtu\.be/, 'YouTube'], [/^t\.co$|twitter|(^|\.)x\.com/, 'X'],
    [/reddit/, 'Reddit'], [/github/, 'GitHub'], [/chatgpt|openai/, 'ChatGPT'], [/perplexity/, 'Perplexity'], [/claude\.ai/, 'Claude'], [/gemini/, 'Gemini'], [/medium\.com/, 'Medium'], [/telegram|^t\.me$/, 'Telegram']];
  function name(s) { s = String(s).toLowerCase(); for (var i = 0; i < KNOWN.length; i++) if (KNOWN[i][0].test(s)) return KNOWN[i][1]; return ''; }
  function source() {
    var s = get('kv_src'); if (s) return s;
    var utm = new URLSearchParams(location.search).get('utm_source'), host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (utm) s = name(utm) || utm.replace(/[^A-Za-z0-9 ._-]/g, '').slice(0, 30) || 'Other';
    else if (!host || /(^|\.)kojohhi\.com$/.test(host)) s = 'Direct';
    else s = name(host) || host.replace(/^www\./, '').slice(0, 40);
    set('kv_src', s); return s;
  }
  function device() {
    var u = navigator.userAgent;
    if (/iPad|Tablet/i.test(u) || (/Android/i.test(u) && !/Mobile/i.test(u)) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'Tablet';
    return /Mobi|iPhone|Android/i.test(u) ? 'Phone' : 'Computer';
  }
  function path() {
    var p = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/', slug = new URLSearchParams(location.search).get('slug');
    if (slug && /^\/(dataset|folder|challenge)$/.test(p)) p += '/' + slug.replace(/[^a-z0-9-]/gi, '');
    return p.toLowerCase();
  }
  function view() {
    var p = path(); if (p === last || document.visibilityState === 'hidden') return;
    last = p; send({ p_kind: 'view', p_path: p, p_src: source(), p_dev: device() });
    // A paid project's public page is the first step to buying.
    var chip = document.querySelector('.pj-chips .k-chip-brand');
    if (/^\/projects\/./.test(p) && chip && /paid/i.test(chip.textContent)) window.kojohTrack('project');
  }
  // Each step counts once per visit, so the numbers read as "how many visits got this far".
  window.kojohTrack = function (step) {
    if (get('kv_s_' + step)) return;
    set('kv_s_' + step, '1'); send({ p_kind: 'step', p_path: step });
  };

  setTimeout(view, 1200);                                            // skips people (and scripts) that leave at once
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') view(); });
  var lastUrl = location.href;
  setInterval(function () { if (location.href !== lastUrl) { lastUrl = location.href; setTimeout(view, 700); } }, 800);   // pages also change without a reload
  setInterval(function () { if (document.visibilityState === 'visible' && last) send({ p_kind: 'ping' }); }, 60000);
})();
