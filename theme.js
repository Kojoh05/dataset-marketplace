// === KOJOH THEME ===
// One source of truth for light/dark, shared by every page.
//
// This file must be loaded in <head>, before anything renders: it puts
// data-theme on <html> so the CSS variables are already correct on the
// first paint (no white flash for dark-mode users on page load).
//
// The attribute lives on <html>, not <body>, on purpose. Soft navigation
// replaces the whole body, so a theme stored there would be lost on every
// page change; on <html> it simply survives.

(function () {
  var KEY = 'kojoh-theme';

  function read() {
    var t = null;
    try { t = localStorage.getItem(KEY); } catch (e) {}
    return (t === 'dark' || t === 'light') ? t : 'light';
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    // Legacy safety: if a page still carries its own body attribute, keep
    // it in step rather than letting it fight the root.
    if (document.body && document.body.hasAttribute('data-theme')) {
      document.body.setAttribute('data-theme', theme);
    }
  }

  apply(read());

  window.kojohGetTheme = read;

  window.kojohSetTheme = function (theme) {
    if (theme !== 'dark' && theme !== 'light') theme = 'light';
    apply(theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    return theme;
  };

  window.kojohToggleTheme = function () {
    return window.kojohSetTheme(read() === 'dark' ? 'light' : 'dark');
  };

  // Another tab (or the settings page in a second window) changing the
  // theme should be reflected here too.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) apply(read());
  });
})();

// === KOJOH REGION ===
// India sees rupees. Everyone else sees dollars and the Global data projects first.
// Scale: Rs 49 = $5, and up in the same steps (99 = $10, 149 = $15, 249 = $25, 499 = $50).
// The server (create-order) works out the currency and the amount again, so this only decides what is shown.
(function () {
  var KEY = 'kojoh-country', TEST = 'kojoh-country-test';
  function get(st, k) { try { return st.getItem(k) || ''; } catch (e) { return ''; } }
  function put(st, k, v) { try { st.setItem(k, v); } catch (e) {} }
  var q = /[?&]country=([a-z]{2})\b/i.exec(location.search);          // ?country=US previews the page for that country in this tab
  if (q) put(sessionStorage, TEST, q[1].toUpperCase());
  var test = get(sessionStorage, TEST), tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var guess = !tz || /^(Asia\/(Kolkata|Calcutta)|UTC|Etc\/.*)$/.test(tz) ? 'IN' : 'XX';
  var country = test || get(localStorage, KEY) || guess;
  var GLOBAL = ['price-rise-saas-mrr', 'empty-chairs-clinic-no-shows', 'cold-fries-food-delivery', 'basket-case-uk-supermarket-sales', 'flat-pack-us-furniture-ecommerce'];

  function usd(inr) { inr = Number(inr) || 0; return inr > 0 ? Math.max(1, Math.round((inr + 1) / 10)) : 0; }
  // Dollar price of a project. During a sale the dollar price drops by the same share as the rupee price.
  function usdOf(d) {
    var p = Number(d && d.price) || 0, pre = Number(d && d.meta && d.meta.pre_sale_price) || 0;
    return pre > p && p > 0 ? usd(pre) * Math.round(p / pre * 20) / 20 : usd(p);
  }
  function dollars(n) { n = Math.round(n * 100) / 100; return '$' + (n % 1 ? n.toFixed(2) : n.toLocaleString('en-US')); }
  function rupees(n) { return '\u20B9' + Math.round(n).toLocaleString('en-IN'); }
  var R = window.kojohRegion = {
    country: country, india: country === 'IN', usd: usd, usdOf: usdOf, dollars: dollars, rupees: rupees,
    fmt: function (inr) { return R.india ? rupees(inr) : dollars(usd(inr)); },
    price: function (d, pct) {                                       // pct: extra % off (Practice pass members)
      if (R.india) return rupees(pct ? Math.max(1, Math.round(d.price * (100 - pct) / 100)) : d.price);
      return dollars(usdOf(d) * (100 - (pct || 0)) / 100);
    },
    isGlobal: function (d) { return !!d && !d.is_free && ((d.meta || {}).global === true || GLOBAL.indexOf(d.slug) !== -1); },
    first: function (list) {                                         // outside India: Global data first, the rest in the same order
      if (R.india) return list;
      return list.filter(R.isGlobal).concat(list.filter(function (d) { return !R.isGlobal(d); }));
    }
  };
  document.documentElement.setAttribute('data-region', R.india ? 'in' : 'world');

  // The time zone gives an instant answer. The connection's country confirms it once per visit.
  if (!test && !get(sessionStorage, 'kojoh-geo') && !/^(localhost|127\.)/.test(location.hostname) && window.fetch) {
    var t0 = Date.now();
    fetch('/api/geo', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !/^[A-Z]{2}$/.test(j.country || '')) return;
      put(sessionStorage, 'kojoh-geo', '1'); put(localStorage, KEY, j.country);
      // Wrong guess: load the page again with the right prices, but never under someone who is already using it.
      if ((j.country === 'IN') !== R.india && get(localStorage, KEY) === j.country && Date.now() - t0 < 4000 && !/^\/(auth|settings|challenge)/.test(location.pathname)) location.reload();
    }).catch(function () {});
  }
})();
