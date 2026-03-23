import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiCheckCircle, FiPackage, FiArrowRight, FiLoader } from 'react-icons/fi'
import { useCart } from '../context/CartContext'

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const { refreshCart } = useCart()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Clear cart and refresh state after successful payment
    const verify = async () => {
      await refreshCart()
      setLoading(false)
    }
    verify()
  }, [refreshCart])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-white/60">Verifying your payment...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-dark-900 flex items-center justify-center px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white/5 border border-white/10 rounded-[32px] p-8 text-center relative z-10 backdrop-blur-xl"
      >
        <div className="w-20 h-20 bg-green-500/20 border border-green-500/30 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <FiCheckCircle className="text-green-400" size={40} />
        </div>

        <h1 className="text-3xl font-display font-bold text-white mb-2">Payment Successful!</h1>
        <p className="text-white/40 mb-8">
          Thank you for your purchase. Your payment was processed securely via Stripe.
        </p>

        <div className="space-y-3 mb-8">
          <Link
            to="/profile"
            className="w-full flex items-center justify-center gap-2 py-4 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-primary-600/25"
          >
            <FiPackage size={18} /> View My Orders
          </Link>
          <Link
            to="/products"
            className="w-full flex items-center justify-center gap-2 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/10"
          >
            Continue Shopping <FiArrowRight size={18} />
          </Link>
        </div>

        <p className="text-white/20 text-xs font-mono lowercase">
          Session ID: {sessionId?.slice(0, 20)}...
        </p>
      </motion.div>
    </div>
  )
}
