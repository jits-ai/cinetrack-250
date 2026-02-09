export default async function handler(req, res) {
  const { tmdbId } = req.query;
  const tmdbApiKey = process.env.TMDB_API_KEY || '';

  if (!tmdbId || isNaN(parseInt(tmdbId))) {
    return res.status(400).json({ error: 'Invalid TMDB ID' });
  }

  if (!tmdbApiKey) {
    return res.json({ tmdbId, providers: {} });
  }

  try {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}/watch/providers?api_key=${tmdbApiKey}`);
    const data = await response.json();
    const results = data.results || {};
    res.json({
      tmdbId,
      providers: { IN: results.IN || null, US: results.US || null }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch streaming data' });
  }
}
