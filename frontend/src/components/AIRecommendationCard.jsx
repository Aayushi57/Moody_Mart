import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiShoppingCart, FiZap } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

const moodGradients = {
  Happy: 'from-yellow-500/20 to-orange-500/20',
  Sad: 'from-blue-500/20 to-indigo-500/20',
  Relax: 'from-green-500/20 to-teal-500/20',
  Party: 'from-pink-500/20 to-purple-500/20',
  Study: 'from-primary-500/20 to-cyan-500/20',
}

const moodBorders = {
  Happy: 'border-yellow-500/30',
  Sad: 'border-blue-500/30',
  Relax: 'border-green-500/30',
  Party: 'border-pink-500/30',
  Study: 'border-primary-500/30',
}

export default function AIRecommendationCard({ product, mood, index = 0 }) {
  const { addToCart } = useCart()
  const { toast } = useToast()
  const [added, setAdded] = useState(false)

  const handleAdd = async (event) => {
    event.preventDefault()
    try {
      await addToCart(product)
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to add item to cart.', 'error')
    }
  }

  const gradient = moodGradients[mood] || 'from-primary-500/20 to-purple-500/20'
  const border = moodBorders[mood] || 'border-primary-500/30'

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.08 }} whileHover={{ y: -6, scale: 1.02 }} className="h-full">
      <Link to={`/product/${product.id}`}>
        <div className={`h-full rounded-2xl border bg-gradient-to-br ${gradient} ${border} overflow-hidden hover:shadow-2xl transition-all duration-300`}>
          <div className="relative">
            <img src={product.image} alt={product.title} className="w-full aspect-square object-cover" />
            <div className="absolute top-3 left-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1">
              <FiZap size={10} className="text-primary-400" />
              <span className="text-xs text-primary-400 font-semibold">AI Pick</span>
            </div>
          </div>
          <div className="p-4">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-1">{product.category}</p>
            <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2">{product.title}</h3>
            <div className="flex items-center justify-between mt-3">
              <span className="text-white font-bold">Rs {product.price.toLocaleString()}</span>
              <motion.button whileTap={{ scale: 0.9 }} onClick={handleAdd} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${added ? 'bg-green-500 text-white' : 'bg-white/10 hover:bg-primary-600 text-white'}`}>
                <FiShoppingCart size={11} />
                {added ? 'Added' : 'Add'}
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
