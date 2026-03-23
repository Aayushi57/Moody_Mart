import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiCheck, FiPackage, FiMapPin, FiCreditCard, FiArrowRight, FiHome, FiDownload, FiShare2 } from 'react-icons/fi'
import Loader from '../components/Loader'
import { useToast } from '../context/ToastContext'
import { useStore } from '../context/StoreContext'
import { buildApiUrl } from '../lib/apiUrl'
import { getOrder } from '../services/orderService'

function Confetti() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ['#4F46E5', '#6366F1', '#EC4899', '#F59E0B', '#10B981', '#a78bfa', '#f472b6']
    const pieces = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 3 + 1.5,
      angle: Math.random() * 360,
      spin: (Math.random() - 0.5) * 4,
      drift: (Math.random() - 0.5) * 1.5,
    }))

    let alive = true
    const draw = () => {
      if (!alive) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pieces.forEach((piece) => {
        ctx.save()
        ctx.translate(piece.x, piece.y)
        ctx.rotate((piece.angle * Math.PI) / 180)
        ctx.fillStyle = piece.color
        ctx.globalAlpha = 0.85
        ctx.fillRect(-piece.r / 2, -piece.r / 2, piece.r, piece.r * 1.6)
        ctx.restore()
        piece.y += piece.speed
        piece.x += piece.drift
        piece.angle += piece.spin
      })
      requestAnimationFrame(draw)
    }
    draw()
    const stop = setTimeout(() => {
      alive = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }, 4500)

    return () => {
      alive = false
      clearTimeout(stop)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-10" style={{ opacity: 0.75 }} />
}

const statusLabels = {
  confirmed: 'Order Confirmed',
  processing: 'Preparing',
  shipped: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export default function OrderSuccess() {
  const [searchParams] = useSearchParams()
  const orderNumber = searchParams.get('order')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { formatCurrency, settings } = useStore()

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false)
      return
    }

    getOrder(orderNumber)
      .then((response) => setOrder(response))
      .finally(() => setLoading(false))
  }, [orderNumber])

  const estimatedDate = useMemo(() => {
    if (!order?.createdAt) return ''
    const date = new Date(order.createdAt)
    date.setDate(date.getDate() + 4)
    return date.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })
  }, [order])

  if (loading) {
    return <Loader />
  }

  if (!order) {
    return (
      <div className="pt-24 pb-20 min-h-screen flex flex-col items-center justify-center">
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-2xl font-display font-bold text-white mb-3">Order not found</h2>
        <p className="text-white/40 mb-6">The order confirmation page needs a valid order number from the backend.</p>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    )
  }

  const steps = order.statusHistory.length
    ? order.statusHistory
    : [{ status: order.status, note: 'Order placed successfully.', createdAt: order.createdAt }]

  const handleShare = () => {
    navigator.clipboard?.writeText(`I just placed order ${order.orderNumber} on ${settings.storeName}.`)
    toast('Order details copied.', 'success')
  }

  const handleInvoiceDownload = () => {
    window.open(buildApiUrl(`/orders/${order.orderNumber}/invoice`), '_blank', 'noopener,noreferrer')
  }

  const paymentLabel =
    order.paymentMethod === 'card' && order.paymentSummary?.cardLast4
      ? `${order.paymentSummary.cardBrand || 'Card'} ending ${order.paymentSummary.cardLast4}`
      : order.paymentMethod === 'upi' && order.paymentSummary?.upiId
        ? `UPI: ${order.paymentSummary.upiId}`
        : order.paymentMethod.toUpperCase()

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen relative">
      <Confetti />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 relative z-20">
        <div className="text-center mb-10">
          <div className="relative inline-flex items-center justify-center mb-6">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }} className="w-24 h-24 rounded-3xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-2xl shadow-green-500/40">
              <FiCheck size={44} className="text-white" strokeWidth={3} />
            </motion.div>
          </div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-4xl font-display font-bold text-white mb-2">
            Order Placed!
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-white/50 text-base">
            Your order was created in the database and is now part of your real order history.
          </motion.p>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-gradient-to-br from-primary-600/15 to-purple-600/10 border border-primary-600/25 rounded-2xl p-5 mb-5 text-center">
          <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Order ID</p>
          <p className="text-primary-400 font-mono font-bold text-2xl tracking-wider mb-3">{order.orderNumber}</p>
          <div className="flex items-center justify-center gap-4 text-sm">
            <button onClick={handleShare} className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors">
              <FiShare2 size={13} /> Share
            </button>
            <span className="text-white/20">|</span>
            <button onClick={handleInvoiceDownload} className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors">
              <FiDownload size={13} /> Invoice
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Items', value: `${order.items.length} item${order.items.length > 1 ? 's' : ''}`, icon: FiPackage, color: 'text-primary-400' },
            { label: 'Total Paid', value: formatCurrency(order.total), icon: FiCreditCard, color: 'text-green-400' },
            { label: 'Payment', value: paymentLabel, icon: FiCreditCard, color: 'text-yellow-400' },
            { label: 'Delivery', value: order.deliveryFee === 0 ? 'Free' : formatCurrency(order.deliveryFee), icon: FiMapPin, color: 'text-blue-400' },
          ].map((detail, index) => (
            <motion.div key={detail.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.65 + index * 0.06 }} className="card-glass p-4 rounded-xl text-center">
              <detail.icon size={16} className={`${detail.color} mx-auto mb-1.5`} />
              <p className={`text-sm font-bold ${detail.color}`}>{detail.value}</p>
              <p className="text-white/30 text-xs mt-0.5">{detail.label}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }} className="card-glass p-5 rounded-2xl mb-5">
          <div className="flex items-center gap-2 mb-3">
            <FiMapPin size={14} className="text-primary-400" />
            <span className="text-white font-semibold text-sm">Delivery Address</span>
          </div>
          <p className="text-white/60 text-sm">
            {order.address.line1}, {order.address.city}, {order.address.state} - {order.address.pincode}
          </p>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <p className="text-white/50 text-xs">Estimated delivery by <strong className="text-white">{estimatedDate}</strong></p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="card-glass p-5 rounded-2xl mb-8">
          <h3 className="text-white font-semibold text-sm mb-5">Order Tracking</h3>
          <div className="space-y-5">
            {steps.map((step, index) => (
              <motion.div key={`${step.status}-${index}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 + index * 0.1 }} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 z-10 bg-green-500 shadow-lg shadow-green-500/30">
                  <FiCheck size={14} className="text-white" />
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="text-sm font-medium text-white">{statusLabels[step.status] || step.status}</p>
                  <p className="text-xs mt-0.5 text-white/50">{step.note}</p>
                  <p className="text-green-400 text-xs mt-1 font-medium">{new Date(step.createdAt).toLocaleString('en-IN')}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }} className="flex flex-col sm:flex-row gap-3">
          <Link to="/profile" className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 text-sm font-medium transition-all">
            <FiPackage size={15} /> View All Orders
          </Link>
          <Link to="/products" className="flex-1 btn-primary flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm">
            Continue Shopping <FiArrowRight size={15} />
          </Link>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-6 p-4 bg-gradient-to-r from-primary-600/10 to-purple-600/10 border border-primary-600/15 rounded-2xl flex items-center gap-4">
          <div className="text-3xl">✨</div>
          <div className="flex-1">
            <p className="text-white text-sm font-medium">Explore more with Mood Shop</p>
            <p className="text-white/40 text-xs">Tell us your mood and discover products you'll love</p>
          </div>
          <Link to="/mood-ai" className="flex-shrink-0 text-primary-400 hover:text-primary-300 text-xs font-semibold flex items-center gap-1">
            Try now <FiArrowRight size={12} />
          </Link>
        </motion.div>
      </div>
    </motion.div>
  )
}
