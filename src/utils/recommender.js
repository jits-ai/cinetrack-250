/**
 * Smart Recommendation Engine for Movie Tracker
 * Uses a weighted multi-factor algorithm to recommend unwatched movies
 */

/**
 * Parse duration string like "2h 22m" into total minutes
 * @param {string} duration - Duration in format "Xh Ym"
 * @returns {number} Total minutes
 */
function parseDuration(duration) {
  if (!duration) return 0;
  const hourMatch = duration.match(/(\d+)h/);
  const minMatch = duration.match(/(\d+)m/);
  const hours = hourMatch ? parseInt(hourMatch[1], 10) : 0;
  const minutes = minMatch ? parseInt(minMatch[1], 10) : 0;
  return hours * 60 + minutes;
}

/**
 * Calculate user's preferred genres based on watched and rated movies
 * @param {Array} movies - All movies
 * @param {Array} watchedIds - IDs of watched movies
 * @param {Object} ratings - User ratings by movie ID
 * @returns {Object} Genre scores { genreName: score }
 */
function calculateGenreScores(movies, watchedIds, ratings) {
  const genreScores = {};

  watchedIds.forEach((movieId) => {
    const movie = movies.find((m) => m.id === movieId);
    if (!movie) return;

    const userRating = ratings[movieId] || 0;
    // Weight: how much did user like this movie? (0-10 scale)
    const ratingWeight = (userRating - 5) / 5; // Normalize to -1 to 1, centered at 5

    movie.genres.forEach((genre) => {
      genreScores[genre] = (genreScores[genre] || 0) + ratingWeight;
    });
  });

  return genreScores;
}

/**
 * Calculate director affinity based on watched movies
 * @param {Array} movies - All movies
 * @param {Array} watchedIds - IDs of watched movies
 * @param {Object} ratings - User ratings by movie ID
 * @returns {Object} Director scores { directorName: score }
 */
function calculateDirectorScores(movies, watchedIds, ratings) {
  const directorScores = {};

  watchedIds.forEach((movieId) => {
    const movie = movies.find((m) => m.id === movieId);
    if (!movie) return;

    const userRating = ratings[movieId] || 0;
    const ratingWeight = (userRating - 5) / 5; // Normalize to -1 to 1

    // Handle directors (can be comma-separated)
    const directors = movie.director.split(",").map((d) => d.trim());
    directors.forEach((director) => {
      directorScores[director] = (directorScores[director] || 0) + ratingWeight;
    });
  });

  return directorScores;
}

/**
 * Calculate seeded pseudo-random value based on date
 * Ensures consistency within a day but changes daily
 * @returns {number} Random value 0-1
 */
function getDailyRandomSeed() {
  // Use today's date as seed
  const today = new Date();
  const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(today.getDate()).padStart(2, "0")}`;

  // Simple hash function based on date string
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    const char = dateString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  // Normalize to 0-1
  return Math.abs(hash % 1000) / 1000;
}

/**
 * Score a single movie based on multiple factors
 * @param {Object} movie - Movie object
 * @param {Object} genreScores - User's genre preferences
 * @param {Object} directorScores - User's director preferences
 * @param {Object} userGenreExploration - Genre exploration tracking
 * @returns {number} Composite score
 */
function scoreMovie(movie, genreScores, directorScores, userGenreExploration) {
  let score = 0;

  // 1. IMDB Rating boost (weight: 0.3)
  // Normalize rating to 0-1 scale: (rating - 7.5) / 2.0
  const ratingBoost = Math.max(0, (movie.rating - 7.5) / 2.0);
  score += ratingBoost * 0.3;

  // 2. Genre affinity (weight: 0.35)
  // Average the genre scores for this movie's genres
  let genreScore = 0;
  if (movie.genres.length > 0) {
    const genreSum = movie.genres.reduce((sum, genre) => sum + (genreScores[genre] || 0), 0);
    genreScore = genreSum / movie.genres.length;
  }
  // Normalize genre score to 0-1 range and add to total
  score += Math.max(0, (genreScore + 1) / 2) * 0.35;

  // 3. Director affinity (weight: 0.15)
  const directors = movie.director.split(",").map((d) => d.trim());
  let directorScore = 0;
  if (directors.length > 0) {
    const directorSum = directors.reduce((sum, dir) => sum + (directorScores[dir] || 0), 0);
    directorScore = directorSum / directors.length;
  }
  score += Math.max(0, (directorScore + 1) / 2) * 0.15;

  // 4. Diversity bonus (weight: 0.1)
  // Give small boost to genres the user hasn't explored much
  let diversityBonus = 0;
  const unexploredGenres = movie.genres.filter(
    (genre) => (userGenreExploration[genre] || 0) === 0
  );
  if (unexploredGenres.length > 0) {
    diversityBonus = (unexploredGenres.length / movie.genres.length) * 0.5; // Up to 0.5
  }
  score += diversityBonus * 0.1;

  // 5. Recency mix (weight: 0.1) - Daily randomness
  const dailyRandom = getDailyRandomSeed();
  score += dailyRandom * 0.1;

  return score;
}

/**
 * Get top N movie recommendations for the user
 * @param {Array} movies - Array of all 250 movie objects
 * @param {Object} userData - { watched: [movieId, ...], ratings: { movieId: userRating, ... } }
 * @param {number} count - Number of recommendations to return (default 5)
 * @returns {Array} Top recommended movie objects
 */
export function getRecommendations(movies, userData, count = 5) {
  const { watched = [], ratings = {} } = userData;
  const watchedSet = new Set(watched);

  // If user has watched fewer than 5 movies, fall back to ranking by IMDB rating
  if (watched.length < 5) {
    return movies
      .filter((movie) => !watchedSet.has(movie.id))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, count);
  }

  // Calculate user preferences
  const genreScores = calculateGenreScores(movies, watched, ratings);
  const directorScores = calculateDirectorScores(movies, watched, ratings);

  // Track genre exploration (which genres has user watched)
  const userGenreExploration = {};
  watched.forEach((movieId) => {
    const movie = movies.find((m) => m.id === movieId);
    if (movie) {
      movie.genres.forEach((genre) => {
        userGenreExploration[genre] = (userGenreExploration[genre] || 0) + 1;
      });
    }
  });

  // Score and sort unwatched movies
  const unwatchedMovies = movies
    .filter((movie) => !watchedSet.has(movie.id))
    .map((movie) => ({
      ...movie,
      _recommendationScore: scoreMovie(
        movie,
        genreScores,
        directorScores,
        userGenreExploration
      ),
    }))
    .sort((a, b) => b._recommendationScore - a._recommendationScore);

  // Return top N, removing the score field
  return unwatchedMovies.slice(0, count).map((movie) => {
    const { _recommendationScore, ...cleanMovie } = movie;
    return cleanMovie;
  });
}

/**
 * Get statistics about user's movie watching progress
 * @param {Array} movies - Array of all 250 movie objects
 * @param {Object} userData - { watched: [movieId, ...], ratings: { movieId: userRating, ... } }
 * @returns {Object} Statistics object
 */
export function getStats(movies, userData) {
  const { watched = [], ratings = {} } = userData;
  const watchedSet = new Set(watched);

  // Total watched
  const totalWatched = watched.length;
  const totalMovies = 250;
  const percentComplete = Math.round((totalWatched / totalMovies) * 100);

  // Genre breakdown
  const genreBreakdown = {};
  movies.forEach((movie) => {
    movie.genres.forEach((genre) => {
      if (!genreBreakdown[genre]) {
        genreBreakdown[genre] = { watched: 0, total: 0 };
      }
      genreBreakdown[genre].total++;

      if (watchedSet.has(movie.id)) {
        genreBreakdown[genre].watched++;
      }
    });
  });

  // Top directors
  const directorStats = {};
  movies.forEach((movie) => {
    const directors = movie.director.split(",").map((d) => d.trim());
    directors.forEach((director) => {
      if (!directorStats[director]) {
        directorStats[director] = { moviesWatched: 0, totalMovies: 0 };
      }
      directorStats[director].totalMovies++;

      if (watchedSet.has(movie.id)) {
        directorStats[director].moviesWatched++;
      }
    });
  });

  const topDirectors = Object.entries(directorStats)
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.moviesWatched - a.moviesWatched)
    .slice(0, 10); // Top 10 directors

  // Average rating
  const watchedRatings = watched
    .filter((movieId) => ratings[movieId] !== undefined)
    .map((movieId) => ratings[movieId]);
  const averageRating =
    watchedRatings.length > 0
      ? (watchedRatings.reduce((sum, rating) => sum + rating, 0) / watchedRatings.length).toFixed(
          2
        )
      : null;

  // Estimated time left
  const unwatchedMovies = movies.filter((movie) => !watchedSet.has(movie.id));
  const totalMinutesLeft = unwatchedMovies.reduce((sum, movie) => sum + parseDuration(movie.duration), 0);
  const hoursLeft = Math.round(totalMinutesLeft / 60);
  const estimatedTimeLeft = hoursLeft > 0 ? `${hoursLeft} hours` : "0 hours";

  return {
    totalWatched,
    totalMovies,
    percentComplete,
    genreBreakdown,
    topDirectors,
    averageRating: averageRating ? parseFloat(averageRating) : null,
    estimatedTimeLeft,
  };
}
