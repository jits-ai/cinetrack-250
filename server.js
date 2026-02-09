import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Path to user data file
const USER_DATA_FILE = path.join(__dirname, 'data', 'user-data.json');

// Middleware
app.use(cors());
app.use(express.json());

// Initialize user data file if it doesn't exist
function initializeUserData() {
  if (!fs.existsSync(USER_DATA_FILE)) {
    const initialData = {
      watched: [],
      ratings: {},
      watchlist: [],
      lastUpdated: null
    };
    fs.writeFileSync(USER_DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Read user data from file
function readUserData() {
  try {
    if (!fs.existsSync(USER_DATA_FILE)) {
      initializeUserData();
    }
    const data = fs.readFileSync(USER_DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading user data:', error);
    return {
      watched: [],
      ratings: {},
      watchlist: [],
      lastUpdated: null
    };
  }
}

// Write user data to file
function writeUserData(data) {
  try {
    // Ensure data directory exists
    const dataDir = path.dirname(USER_DATA_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(USER_DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing user data:', error);
    return false;
  }
}

// GET /api/user-data - Returns the user data JSON
app.get('/api/user-data', (req, res) => {
  try {
    const userData = readUserData();
    res.json(userData);
  } catch (error) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

// POST /api/user-data - Saves the full user data JSON to disk
app.post('/api/user-data', (req, res) => {
  try {
    const data = req.body;

    // Validate the data structure
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Invalid data format' });
    }

    // Ensure required fields exist
    const validatedData = {
      watched: Array.isArray(data.watched) ? data.watched : [],
      ratings: typeof data.ratings === 'object' ? data.ratings : {},
      watchlist: Array.isArray(data.watchlist) ? data.watchlist : [],
      lastUpdated: new Date().toISOString()
    };

    const success = writeUserData(validatedData);

    if (success) {
      res.json({
        success: true,
        message: 'User data saved successfully',
        data: validatedData
      });
    } else {
      res.status(500).json({ error: 'Failed to save user data' });
    }
  } catch (error) {
    console.error('Error saving user data:', error);
    res.status(500).json({ error: 'Failed to save user data' });
  }
});

// GET /api/streaming/:tmdbId - Proxies requests to TMDB API for watch providers
app.get('/api/streaming/:tmdbId', async (req, res) => {
  try {
    const { tmdbId } = req.params;
    const tmdbApiKey = process.env.TMDB_API_KEY || '';

    // Validate TMDB ID
    if (!tmdbId || isNaN(parseInt(tmdbId))) {
      return res.status(400).json({ error: 'Invalid TMDB ID' });
    }

    // Check if API key is provided
    if (!tmdbApiKey) {
      return res.status(400).json({
        error: 'TMDB API key not configured. Please set TMDB_API_KEY environment variable.'
      });
    }

    // Fetch data from TMDB API
    const tmdbUrl = `https://api.themoviedb.org/3/movie/${tmdbId}/watch/providers?api_key=${tmdbApiKey}`;

    const response = await fetch(tmdbUrl);

    if (!response.ok) {
      return res.status(response.status).json({
        error: `TMDB API error: ${response.statusText}`
      });
    }

    const data = await response.json();

    // Extract relevant data - IN (India) or US providers
    const results = data.results || {};
    const providers = {
      IN: results.IN || null,
      US: results.US || null
    };

    res.json({
      tmdbId,
      providers
    });
  } catch (error) {
    console.error('Error fetching streaming data:', error);
    res.status(500).json({ error: 'Failed to fetch streaming data' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize data and start server
initializeUserData();

app.listen(PORT, () => {
  console.log(`IMDB Tracker server running on http://localhost:${PORT}`);
});
