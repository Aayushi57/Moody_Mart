import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiArrowRight, FiTag } from 'react-icons/fi'
import CartItem from '../components/CartItem'
import ProductCard from '../components/ProductCard'
import Loader from '../components/Loader'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { getProducts } from '../services/storeService'

export default function Cart() {
  const {
    cartItems,
    cartTotal,
    cartDiscount,
    deliveryFee,
    finalTotal,
    couponCode,
    applyCoupon,
  } = useCart()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [coupon, setCoupon] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(true)

  useEffect(() => {
    getProducts({ featured: true })
      .then((response) => setSuggestions(response.products.slice(0, 4)))
      .finally(() => setLoadingSuggestions(false))
  }, [])

  const handleCoupon = async () => {
    try {
      await applyCoupon(coupon)
      toast('Coupon applied successfully.', 'success')
    } catch (error) {
      toast(error?.response?.data?.message || 'Invalid coupon code.', 'error')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-display font-bold text-white mb-2">Your Cart</h1>
        <p className="text-white/40 mb-8">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</p>

        {cartItems.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-7xl mb-6">🛒</div>
            <h2 className="text-2xl font-display font-bold text-white mb-3">Your cart is empty</h2>
            <p className="text-white/40 mb-8">Your cart now lives in the database, so once items are added they persist across refreshes and sessions.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/products" className="btn-primary">Browse Products</Link>
              <Link to="/mood-ai" className="btn-outline">Try Mood Shop</Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-3">
              <AnimatePresence>
                {cartItems.map((item) => <CartItem key={item.id} item={item} />)}
              </AnimatePresence>
            </div>

            <div className="lg:col-span-1">
              <div className="card-glass p-6 rounded-2xl sticky top-24">
                <h3 className="text-lg font-display font-semibold text-white mb-5">Order Summary</h3>

                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Subtotal</span>
                    <span className="text-white">Rs {cartTotal.toLocaleString()}</span>
                  </div>
                  {cartDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-400">Discount</span>
                      <span className="text-green-400">-Rs {cartDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">Delivery</span>
                    <span className={deliveryFee === 0 ? 'text-green-400' : 'text-white'}>
                      {deliveryFee === 0 ? 'FREE' : `Rs ${deliveryFee}`}
                    </span>
                  </div>
                  <div className="border-t border-white/10 pt-3 flex justify-between font-bold">
                    <span className="text-white">Total</span>
                    <span className="text-white text-lg">Rs {finalTotal.toLocaleString()}</span>
                  </div>
                </div>

                <div className="mb-5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
                      <input
                        type="text"
                        placeholder="Coupon code"
                        value={coupon}
                        onChange={(event) => setCoupon(event.target.value)}
                        disabled={Boolean(couponCode)}
                        className="input-field pl-9 text-sm"
                      />
                    </div>
                    <button onClick={handleCoupon} disabled={Boolean(couponCode)} className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${couponCode ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-primary-600 hover:bg-primary-700 text-white'}`}>
                      {couponCode ? '✓' : 'Apply'}
                    </button>
                  </div>
                  {!couponCode && (
                    <p className="text-white/30 text-xs mt-2">
                      Try <span className="text-primary-400 cursor-pointer hover:text-primary-300" onClick={() => setCoupon('MOODY10')}>MOODY10</span> for 10% off
                    </p>
                  )}
                </div>

                <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate('/checkout')} className="w-full btn-primary flex items-center justify-center gap-2 py-4 text-base rounded-2xl">
                  Proceed to Checkout <FiArrowRight size={16} />
                </motion.button>

                <p className="text-white/30 text-xs text-center mt-3">Secure backend checkout and real order creation</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-20">
          <h2 className="text-2xl font-display font-bold text-white mb-6">You May Also Like</h2>
          {loadingSuggestions ? (
            <Loader />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {suggestions.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
