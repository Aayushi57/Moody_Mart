import { motion } from 'framer-motion'
import { FiZap } from 'react-icons/fi'

export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center"
      >
        <FiZap className="text-white" size={20} />
      </motion.div>
      <p className="text-white/40 text-sm">Loading...</p>
    </div>
  )
}
