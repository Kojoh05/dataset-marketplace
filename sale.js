// KOJOH Christmas / New Year sale: 50% off every paid project, 22 December 2026 to 1 January 2027 (IST).
// The real price cut lives in the database (datasets.price is halved and put back on
// 2 January by a scheduled job). This file only does the visible parts:
//   1. a festive strip at the top of every page with a countdown,
//   2. the half price on the static project pages, which have their prices written in.
// After the end time it does nothing, so it can stay in the code.
(function () {
  var SALE = {
    id: 'christmas-2026',   // same sale, shown as the New Year sale from 30 Dec
    start: Date.parse('2026-12-22T00:00:00+05:30'),
    end: Date.parse('2027-01-01T23:59:59+05:30'),
    pct: 50,
    href: '/new-year'
  };
  // Same rounding as the database: half, rounded up, and a price ending in 0 becomes 9 (99 -> 49, 149 -> 75, 249 -> 125).
  function half(p) { var n = Math.ceil(Number(p) / 2); if (n % 10 === 0) n -= 1; return n; }
  function active() { var t = Date.now(); return t >= SALE.start && t <= SALE.end; }
  window.kojohSale = { info: SALE, active: active, half: half };

  // Prices written into the static pages are in rupees. Outside India they are shown in dollars.
  var R = window.kojohRegion || { india: true };
  function toDollars() {
    if (R.india) return;
    var S = '(?:\u20B9|&#8377;)\\s?([\\d,]+)', n = function (x) { return R.fmt(x.replace(/,/g, '')); };
    var any = new RegExp(S, 'g');
    function each(sel, fn) { document.querySelectorAll(sel).forEach(function (el) { if (el.hasAttribute('data-usd')) return; el.setAttribute('data-usd', '1'); var a = el.innerHTML, b = fn(a, el); if (a !== b) el.innerHTML = b; }); }
    each('.pj-price, .pj-card-top, .pj-rel li > span, .pj-idea-meta, .tier, .page-wrap .page-lead p, .price-usd', function (h) { return h.replace(any, function (m, x) { return n(x); }); });
    each('.pj-facts dd', function (h, el) { var t = el.previousElementSibling; return t && t.textContent === 'Price' ? h.replace(any, function (m, x) { return n(x); }) : h; });
    each('.pj-lead, .pj-faq p', function (h) {
      return h.replace(new RegExp('paid \\(' + S + '\\)', 'g'), function (m, x) { return 'paid (' + n(x) + ')'; })
        .replace(new RegExp('^' + S + ', a one-time payment by UPI, card or netbanking'), function (m, x) { return n(x) + ', a one-time payment by card'; });
    });
  }
  if (!active()) {
    if (!R.india) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', toDollars); else toDollars();
      try { new MutationObserver(toDollars).observe(document.body, { childList: true }); } catch (e) {}
    }
    return;
  }

  function css() {
    if (document.getElementById('kSaleCss')) return;
    var st = document.createElement('style');
    st.id = 'kSaleCss';
    st.textContent =
      '.k-sale{position:relative;z-index:5;display:flex;align-items:center;justify-content:center;gap:.7rem;flex-wrap:wrap;' +
      'padding:.6rem 2.8rem .6rem 1rem;background:#14532D;color:#fff;font:600 .875rem/1.35 "IBM Plex Sans",system-ui,sans-serif;text-align:center}' +
      '.k-sale a.k-sale-go{color:#14532D;background:#F3B63A;padding:.3rem .8rem;border-radius:999px;text-decoration:none;font-weight:700;white-space:nowrap}' +
      '.k-sale a.k-sale-go:hover{background:#ffd36b}' +
      '.k-sale-pill{font-family:"Space Grotesk",sans-serif;font-weight:700;letter-spacing:.02em}' +
      '.k-sale-time{font-family:"Space Mono",ui-monospace,monospace;font-weight:400;opacity:.9;white-space:nowrap}' +
      '.k-sale-tree{display:inline-block;width:18px;height:20px;flex:none}' +
      '.k-sale-x{position:absolute;right:.6rem;top:50%;transform:translateY(-50%);background:none;border:0;color:#fff;opacity:.75;font-size:1.25rem;cursor:pointer;padding:.2rem .4rem;line-height:1}' +
      '.k-sale-x:hover{opacity:1}' +
      '@media (max-width:720px){.k-sale{padding-left:3.6rem;font-size:.8125rem;gap:.45rem}.k-sale-tree{display:none}}' +
      '@media print{.k-sale{display:none}}' +
      '.k-sale-tag{display:inline-block;margin-left:.4rem;font-size:.72rem;font-weight:700;padding:.2rem .55rem;border-radius:999px;background:#14532D;color:#fff;vertical-align:middle}' +
      '.k-sale-was{font-weight:500;margin-right:.15rem}' +
      '.k-sale-old,.pj-price s.k-sale-old{color:#777 !important;opacity:1 !important}' +
      '.k-sale-new{color:#F3B63A !important;font-weight:700}' +
      'html[data-theme="dark"] .k-sale-old{color:#9A9A9A !important}html[data-theme="dark"] .k-sale-new{color:#F3B63A !important}';
    (document.head || document.documentElement).appendChild(st);
  }

  // A small pixel tree, drawn in squares like the KOJOH corner.
  var TREE = '<svg class="k-sale-tree" viewBox="0 0 9 10" shape-rendering="crispEdges" aria-hidden="true">' +
    '<rect x="4" y="0" width="1" height="1" fill="#F3B63A"/>' +
    '<rect x="3" y="1" width="3" height="1" fill="#4ADE80"/><rect x="2" y="2" width="5" height="1" fill="#22C55E"/>' +
    '<rect x="3" y="3" width="3" height="1" fill="#4ADE80"/><rect x="1" y="4" width="7" height="1" fill="#22C55E"/>' +
    '<rect x="2" y="5" width="5" height="1" fill="#4ADE80"/><rect x="0" y="6" width="9" height="1" fill="#22C55E"/>' +
    '<rect x="2" y="4" width="1" height="1" fill="#EF4444"/><rect x="6" y="6" width="1" height="1" fill="#F3B63A"/><rect x="4" y="2" width="1" height="1" fill="#EF4444"/>' +
    '<rect x="4" y="7" width="1" height="2" fill="#A16207"/></svg>';

  function left() {
    var s = Math.max(0, Math.floor((SALE.end - Date.now()) / 1000));
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    return d > 0 ? d + 'd ' + h + 'h ' + m + 'm' : h + 'h ' + m + 'm ' + (s % 60) + 's';
  }
  function dismissed() { try { return sessionStorage.getItem('kSaleHide') === SALE.id; } catch (e) { return false; } }

  function strip() {
    if (!document.body || document.getElementById('kSale') || dismissed()) return;
    if (/^\/(christmas|new-year)\/?$/.test(location.pathname)) return; // the sale page has its own header
    var bar = document.createElement('div');
    bar.className = 'k-sale'; bar.id = 'kSale'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Christmas sale');
    bar.innerHTML = TREE + '<span><span class="k-sale-pill">Christmas sale: every project at half price.</span> ' +
      '<span class="k-sale-time">Ends in <span data-sale-left>' + left() + '</span></span></span>' +
      '<a class="k-sale-go" href="' + SALE.href + '">See the sale &rarr;</a>' +
      '<button class="k-sale-x" type="button" aria-label="Hide the sale banner">&times;</button>';
    bar.querySelector('.k-sale-x').addEventListener('click', function () {
      try { sessionStorage.setItem('kSaleHide', SALE.id); } catch (e) {}
      bar.remove();
    });
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function money(n) { return R.fmt(n); }
  function saleMoney(n) { return R.india ? R.fmt(half(n)) : R.dollars(R.usd(n) * (100 - SALE.pct) / 100); }
  function num(s) { var m = /([\d,]+)/.exec(String(s || '')); return m ? Number(m[1].replace(/,/g, '')) : 0; }

  // Static project pages and lists have prices written into the HTML.
  function prices() {
    document.querySelectorAll('.pj-price:not([data-sale])').forEach(function (el) {
      el.setAttribute('data-sale', '1');
      var s = el.querySelector('s'), mrp = s ? num(s.textContent) : 0;
      var offer = num(s ? el.textContent.replace(s.textContent, '') : el.textContent);
      if (!offer) return;
      var was = offer;
      el.innerHTML = '<s class="k-sale-old">' + money(was) + '</s> <span class="k-sale-new">' + saleMoney(was) + '</span>';
      var off = el.parentNode && el.parentNode.querySelector('.pj-off');
      if (off) off.textContent = SALE.pct + '% off';
      if (off && !off.nextElementSibling?.classList.contains('k-sale-tag')) off.insertAdjacentHTML('afterend', '<span class="k-sale-tag">New Year price</span>');
    });
    document.querySelectorAll('.pj-card-top:not([data-sale]), .pj-rel li > span:not([data-sale])').forEach(function (el) {
      el.setAttribute('data-sale', '1');
      el.innerHTML = el.innerHTML.replace(/(₹|&#8377;)\s?([\d,]+)/, function (all, sym, n) {
        var v = Number(n.replace(/,/g, ''));
        return v > 0 ? '<s class="k-sale-was k-sale-old">' + money(v) + '</s> <span class="k-sale-new">' + saleMoney(v) + '</span>' : all;
      });
    });
  }

  // The strip at the top was dropped: the sale now shows inside the home page notch (index.html).
  function ensure() { css(); prices(); toDollars(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensure); else ensure();
  try {
    // Soft navigation replaces the body's content, so put the strip and prices back after each swap.
    new MutationObserver(function () {
      if (document.querySelector('.pj-price:not([data-sale]), .pj-card-top:not([data-sale]), .pj-rel li > span:not([data-sale])') || (!R.india && document.querySelector('.tier:not([data-usd])'))) ensure();
    }).observe(document.body, { childList: true });
  } catch (e) {}
  setInterval(function () {
    if (!active()) { var b = document.getElementById('kSale'); if (b) b.remove(); return; }
    var t = document.querySelector('[data-sale-left]'); if (t) t.textContent = left();
  }, 1000);
})();
