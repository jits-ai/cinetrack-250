// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'

const ProgressRing = ({
  radius = 90,
  strokeWidth = 8,
  percentage = 0,
  totalWatched = 0,
  color = '#0a84ff',
  showText = true,
  label = 'Progress'
}) => {
  const normalizedRadius = radius - strokeWidth / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const strokeDashoffset = circumference - (percentage / 100) * circumference

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-fit">
        {/* Background circle */}
        <svg height={radius * 2} width={radius * 2} className="drop-shadow-lg">
          <circle
            stroke="#3a3a3c"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Animated progress circle */}
          <motion.circle
            stroke={color}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + ' ' + circumference}
            strokeDashoffset={circumference}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            strokeLinecap="round"
            animate={{
              strokeDashoffset: strokeDashoffset
            }}
            transition={{
              duration: 1.5,
              ease: 'easeInOut'
            }}
          />
        </svg>

        {/* Center text */}
        {showText && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            <div className="text-4xl font-bold text-white">
              {totalWatched}
            </div>
            <div className="text-sm text-[#8e8e93] mt-1">of 250</div>
          </motion.div>
        )}
      </div>

      {/* Label below */}
      {label && (
        <p className="mt-6 text-sm font-medium text-[#8e8e93] tracking-wide">
          {label}
        </p>
      )}
    </div>
  )
}

export default ProgressRing
