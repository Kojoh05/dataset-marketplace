// KOJOH build step: writes the keywords from Admin -> SEO keywords into the static pages.
// Runs on every Vercel deploy (see vercel.json "buildCommand"). It only edits the build copy,
// never the repo, and it never fails the deploy: if anything goes wrong the pages ship unchanged.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MAX_SHOWN = 12;
// Offers are not searches, so they stay in the keyword tags and out of the visible "people also search for" lists.
const PROMO = /sale is live|^free certificate$|^top (data|datasets)/i;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const uniq = arr => { const seen = new Set(); return arr.filter(k => { const l = String(k).toLowerCase().trim(); if (!l || seen.has(l)) return false; seen.add(l); return true; }); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function cfg() {
  const src = fs.readFileSync(path.join(ROOT, 'supabase-config.js'), 'utf8');
  const url = (src.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0];
  const key = (src.match(/eyJ[A-Za-z0-9._-]+/) || src.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0];
  if (!url || !key) throw new Error('supabase config not found');
  return { url, key };
}

async function get(c, q) {
  const r = await fetch(`${c.url}/rest/v1/${q}`, { headers: { apikey: c.key, Authorization: `Bearer ${c.key}` } });
  if (!r.ok) throw new Error(`${q}: ${r.status} ${await r.text()}`);
  return r.json();
}

function setMetaKeywords(html, kws) {
  const tag = `<meta name="keywords" content="${esc(kws.join(', '))}">`;
  if (/<meta name="keywords"[^>]*>/.test(html)) return html.replace(/<meta name="keywords"[^>]*>/, tag);
  return html.replace(/(<meta name="description"[^>]*>)/, `$1\n${tag}`);
}

function editLd(html, fn) {
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (m, body) => {
    try {
      const data = JSON.parse(body.replace(/<\\\//g, '</'));
      (Array.isArray(data) ? data : [data]).forEach(fn);
      return `<script type="application/ld+json">${JSON.stringify(data).replace(/<\//g, '<\\/')}</script>`;
    } catch (e) { return m; }
  });
}

function chips(kws, cls, style) {
  return kws.filter(k => !PROMO.test(k)).slice(0, MAX_SHOWN).map(k => `<span class="${cls}"${style ? ` style="${style}"` : ''}>${esc(k)}</span>`).join('');
}

function projectPage(html, kws, primary) {
  // 1. Title: the page <title> is the dataset name (set in the page). Keywords no longer rewrite it.
  // 2. meta keywords + Dataset schema keywords
  html = setMetaKeywords(html, kws);
  html = editLd(html, o => { if (o && o['@type'] === 'Dataset') o.keywords = uniq([...kws, ...(o.keywords || [])]); });
  // a block written into the page by hand gives way to the one built from Admin
  html = html.replace(/<!--kw--><section[\s\S]*?<\/section>\n?/, '');
  // 3. visible "people also search for" block
  const block = `<!--kw--><section class="pj-sec"><h2>People also search for this project as</h2><div class="pj-chips">${chips(kws, 'k-chip')}</div></section>\n`;
  const anchor = '<section class="pj-sec"><h2>More projects</h2>';
  html = html.includes(anchor) ? html.replace(anchor, block + anchor) : html.replace('</main>', block + '</main>');
  return html;
}

function sitePage(html, kws) {
  html = setMetaKeywords(html, kws);
  html = editLd(html, o => {
    if (o && ['Organization', 'WebSite', 'CollectionPage'].includes(o['@type'])) o.keywords = uniq([...kws, ...(o.keywords || [])]).join(', ');
  });
  const block = `<!--kw--><section style="max-width:56rem;margin:2rem auto 0;padding:0 1rem"><h2 style="font-family:'Space Grotesk',sans-serif;font-size:1.1rem;margin:0 0 .6rem">Popular searches</h2>`
    + `<div style="display:flex;flex-wrap:wrap;gap:.4rem">${chips(kws, 'k-chip', 'display:inline-block;font-size:.78rem;padding:.25rem .65rem;border:1px solid var(--line,#ddd);border-radius:999px')}</div></section>\n`;
  return html.replace('</main>', block + '</main>');
}

async function main() {
  const c = cfg();
  const [ds, kw] = await Promise.all([
    get(c, 'datasets?select=id,slug,title&is_published=eq.true'),
    get(c, 'seo_keywords?select=dataset_id,keyword,is_primary&order=is_primary.desc,created_at.asc'),
  ]);
  const bySlug = {}, siteKw = [];
  const idToSlug = Object.fromEntries(ds.map(d => [d.id, d.slug]));
  for (const k of kw) {
    if (!k.dataset_id) { siteKw.push(k.keyword.trim()); continue; }
    const slug = idToSlug[k.dataset_id]; if (!slug) continue;
    (bySlug[slug] ||= { kws: [], primary: null });
    bySlug[slug].kws.push(k.keyword.trim());
    if (k.is_primary) bySlug[slug].primary = k.keyword.trim();
  }
  let n = 0;
  for (const [slug, v] of Object.entries(bySlug)) {
    const f = path.join(ROOT, 'projects', `${slug}.html`);
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, 'utf8');
    // "free dataset" goes on every project. Free projects also get "free <topic> dataset", first in the visible list.
    // On paid projects it stays in the page's keyword tag only, so no visitor or AI assistant is told a paid project is free.
    const free = /<span class="k-chip k-chip-brand">Free<\/span>/.test(html);
    const topic = v.kws.find(k => / dataset$/i.test(k) && !/^free /i.test(k));
    const kws = uniq(free ? ['free dataset', ...(topic ? ['free ' + topic] : []), ...v.kws] : v.kws);
    if (free) v.kws = kws;
    let out = projectPage(html, kws, v.primary);
    if (!free) out = setMetaKeywords(out, uniq([...kws, 'free dataset']));
    fs.writeFileSync(f, out); n++;
  }
  const site = uniq(siteKw);
  if (site.length) for (const p of ['index.html', 'projects/index.html']) {
    const f = path.join(ROOT, p);
    if (fs.existsSync(f)) fs.writeFileSync(f, sitePage(fs.readFileSync(f, 'utf8'), site));
  }
  // llms.txt / llms-full.txt: tell AI assistants which searches each project answers
  const lines = ['', '## Search terms', site.length ? `KOJOH: ${site.join('; ')}` : ''];
  for (const d of ds) if (bySlug[d.slug]) lines.push(`- ${d.title.replace(/\s*\(Free\)\s*$/, '')} (https://www.kojohhi.com/projects/${d.slug}): ${uniq(bySlug[d.slug].kws).join('; ')}`);
  for (const p of ['llms.txt', 'llms-full.txt']) {
    const f = path.join(ROOT, p);
    if (fs.existsSync(f)) fs.appendFileSync(f, lines.join('\n') + '\n');
  }
  console.log(`[keywords] ${n} project pages, ${site.length} site keywords`);
}

// KOJOH Creators: credit card + schema on each credited project page. Separate from keywords so
// a missing creators table (before schema-creators.sql is run) never blocks the keyword step.
const CC = { classic: '#fff', sand: '#F4E9D8', mint: '#DDF1E6', sky: '#DCEBFA', rose: '#F8E1E4', lilac: '#E8E2F7', ink: '#141317' };
async function creditCreators() {
  const c = cfg();
  const [ds, cr] = await Promise.all([
    get(c, 'datasets?select=slug,creator_id&is_published=eq.true&creator_id=not.is.null'),
    get(c, 'creators?select=id,slug,name,headline,profile_url,avatar_url,card_color,card_bg,card_fg'),
  ]);
  const byId = Object.fromEntries(cr.map(x => [x.id, x]));
  let n = 0;
  for (const d of ds) {
    const p = byId[d.creator_id]; const f = path.join(ROOT, 'projects', `${d.slug}.html`);
    if (!p || !fs.existsSync(f)) continue;
    let html = fs.readFileSync(f, 'utf8');
    if (html.includes('<!--kj-creator-->')) continue;
    const url = /^https?:\/\//i.test(p.profile_url || '') ? p.profile_url : '';
    const HEX = /^#[0-9a-f]{6}$/i, ink = p.card_color === 'ink';
    const bg = HEX.test(p.card_bg || '') ? p.card_bg : (CC[p.card_color] || '#141317');
    const fg = HEX.test(p.card_fg || '') ? p.card_fg : (ink || !CC[p.card_color] ? '#fff' : '#141317');
    const ini = p.name.split(/\s+/).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('');
    const av = p.avatar_url ? `<img src="${esc(p.avatar_url)}" alt="${esc(p.name)}" style="width:100%;height:100%;object-fit:cover">` : esc(ini);
    const card = `<!--kj-creator--><section class="pj-sec" id="creator"><h2>A KOJOH Creators project</h2>`
      + `<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;border:1.5px solid ${bg};border-radius:16px;padding:1rem 1.1rem;background:${bg};color:${fg}">`
      + `<div style="width:3.2rem;height:3.2rem;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;font-weight:700;background:${fg};color:${bg}">${av}</div>`
      + `<div style="flex:1;min-width:12rem"><b style="font-size:1.05rem">${esc(p.name)}</b>${p.headline ? `<div style="font-size:.85rem;opacity:.75">${esc(p.headline)}</div>` : ''}`
      + `<div style="font-size:.85rem;margin-top:.2rem">Project idea by ${esc(p.name)}. Data built and checked by the KOJOH team to the KOJOH data standard. <span data-kj-learners="${esc(d.slug)}" hidden></span></div></div>`
      + (url ? `<a href="${esc(url)}" target="_blank" rel="noopener" style="color:${fg};font-weight:600;border:1.5px solid ${fg};border-radius:999px;padding:.45rem .95rem;text-decoration:none">View profile</a>` : '')
      + `</div><p>Have a dataset idea of your own? <a href="/creators">Become a KOJOH creator</a> and get it published with your name.</p></section>\n`;
    const anchor = '<section class="pj-sec"><h2>More projects</h2>';
    html = html.includes(anchor) ? html.replace(anchor, card + anchor) : html.replace('</main>', card + '</main>');
    html = editLd(html, o => {
      if (o && o['@type'] === 'Dataset') o.contributor = { '@type': 'Person', name: p.name, ...(url ? { url, sameAs: [url] } : {}) };
    });
    fs.writeFileSync(f, html); n++;
  }
  console.log(`[creators] credited ${n} project pages`);
}

// Honest dates in the sitemap: a page gets today's date only if it differs from the one that is live now.
// Bing and Google use these dates to decide what to read again. api/indexnow.js sends the changed pages to Bing once a day.
async function freshness() {
  if (process.env.VERCEL_ENV !== 'production' && !process.env.FRESH_TEST) return;
  const SITE = 'https://www.kojohhi.com', f = path.join(ROOT, 'sitemap.xml'), today = new Date().toISOString().slice(0, 10);
  const get1 = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(8000) }); return { status: r.status, text: await r.text() }; };
  const live = await get1(`${SITE}/sitemap.xml`); if (live.status !== 200) throw new Error('live sitemap ' + live.status);
  const old = new Map([...live.text.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m => [m[1], m[2]]));
  let xml = fs.readFileSync(f, 'utf8'), changed = 0; const urls = [...xml.matchAll(/<loc>(https:[^<]+)<\/loc><lastmod>/g)].map(m => m[1]), date = new Map();
  const one = async u => {
    const p = u.slice(SITE.length).replace(/^\/|\/$/g, '') || 'index', file = [`${p}.html`, `${p}/index.html`].map(x => path.join(ROOT, x)).find(x => fs.existsSync(x));
    if (!file) return;
    try {
      const r = await get1(u), same = r.status === 200 && r.text === fs.readFileSync(file, 'utf8');
      if (r.status !== 200 && r.status !== 404) return;
      if (same) { if (old.get(u)) date.set(u, old.get(u)); } else { date.set(u, today); changed++; }
    } catch (e) { /* could not compare: keep the date in the file */ }
  };
  for (let i = 0; i < urls.length; i += 12) await Promise.all(urls.slice(i, i + 12).map(one));
  xml = xml.replace(/<loc>([^<]+)<\/loc><lastmod>[^<]+/g, (m, u) => date.has(u) ? `<loc>${u}</loc><lastmod>${date.get(u)}` : m);
  fs.writeFileSync(f, xml);
  console.log(`[freshness] ${changed} of ${urls.length} pages changed`);
}

main().catch(e => console.log('[keywords] skipped, pages unchanged:', e.message))
  .then(() => creditCreators()).catch(e => console.log('[creators] skipped:', e.message))
  .then(() => freshness()).catch(e => console.log('[freshness] skipped:', e.message))
  .finally(() => process.exit(0));
