// Tells Bing and the other IndexNow search engines about pages that changed in the last two days.
// Runs once a day (vercel.json "crons"), always after the new pages are live. Safe to open by hand: it only sends our own public links.
const HOST = 'www.kojohhi.com', KEY = '0d2e5a70afdc257c8a6049b751f39da4';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const xml = await (await fetch(`https://${HOST}/sitemap.xml`, { cache: 'no-store' })).text();
    const since = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
    const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})/g)].filter(m => m[2] >= since).map(m => m[1]);
    if (!urlList.length) return res.status(200).json({ sent: 0, note: 'nothing changed in the last two days' });
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList })
    });
    console.log(`[indexnow] ${urlList.length} urls, status ${r.status}`);
    res.status(200).json({ sent: urlList.length, status: r.status, ok: r.status === 200 || r.status === 202 });
  } catch (e) { res.status(200).json({ sent: 0, error: String(e.message || e) }); }
};
