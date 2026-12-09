export default function handler(req, res) {
  const countryHeader = req.headers['x-vercel-ip-country'];
  const countryCode = typeof countryHeader === 'string'
    ? countryHeader.trim().toUpperCase()
    : '';

  res.setHeader('Cache-Control', 'private, no-store');
  if (!/^[A-Z]{2}$/.test(countryCode)) {
    return res.status(503).json({ error: 'Could not determine visitor country.' });
  }

  return res.status(200).json({ countryCode });
}
