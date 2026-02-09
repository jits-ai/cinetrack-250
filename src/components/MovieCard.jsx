import { Star, CheckCircle2, Circle } from 'lucide-react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { useState } from 'react'
import StarRating from './StarRating'

const MovieCard = ({
  movie,
  isWatched,
  rating,
  onToggleWatched,
  onSetRating,
  index = 0
}) => {
  const [showRating, setShowRating] = useState(isWatched)
  const isTopTen = movie.id <= 10

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group"
    >
      <div className="relative bg-[#1c1c1e]/80 backdrop-blur-sm border border-white/5 rounded-2xl p-4 transition-all duration-200 hover:border-white/10 hover:bg-[#2c2c2e]/80">
        {/* Rank Badge */}
        <div className="absolute top-4 left-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg ${
              isTopTen
                ? 'bg-gradient-to-br from-[#ffd60a] to-[#ffd60a]/60 text-black'
                : 'bg-[#2c2c2e] text-white'
            }`}
          >
            {movie.id}
          </motion.div>
        </div>

        {/* Watched Toggle */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            onToggleWatched(movie.id)
            setShowRating(!isWatched)
          }}
          className="absolute top-4 right-4 transition-colors"
        >
          {isWatched ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-[#30d158] drop-shadow-lg"
            >
              <CheckCircle2 size={24} className="fill-[#30d158]" />
            </motion.div>
          ) : (
            <Circle
              size={24}
              className="text-[#636366] hover:text-[#8e8e93] transition-colors"
            />
          )}
        </motion.button>

        {/* Content */}
        <div className="pt-12 pb-4">
          {/* Title & Year */}
          <h3 className="font-semibold text-white text-base leading-snug pr-8 mb-2">
            {movie.title}
          </h3>
          <p className="text-sm text-[#8e8e93] mb-3">
            {movie.year}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <Star size={16} className="fill-[#ffd60a] text-[#ffd60a]" />
            <span className="text-sm font-medium text-white">
              {movie.rating}
            </span>
            <span className="text-xs text-[#636366]">IMDB</span>
          </div>

          {/* Genres */}
          <div className="flex flex-wrap gap-2 mb-3">
            {movie.genres.slice(0, 2).map((genre, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + idx * 0.05 }}
                className="text-xs px-2 py-1 rounded-full bg-[#2c2c2e] text-[#0a84ff] border border-white/5"
              >
                {genre}
              </motion.span>
            ))}
            {movie.genres.length > 2 && (
              <span className="text-xs px-2 py-1 text-[#636366]">
                +{movie.genres.length - 2}
              </span>
            )}
          </div>

          {/* Director */}
          <p className="text-xs text-[#636366] truncate mb-4">
            <span className="text-[#8e8e93]">Director:</span> {movie.director}
          </p>

          {/* User Rating */}
          {showRating && isWatched && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-3 border-t border-white/5"
            >
              <p className="text-xs text-[#8e8e93] mb-2">Your rating</p>
              <StarRating
                rating={rating || 0}
                onRatingChange={(newRating) => onSetRating(movie.id, newRating)}
                compact={true}
                interactive={true}
              />
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default MovieCard
