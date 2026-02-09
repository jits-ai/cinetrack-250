import { Star } from 'lucide-react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { useState } from 'react'

const StarRating = ({
  rating = 0,
  onRatingChange = () => {},
  compact = false,
  interactive = true
}) => {
  const [hoverRating, setHoverRating] = useState(0)

  const size = compact ? 16 : 20
  const gap = compact ? 'gap-1' : 'gap-2'

  return (
    <div className={`flex ${gap} items-center`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= (hoverRating || rating)

        return (
          <motion.button
            key={star}
            whileHover={interactive ? { scale: 1.2, y: -2 } : {}}
            whileTap={interactive ? { scale: 0.95 } : {}}
            onClick={() => interactive && onRatingChange(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            disabled={!interactive}
            className={`transition-colors ${interactive ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <Star
              size={size}
              className={`transition-colors ${
                isFilled
                  ? 'fill-[#ffd60a] text-[#ffd60a]'
                  : 'text-[#636366] fill-none'
              }`}
            />
          </motion.button>
        )
      })}
      {!compact && rating > 0 && (
        <span className="ml-2 text-sm font-medium text-[#8e8e93]">
          {rating}.0
        </span>
      )}
    </div>
  )
}

export default StarRating
