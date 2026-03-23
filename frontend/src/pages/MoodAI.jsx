import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiZap } from 'react-icons/fi'
import AIRecommendationCard from '../components/AIRecommendationCard'
import Loader from '../components/Loader'
import { getMoodRecommendations, getMoods } from '../services/storeService'

const moodStyles = {
  Happy: {
    bg: 'from-yellow-500/10 to-orange-500/10',
    border: 'border-yellow-500/30',
    glow: 'shadow-yellow-500/20',
  },
  Sad: {
    bg: 'from-blue-500/10 to-indigo-500/10',
    border: 'border-blue-500/30',
    glow: 'shadow-blue-500/20',
  },
  Relax: {
    bg: 'from-green-500/10 to-teal-500/10',
    border: 'border-green-500/30',
    glow: 'shadow-green-500/20',
  },
  Party: {
    bg: 'from-pink-500/10 to-purple-500/10',
    border: 'border-pink-500/30',
    glow: 'shadow-pink-500/20',
  },
  Study: {
    bg: 'from-primary-500/10 to-cyan-500/10',
    border: 'border-primary-500/30',
    glow: 'shadow-primary-500/20',
  },
}

export default function MoodAI() {
  const [moods, setMoods] = useState([])
  const [selectedMood, setSelectedMood] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recommending, setRecommending] = useState(false)
  const [recommended, setRecommended] = useState([])

  useEffect(() => {
    let active = true
    getMoods()
      .then((items) => {
        if (active) setMoods(items)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectMood = async (mood) => {
    setSelectedMood(mood)
    setRecommending(true)
    setRecommended([])

    try {
      const response = await getMoodRecommendations(mood.slug)
      setRecommended(response.products)
    } finally {
      setRecommending(false)
    }
  }

  if (loading) {
    return <Loader />
  }

  const styles = selectedMood ? moodStyles[selectedMood.name] || moodStyles.Happy : null

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 relative">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-64 bg-primary-600/10 rounded-full blur-3xl" />
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 bg-primary-600/10 border border-primary-600/20 rounded-full px-5 py-2 mb-6">
            <FiZap size={14} className="text-primary-400" />
            <span className="text-primary-400 text-sm font-semibold">Mood Recommendation API</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl md:text-6xl font-display font-bold text-white mb-4 leading-tight">
            How are you <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-purple-400">feeling today?</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-white/50 text-lg max-w-xl mx-auto">
            Choose a mood and the app will request live product recommendations from the backend.
          </motion.p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-16">
          {moods.map((mood, i) => {
            const moodStyle = moodStyles[mood.name] || moodStyles.Happy
            return (
              <motion.button
                key={mood.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => selectMood(mood)}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className={`relative overflow-hidden p-6 rounded-2xl border transition-all duration-300 text-left group ${
                  selectedMood?.id === mood.id ? `bg-gradient-to-br ${moodStyle.bg} ${moodStyle.border} shadow-2xl ${moodStyle.glow}` : 'bg-white/3 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="text-4xl mb-3">{mood.emoji}</div>
                <h3 className="text-white font-semibold mb-1">{mood.name}</h3>
                <p className="text-white/50 text-xs leading-relaxed">{mood.description}</p>
              </motion.button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          {recommending && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-20">
              <Loader />
            </motion.div>
          )}

          {!recommending && recommended.length > 0 && selectedMood && styles && (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <div className={`bg-gradient-to-r ${styles.bg} border ${styles.border} rounded-2xl p-6 mb-8`}>
                <div className="flex items-center gap-4">
                  <div className="text-5xl">{selectedMood.emoji}</div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-display font-bold text-white mb-1">{selectedMood.label}</h2>
                    <p className="text-white/60">{selectedMood.description}</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2">
                    <FiZap size={14} className="text-primary-400" />
                    <span className="text-white/70 text-sm font-medium">{recommended.length} API Picks</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                {recommended.map((product, i) => (
                  <AIRecommendationCard key={product.id} product={product} mood={selectedMood.name} index={i} />
                ))}
              </div>
            </motion.div>
          )}

          {!recommending && !selectedMood && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
              <div className="text-6xl mb-4">☝️</div>
              <p className="text-white/40 text-lg">Select a mood above to see recommendations</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
