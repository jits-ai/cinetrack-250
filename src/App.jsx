import { useState, useEffect } from 'react'
import { Film } from 'lucide-react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import Dashboard from './components/Dashboard'
import MovieList from './components/MovieList'
import Recommendations from './components/Recommendations'
import { movies } from './data/movies'
function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load user data from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('cinetrack-data')
      const data = stored ? JSON.parse(stored) : { watched: [], ratings: {}, watchlist: [] }
      setUserData(data)
    } catch (err) {
      console.error('Failed to load user data from localStorage:', err)
      setUserData({ watched: [], ratings: {}, watchlist: [] })
    } finally {
      setLoading(false)
    }
  }, [])

  // Save user data to localStorage whenever it changes
  useEffect(() => {
    if (!userData || loading) return
    const timeout = setTimeout(() => {
      try {
        localStorage.setItem('cinetrack-data', JSON.stringify(userData))
      } catch (err) {
        console.error('Failed to save user data to localStorage:', err)
      }
    }, 500) // debounce 500ms
    return () => clearTimeout(timeout)
  }, [userData, loading])

  const handleToggleWatched = (movieId) => {
    setUserData(prev => {
      const newWatched = prev.watched.includes(movieId)
        ? prev.watched.filter(id => id !== movieId)
        : [...prev.watched, movieId]
      return { ...prev, watched: newWatched }
    })
  }

  const handleSetRating = (movieId, rating) => {
    setUserData(prev => ({
      ...prev,
      ratings: { ...prev.ratings, [movieId]: rating }
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1c1c1e] flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-2 border-[#0a84ff] border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-[#8e8e93]">Loading your movies...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#1c1c1e]">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#1c1c1e]/95 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Title */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0a84ff] to-[#0a84ff]/60 flex items-center justify-center">
                <Film size={20} className="text-white" />
              </div>
              <h1 className="text-xl font-semibold text-white tracking-tight">CineTrack 250</h1>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-1">
              {[
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'movies', label: 'All Movies' },
                { id: 'recommendations', label: 'Recommendations' }
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg transition-colors relative ${
                    activeTab === tab.id
                      ? 'text-white'
                      : 'text-[#8e8e93] hover:text-white'
                  }`}
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 0 }}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0a84ff] rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard userData={userData} movies={movies} />
            )}
            {activeTab === 'movies' && (
              <MovieList
                movies={movies}
                userData={userData}
                onToggleWatched={handleToggleWatched}
                onSetRating={handleSetRating}
              />
            )}
            {activeTab === 'recommendations' && (
              <Recommendations
                movies={movies}
                userData={userData}
                onToggleWatched={handleToggleWatched}
                onSetRating={handleSetRating}
              />
            )}
          </motion.div>
        </div>
      </main>
    </div>
  )
}

export default App
