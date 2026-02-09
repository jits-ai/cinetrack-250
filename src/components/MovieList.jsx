import { useState, useMemo } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion'
import { Search } from 'lucide-react'
import MovieCard from './MovieCard'
import { genres } from '../data/movies'

const MovieList = ({
  movies,
  userData,
  onToggleWatched,
  onSetRating
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenres, setSelectedGenres] = useState([])
  const [filterType, setFilterType] = useState('all') // all, watched, unwatched

  // Create watchedSet with useMemo to avoid dependency warnings
  const watchedSet = useMemo(() => new Set(userData.watched), [userData.watched])

  // Filter movies
  const filteredMovies = useMemo(() => {
    return movies.filter(movie => {
      // Search filter
      const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movie.director.toLowerCase().includes(searchTerm.toLowerCase())

      // Genre filter
      const matchesGenre = selectedGenres.length === 0 ||
        selectedGenres.some(genre => movie.genres.includes(genre))

      // Watch status filter
      let matchesType = true
      if (filterType === 'watched') {
        matchesType = watchedSet.has(movie.id)
      } else if (filterType === 'unwatched') {
        matchesType = !watchedSet.has(movie.id)
      }

      return matchesSearch && matchesGenre && matchesType
    })
  }, [searchTerm, selectedGenres, filterType, watchedSet, movies])

  const toggleGenre = (genre) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#636366]" size={20} />
          <input
            type="text"
            placeholder="Search by title or director..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-[#2c2c2e] rounded-full border border-white/5 text-white placeholder-[#636366] focus:outline-none focus:border-[#0a84ff]/50 focus:bg-[#2c2c2e]/80 transition-all"
          />
        </div>
      </motion.div>

      {/* Genre Filter */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <div className="overflow-x-auto pb-2 -mx-4 px-4">
          <div className="flex gap-2 min-w-min">
            {genres.map((genre) => (
              <motion.button
                key={genre}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleGenre(genre)}
                className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
                  selectedGenres.includes(genre)
                    ? 'bg-[#0a84ff] text-white border border-[#0a84ff]'
                    : 'bg-[#2c2c2e] text-[#8e8e93] border border-white/5 hover:text-white'
                }`}
              >
                {genre}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Filter Toggles */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="flex gap-2"
      >
        {[
          { id: 'all', label: 'All Movies' },
          { id: 'watched', label: 'Watched' },
          { id: 'unwatched', label: 'To Watch' }
        ].map(({ id, label }) => (
          <motion.button
            key={id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setFilterType(id)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
              filterType === id
                ? 'bg-[#0a84ff] text-white'
                : 'bg-[#2c2c2e] text-[#8e8e93] hover:text-white'
            }`}
          >
            {label}
          </motion.button>
        ))}
      </motion.div>

      {/* Results Count */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex items-center justify-between"
      >
        <p className="text-sm text-[#8e8e93]">
          {filteredMovies.length} movie{filteredMovies.length !== 1 ? 's' : ''}
        </p>
        {selectedGenres.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={() => setSelectedGenres([])}
            className="text-xs text-[#0a84ff] hover:text-[#0a84ff]/80"
          >
            Clear filters
          </motion.button>
        )}
      </motion.div>

      {/* Movie Grid */}
      <AnimatePresence mode="popLayout">
        {filteredMovies.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            layout
          >
            {filteredMovies.map((movie, idx) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                isWatched={watchedSet.has(movie.id)}
                rating={userData.ratings[movie.id] || 0}
                onToggleWatched={onToggleWatched}
                onSetRating={onSetRating}
                index={idx}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center py-16"
          >
            <p className="text-[#8e8e93] mb-2">No movies found</p>
            <p className="text-sm text-[#636366]">
              Try adjusting your search or filter criteria
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default MovieList
