import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiShoppingCart, FiHeart, FiStar } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart()
  const { toast } = useToast()
  const [added, setAdded] = useState(false)
  const inWishlist = isInWishlist(product.id)

  const handleAddToCart = async (event) => {
    event.preventDefault()
    try {
      await addToCart(product)
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to add item to cart.', 'error')
    }
  }

  const handleWishlist = async (event) => {
    event.preventDefault()
    try {
      const action = await toggleWishlist(product)
      toast(action === 'added' ? 'Added to wishlist.' : 'Removed from wishlist.', 'success')
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to update wishlist.', 'error')
    }
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.06 }}>
      <Link to={`/product/${product.id}`}>
        <div className="card-product group cursor-pointer h-full flex flex-col">
          <div className="relative overflow-hidden aspect-square bg-dark-600">
            <img src={product.image} alt={product.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            {discount > 0 && (
              <div className="absolute top-3 left-3">
                <span className="badge bg-green-500/20 text-green-400 border border-green-500/30">-{discount}%</span>
              </div>
            )}
            {product.badge && (
              <div className="absolute top-3 right-3">
                <span className="badge text-white text-xs" style={{ backgroundColor: `${product.badgeColor}30`, border: `1px solid ${product.badgeColor}50`, color: product.badgeColor }}>
                  {product.badge}
                </span>
              </div>
            )}
            <button onClick={handleWishlist} className={`absolute bottom-3 right-3 w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-sm transition-all duration-200 ${inWishlist ? 'bg-red-500 text-white' : 'bg-black/30 text-white/60 hover:bg-black/50 hover:text-white'}`}>
              <FiHeart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="p-4 flex flex-col flex-1">
            <span className="text-xs text-primary-400 font-medium uppercase tracking-wider mb-1">{product.category}</span>
            <h3 className="text-white font-medium text-sm mb-2 line-clamp-2 flex-1 group-hover:text-primary-400 transition-colors">{product.title}</h3>

            <div className="flex items-center gap-1 mb-3">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FiStar key={star} size={11} className={star <= Math.round(product.rating) ? 'star-filled' : 'star-empty'} fill={star <= Math.round(product.rating) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span className="text-xs text-white/40">({product.reviews?.toLocaleString()})</span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-white font-bold">Rs {product.price.toLocaleString()}</span>
                {product.originalPrice && <span className="text-white/30 text-xs line-through ml-2">Rs {product.originalPrice.toLocaleString()}</span>}
              </div>
              <motion.button whileTap={{ scale: 0.9 }} onClick={handleAddToCart} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${added ? 'bg-green-500 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-lg hover:shadow-primary-600/30'}`}>
                <FiShoppingCart size={12} />
                {added ? 'Added!' : 'Add'}
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
