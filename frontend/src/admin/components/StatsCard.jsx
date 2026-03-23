import { motion } from 'framer-motion'
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

export default function StatsCard({ title, value, change, icon: Icon, color, index = 0 }) {
  const hasChange = typeof change === 'number' && Number.isFinite(change)
  const isPositive = hasChange ? change >= 0 : true

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="bg-dark-700 border border-white/8 rounded-2xl p-5 hover:border-white/15 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}20`, border: `1px solid ${color}30` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
        {hasChange ? (
          <span
            className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
              isPositive
                ? 'text-green-400 bg-green-500/10'
                : 'text-red-400 bg-red-500/10'
            }`}
          >
            {isPositive ? <FiTrendingUp size={10} /> : <FiTrendingDown size={10} />}
            {Math.abs(change)}%
          </span>
        ) : (
          <span className="text-xs font-semibold px-2 py-1 rounded-full text-primary-300 bg-primary-500/10">
            Live
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-white mb-1">{value}</p>
      <p className="text-white/40 text-sm">{title}</p>
    </motion.div>
  )
}
