import { useState, useMemo } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { Star, RefreshCw, Sparkles } from 'lucide-react'
import { getRecommendations } from '../utils/recommender'
import MovieCard from './MovieCard'
import StreamingBadge from './StreamingBadge'

const Recommendations = ({
  movies,
  userData,
  onToggleWatched,
  onSetRating
}) => {
  const [refreshKey, setRefreshKey] = useState(0)

  const recommendations = useMemo(() => {
    return getRecommendations(movies, userData, 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData, movies, refreshKey])

  const heroMovie = recommendations[0]
  const moreRecommendations = recommendations.slice(1)

  const reasons = {
    0: 'Top rated & highly acclaimed',
    1: 'Perfect for your taste',
    2: 'You\'ll love this hidden gem',
    3: 'Fresh & highly recommended',
    4: 'Critics & viewers agree',
    5: 'A must-watch masterpiece',
    6: 'Beloved by fellow cinephiles',
    7: 'Extraordinary cinematography',
    8: 'Unforgettable storytelling',
    9: 'Prepare to be amazed'
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 }
    }
  }

  if (!heroMovie) {
    return (
      <div className="text-center py-16">
        <p className="text-[#8e8e93] mb-2">No recommendations available</p>
        <p className="text-sm text-[#636366]">
          Watch more movies to get personalized recommendations
        </p>
      </div>
    )
  }

  const isHeroWatched = userData.watched.includes(heroMovie.id)
  const heroRating = userData.ratings[heroMovie.id] || 0

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Hero Card */}
      <motion.div variants={itemVariants}>
        <div className="relative overflow-hidden rounded-3xl border border-white/10 group">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a84ff]/20 via-[#2c2c2e] to-[#1c1c1e]" />

          {/* Content */}
          <div className="relative p-8 md:p-12 flex flex-col md:flex-row gap-12">
            {/* Left Side - Main Info */}
            <div className="flex-1 flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2 mb-4"
              >
                <Sparkles size={20} className="text-[#ffd60a]" />
                <span className="text-sm font-medium text-[#ffd60a]">
                  Up Next
                </span>
              </motion.div>

              <h2 className="text-4xl md:text-5xl font-bold text-white mb-3 leading-tight">
                {heroMovie.title}
              </h2>

              <p className="text-lg text-[#8e8e93] mb-6">
                {heroMovie.year} · {heroMovie.duration}
              </p>

              {/* Rating */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      className={`${
                        i < Math.floor(heroMovie.rating / 2)
                          ? 'fill-[#ffd60a] text-[#ffd60a]'
                          : 'text-[#636366]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-white font-semibold">
                  {heroMovie.rating}
                </span>
                <span className="text-[#8e8e93] text-sm">
                  on IMDB
                </span>
              </div>

              {/* Genres & Director */}
              <div className="space-y-3 mb-6">
                <div className="flex flex-wrap gap-2">
                  {heroMovie.genres.map((genre, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + idx * 0.05 }}
                      className="px-3 py-1 rounded-full bg-[#0a84ff]/20 text-[#0a84ff] text-sm border border-[#0a84ff]/30"
                    >
                      {genre}
                    </motion.span>
                  ))}
                </div>

                <p className="text-sm text-[#8e8e93]">
                  <span className="text-[#636366]">Director:</span> {heroMovie.director}
                </p>
              </div>

              {/* Plot */}
              <p className="text-[#8e8e93] leading-relaxed mb-8 max-w-2xl">
                {heroMovie.plot}
              </p>

              {/* Reason */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-3 bg-[#30d158]/10 rounded-xl border border-[#30d158]/30 mb-8"
              >
                <span className="text-sm text-[#30d158] font-medium">
                  Why? {reasons[0]}
                </span>
              </motion.div>

              {/* Streaming */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mb-6"
              >
                <p className="text-xs text-[#8e8e93] mb-3">Where to watch</p>
                <StreamingBadge tmdbId={heroMovie.tmdbId} />
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex gap-3"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onToggleWatched(heroMovie.id)}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    isHeroWatched
                      ? 'bg-[#30d158] text-white'
                      : 'bg-[#0a84ff] text-white hover:bg-[#0a84ff]/90'
                  }`}
                >
                  {isHeroWatched ? 'Watched' : 'Mark Watched'}
                </motion.button>
                {isHeroWatched && heroRating === 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-3 rounded-lg font-medium bg-[#2c2c2e] text-white hover:bg-[#3a3a3c] transition-all"
                  >
                    Add Rating
                  </motion.button>
                )}
              </motion.div>
            </div>

            {/* Right Side - Rank Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="hidden md:flex items-center justify-center"
            >
              <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-[#ffd60a] to-[#ff9f0a] flex items-center justify-center text-white shadow-2xl">
                <div className="text-center">
                  <div className="text-5xl font-bold">#</div>
                  <div className="text-6xl font-bold">{heroMovie.id}</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* More Recommendations */}
      {moreRecommendations.length > 0 && (
        <motion.div variants={itemVariants}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">More For You</h3>
            <motion.button
              whileHover={{ rotate: 180 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setRefreshKey(k => k + 1)}
              className="p-2 rounded-lg bg-[#2c2c2e] hover:bg-[#3a3a3c] text-[#0a84ff] transition-all"
              title="Refresh recommendations"
            >
              <RefreshCw size={20} />
            </motion.button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {moreRecommendations.map((movie, idx) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + idx * 0.08 }}
                className="relative group"
              >
                {/* Recommendation Badge */}
                <div className="absolute -top-3 left-4 z-10">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.15 + idx * 0.08 }}
                    className="inline-block px-3 py-1 rounded-full bg-[#30d158]/20 border border-[#30d158]/50 text-xs font-medium text-[#30d158]"
                  >
                    {reasons[idx + 1]}
                  </motion.div>
                </div>

                <div className="pt-6">
                  <MovieCard
                    movie={movie}
                    isWatched={userData.watched.includes(movie.id)}
                    rating={userData.ratings[movie.id] || 0}
                    onToggleWatched={onToggleWatched}
                    onSetRating={onSetRating}
                    index={idx}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default Recommendations
