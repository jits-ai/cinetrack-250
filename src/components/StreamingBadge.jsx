import { useState, useEffect } from 'react'
import { ExternalLink } from 'lucide-react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'

// Simple in-memory cache
const streamingCache = {}

const StreamingBadge = ({ tmdbId }) => {
  const [platforms, setPlatforms] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    // Check cache first
    if (streamingCache[tmdbId]) {
      setPlatforms(streamingCache[tmdbId])
      setLoading(false)
      return
    }

    fetch(`/api/streaming/${tmdbId}`)
      .then(res => res.json())
      .then(data => {
        if (!isMounted) return
        // Extract platform names from TMDB response
        const providerData = data?.providers?.IN || data?.providers?.US || null
        const names = []
        if (providerData) {
          const allProviders = [
            ...(providerData.flatrate || []),
            ...(providerData.rent || []),
            ...(providerData.buy || [])
          ]
          // Deduplicate by provider name
          const seen = new Set()
          allProviders.forEach(p => {
            if (!seen.has(p.provider_name)) {
              seen.add(p.provider_name)
              names.push(p.provider_name)
            }
          })
        }
        streamingCache[tmdbId] = names
        setPlatforms(names)
        setLoading(false)
      })
      .catch(() => {
        if (isMounted) {
          setPlatforms([])
          setLoading(false)
        }
      })

    return () => { isMounted = false }
  }, [tmdbId])

  if (loading) {
    return (
      <div className="flex gap-2">
        <div className="h-6 w-20 bg-[#2c2c2e] rounded-full animate-pulse" />
        <div className="h-6 w-16 bg-[#2c2c2e] rounded-full animate-pulse" />
      </div>
    )
  }

  if (!platforms || platforms.length === 0) {
    return (
      <a
        href={`https://www.justwatch.com/in/search?q=${encodeURIComponent(tmdbId)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs text-[#0a84ff] hover:text-[#409cff] transition-colors"
      >
        Check on JustWatch
        <ExternalLink size={12} />
      </a>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {platforms.slice(0, 3).map((name, idx) => (
        <motion.span
          key={name}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.05 }}
          className="text-xs px-2.5 py-1 rounded-full bg-[#0a84ff]/10 text-[#0a84ff] border border-[#0a84ff]/20"
        >
          {name}
        </motion.span>
      ))}
      {platforms.length > 3 && (
        <span className="text-xs px-2 py-1 text-[#636366]">
          +{platforms.length - 3} more
        </span>
      )}
    </div>
  )
}

export default StreamingBadge
