// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { getStats } from '../utils/recommender'
import ProgressRing from './ProgressRing'

const Dashboard = ({ userData, movies }) => {
  if (!userData) return null

  const stats = getStats(movies, userData)
  const topGenres = Object.entries(stats.genreBreakdown)
    .map(([genre, data]) => ({
      name: genre,
      watched: data.watched,
      total: data.total,
      percentage: Math.round((data.watched / data.total) * 100)
    }))
    .sort((a, b) => b.watched - a.watched)
    .slice(0, 6)

  const recentlyWatched = userData.watched.slice(-5).reverse().map(id =>
    movies.find(m => m.id === id)
  ).filter(Boolean)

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Hero Section with Progress Ring */}
      <motion.div variants={itemVariants}>
        <div className="bg-gradient-to-br from-[#2c2c2e] via-[#1c1c1e] to-[#1c1c1e] rounded-3xl border border-white/5 p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            {/* Progress Ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <ProgressRing
                percentage={stats.percentComplete}
                totalWatched={stats.totalWatched}
                label="Your Journey"
              />
            </motion.div>

            {/* Stats Cards */}
            <div className="flex-1 space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Your Movie Quest
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Movies Watched */}
                <motion.div
                  variants={itemVariants}
                  className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-xl p-4 border border-white/5"
                >
                  <p className="text-sm text-[#8e8e93] mb-2">Movies Watched</p>
                  <p className="text-3xl font-bold text-white">
                    {stats.totalWatched}
                    <span className="text-lg text-[#8e8e93]">/{stats.totalMovies}</span>
                  </p>
                  <p className="text-xs text-[#636366] mt-2">
                    {stats.percentComplete}% complete
                  </p>
                </motion.div>

                {/* Time Remaining */}
                <motion.div
                  variants={itemVariants}
                  className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-xl p-4 border border-white/5"
                >
                  <p className="text-sm text-[#8e8e93] mb-2">Time Remaining</p>
                  <p className="text-3xl font-bold text-white">
                    {stats.estimatedTimeLeft}
                  </p>
                  <p className="text-xs text-[#636366] mt-2">
                    to watch all 250
                  </p>
                </motion.div>

                {/* Average Rating */}
                <motion.div
                  variants={itemVariants}
                  className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-xl p-4 border border-white/5"
                >
                  <p className="text-sm text-[#8e8e93] mb-2">Your Avg. Rating</p>
                  <p className="text-3xl font-bold text-[#ffd60a]">
                    {stats.averageRating ? stats.averageRating.toFixed(1) : '—'}
                  </p>
                  <p className="text-xs text-[#636366] mt-2">
                    out of 5
                  </p>
                </motion.div>

                {/* Top Directors */}
                <motion.div
                  variants={itemVariants}
                  className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-xl p-4 border border-white/5"
                >
                  <p className="text-sm text-[#8e8e93] mb-2">Favorite Director</p>
                  <p className="text-lg font-semibold text-white truncate">
                    {stats.topDirectors[0]?.name || '—'}
                  </p>
                  <p className="text-xs text-[#636366] mt-2">
                    {stats.topDirectors[0]?.moviesWatched} movies watched
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Genre Breakdown */}
      <motion.div variants={itemVariants}>
        <div className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-2xl border border-white/5 p-8">
          <h3 className="text-xl font-bold text-white mb-6">Genre Breakdown</h3>
          <div className="space-y-4">
            {topGenres.map((genre, idx) => (
              <motion.div
                key={genre.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.05 }}
              >
                <div className="flex items-end gap-4">
                  <div className="flex-shrink-0 w-24">
                    <p className="text-sm font-medium text-white truncate">
                      {genre.name}
                    </p>
                    <p className="text-xs text-[#8e8e93] mt-1">
                      {genre.watched} of {genre.total}
                    </p>
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-[#2c2c2e] rounded-full overflow-hidden border border-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${genre.percentage}%` }}
                        transition={{ delay: 0.4 + idx * 0.05, duration: 0.6 }}
                        className="h-full bg-gradient-to-r from-[#0a84ff] to-[#30d158] rounded-full"
                      />
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-10 text-right">
                    <p className="text-sm font-semibold text-white">
                      {genre.percentage}%
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Recently Watched */}
      {recentlyWatched.length > 0 && (
        <motion.div variants={itemVariants}>
          <div className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-2xl border border-white/5 p-8">
            <h3 className="text-xl font-bold text-white mb-6">Recently Watched</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentlyWatched.map((movie, idx) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                  className="bg-[#2c2c2e]/60 backdrop-blur-sm rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#0a84ff]/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-[#0a84ff]">
                        #{movie.id}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm truncate">
                        {movie.title}
                      </p>
                      <p className="text-xs text-[#8e8e93] mt-1">
                        {movie.year}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {recentlyWatched.length === 0 && (
        <motion.div variants={itemVariants}>
          <div className="bg-[#1c1c1e]/60 backdrop-blur-sm rounded-2xl border border-dashed border-white/10 p-12 text-center">
            <p className="text-[#8e8e93] mb-2">Start your movie journey</p>
            <p className="text-sm text-[#636366]">
              Go to "All Movies" tab to mark your first film and build your watching history
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default Dashboard
