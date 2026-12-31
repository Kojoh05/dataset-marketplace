// Which country the visitor is in, from Vercel's own request headers. Nothing is stored.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ country: String(req.headers['x-vercel-ip-country'] || '').toUpperCase() });
};
