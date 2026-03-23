import { motion } from 'framer-motion'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart()
  const { toast } = useToast()

  const changeQuantity = async (quantity) => {
    try {
      await updateQuantity(item.id, quantity)
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to update quantity.', 'error')
    }
  }

  const handleRemove = async () => {
    try {
      await removeFromCart(item.id)
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to remove item.', 'error')
    }
  }

  return (
    <motion.div layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex gap-4 p-4 card-glass rounded-2xl">
      <img src={item.image} alt={item.title} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-primary-400 uppercase tracking-wide mb-0.5">{item.category}</p>
        <h4 className="text-white font-medium text-sm line-clamp-2 mb-2">{item.title}</h4>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1">
            <button onClick={() => changeQuantity(item.quantity - 1)} className="w-7 h-7 rounded-lg bg-white/5 hover:bg-primary-600 flex items-center justify-center text-white transition-all">
              <FiMinus size={12} />
            </button>
            <span className="text-white font-semibold text-sm w-6 text-center">{item.quantity}</span>
            <button onClick={() => changeQuantity(item.quantity + 1)} className="w-7 h-7 rounded-lg bg-white/5 hover:bg-primary-600 flex items-center justify-center text-white transition-all">
              <FiPlus size={12} />
            </button>
          </div>
          <span className="text-white font-bold">Rs {(item.price * item.quantity).toLocaleString()}</span>
        </div>
      </div>
      <button onClick={handleRemove} className="text-white/30 hover:text-red-400 transition-colors self-start p-1">
        <FiTrash2 size={16} />
      </button>
    </motion.div>
  )
}
