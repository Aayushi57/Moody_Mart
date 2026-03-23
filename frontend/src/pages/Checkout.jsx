import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiMapPin,
  FiCreditCard,
  FiCheck,
  FiChevronRight,
  FiLock,
  FiTag,
  FiTruck,
  FiArrowLeft,
  FiSmartphone,
} from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { createOrder } from '../services/orderService'
import { createCheckoutSession } from '../services/paymentService'

const STEPS = ['Delivery', 'Payment', 'Review']

const paymentMethods = [
  { id: 'card', label: 'Credit / Debit Card', icon: FiCreditCard, desc: 'Securely reuse saved masked card details' },
  { id: 'upi', label: 'UPI', icon: FiSmartphone, desc: 'Reuse your last UPI ID next time' },
  { id: 'cod', label: 'Cash on Delivery', icon: FiTruck, desc: 'Pay when you receive the order' },
]

export default function Checkout() {
  const {
    cartItems,
    cartTotal,
    cartDiscount,
    deliveryFee,
    finalTotal,
    couponCode,
    applyCoupon,
    refreshCart,
  } = useCart()
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const { formatCurrency } = useStore()
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [coupon, setCoupon] = useState(couponCode || '')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [placing, setPlacing] = useState(false)
  const [useSavedCard, setUseSavedCard] = useState(false)
  const [address, setAddress] = useState({
    fullName: '',
    email: '',
    phone: '',
    pincode: '',
    line1: '',
    city: '',
    state: 'Maharashtra',
    landmark: '',
  })
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })
  const [upi, setUpi] = useState({ id: '' })

  const savedAddress = useMemo(
    () => user?.addresses?.find((entry) => entry.isDefault) || user?.addresses?.[0] || null,
    [user],
  )
  const savedCard = user?.savedCheckout?.card?.last4 ? user.savedCheckout.card : null
  const savedUpiId = user?.savedCheckout?.upi?.id || ''

  useEffect(() => {
    setCoupon(couponCode || '')
  }, [couponCode])

  useEffect(() => {
    if (!user) return

    setAddress((current) => ({
      ...current,
      fullName: savedAddress?.fullName || current.fullName || user.name || '',
      email: savedAddress?.email || current.email || user.email || '',
      phone: savedAddress?.phone || current.phone || user.phone || '',
      pincode: savedAddress?.pincode || current.pincode || '',
      line1: savedAddress?.line1 || current.line1 || '',
      city: savedAddress?.city || current.city || '',
      state: savedAddress?.state || current.state || 'Maharashtra',
      landmark: savedAddress?.landmark || current.landmark || '',
    }))

    if (user.savedCheckout?.lastPaymentMethod) {
      setPaymentMethod(user.savedCheckout.lastPaymentMethod)
    }

    if (savedCard) {
      setCard((current) => ({
        ...current,
        number: savedCard.last4 ? `**** **** **** ${savedCard.last4}` : current.number,
        name: savedCard.holderName || current.name,
        expiry: savedCard.expiry || current.expiry,
        cvv: '',
      }))
      setUseSavedCard(true)
    }

    if (savedUpiId) {
      setUpi({ id: savedUpiId })
    }
  }, [savedAddress, savedCard, savedUpiId, user])

  const handleCoupon = async () => {
    try {
      await applyCoupon(coupon)
      toast('Coupon applied successfully.', 'success')
    } catch (error) {
      toast(error?.response?.data?.message || 'Invalid coupon code.', 'error')
    }
  }

  const validateAddress = () => {
    const { fullName, phone, pincode, line1, city, email } = address
    if (!fullName || !phone || !pincode || !line1 || !city) {
      toast('Please fill all required address fields.', 'error')
      return false
    }

    if (!user && !email) {
      toast('Email is required for guest checkout.', 'error')
      return false
    }

    return true
  }

  const validatePayment = () => {
    if (paymentMethod === 'card' && !(useSavedCard && savedCard)) {
      if (!card.number || !card.name || !card.expiry || !card.cvv) {
        toast('Please fill all card details.', 'error')
        return false
      }
    }

    if (paymentMethod === 'upi' && (!upi.id || !upi.id.includes('@'))) {
      toast('Enter a valid UPI ID.', 'error')
      return false
    }

    return true
  }

  const nextStep = () => {
    if (step === 0 && !validateAddress()) return
    if (step === 1 && !validatePayment()) return
    setStep((current) => current + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reviewPaymentLabel =
    paymentMethod === 'card'
      ? useSavedCard && savedCard
        ? `${savedCard.brand || 'Card'} ending ${savedCard.last4}`
        : `Card ending ${String(card.number || '').replace(/\D/g, '').slice(-4) || 'XXXX'}`
      : paymentMethod === 'upi'
        ? `UPI: ${upi.id}`
        : 'Cash on Delivery'

  const placeOrder = async () => {
    setPlacing(true)

    try {
      const order = await createOrder({
        paymentMethod,
        saveAddress: Boolean(user),
        savePaymentDetails: Boolean(user),
        address,
        paymentDetails:
          paymentMethod === 'card'
            ? useSavedCard && savedCard
              ? { savedCard: true }
              : card
            : paymentMethod === 'upi'
              ? upi
              : {},
      })

      await refreshCart()
      await refreshUser().catch(() => {})

      if (paymentMethod === 'card') {
        const { url } = await createCheckoutSession(order._id)
        window.location.href = url
        return
      }

      toast('Order placed successfully.', 'success')
      navigate(`/order-success?order=${order.orderNumber}`)
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to place order.', 'error')
    } finally {
      setPlacing(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="pt-24 min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-display font-bold text-white mb-3">Your cart is empty</h2>
        <Link to="/products" className="btn-primary mt-2">Shop Now</Link>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/cart" className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all">
            <FiArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Checkout</h1>
            <p className="text-white/40 text-sm">
              {cartItems.length} item{cartItems.length > 1 ? 's' : ''} | {formatCurrency(finalTotal)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-0 mb-10 max-w-sm">
          {STEPS.map((label, index) => (
            <div key={label} className="flex items-center flex-1 last:flex-none">
              <button onClick={() => index < step && setStep(index)} className="flex flex-col items-center gap-1.5 group">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${index < step ? 'bg-green-500 text-white' : index === step ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/40' : 'bg-white/5 text-white/30'}`}>
                  {index < step ? <FiCheck size={15} /> : index + 1}
                </div>
                <span className={`text-xs font-medium ${index === step ? 'text-white' : 'text-white/30'}`}>{label}</span>
              </button>
              {index < STEPS.length - 1 && <div className={`flex-1 h-px mx-2 mb-4 transition-all duration-500 ${index < step ? 'bg-green-500/50' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div key="step0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="card-glass p-6 rounded-2xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-primary-600/15 border border-primary-600/20 flex items-center justify-center">
                      <FiMapPin size={15} className="text-primary-400" />
                    </div>
                    <h2 className="text-white font-display font-semibold text-lg">Delivery Address</h2>
                  </div>

                  {savedAddress && (
                    <div className="mb-5 rounded-2xl border border-primary-600/20 bg-primary-600/10 px-4 py-3 text-sm text-white/70">
                      Using your saved checkout address. You can edit any field before placing the order.
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { label: 'Full Name *', key: 'fullName', placeholder: 'Ananya Sharma' },
                      { label: 'Email *', key: 'email', placeholder: 'you@example.com', type: 'email' },
                      { label: 'Phone Number *', key: 'phone', placeholder: '9876543210', type: 'tel' },
                      { label: 'Pincode *', key: 'pincode', placeholder: '400001', type: 'text' },
                      { label: 'City *', key: 'city', placeholder: 'Mumbai' },
                      { label: 'Street Address *', key: 'line1', placeholder: 'House no., Street, Area', col: 2 },
                      { label: 'Landmark', key: 'landmark', placeholder: 'Near Metro Station (optional)', col: 2 },
                    ].map((field) => (
                      <div key={field.key} className={field.col === 2 ? 'sm:col-span-2' : ''}>
                        <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">{field.label}</label>
                        <input
                          type={field.type || 'text'}
                          placeholder={field.placeholder}
                          value={address[field.key]}
                          onChange={(event) => setAddress((current) => ({ ...current, [field.key]: event.target.value }))}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">State</label>
                      <select value={address.state} onChange={(event) => setAddress((current) => ({ ...current, state: event.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary-500 appearance-none">
                        {['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'West Bengal', 'Rajasthan', 'Uttar Pradesh', 'Telangana', 'Kerala'].map((state) => (
                          <option key={state} value={state} className="bg-dark-700">{state}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button onClick={nextStep} className="btn-primary mt-6 flex items-center gap-2 text-sm py-3 px-6 rounded-xl">
                    Continue to Payment <FiChevronRight size={15} />
                  </button>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-4">
                  <div className="card-glass p-6 rounded-2xl">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-9 h-9 rounded-xl bg-primary-600/15 border border-primary-600/20 flex items-center justify-center">
                        <FiCreditCard size={15} className="text-primary-400" />
                      </div>
                      <h2 className="text-white font-display font-semibold text-lg">Payment Method</h2>
                    </div>

                    <div className="space-y-3 mb-6">
                      {paymentMethods.map((method) => (
                        <button
                          key={method.id}
                          onClick={() => {
                            setPaymentMethod(method.id)
                            if (method.id === 'card' && savedCard) {
                              setUseSavedCard(true)
                            }
                          }}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${paymentMethod === method.id ? 'bg-primary-600/10 border-primary-600/40' : 'bg-white/3 border-white/8 hover:border-white/20'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === method.id ? 'bg-primary-600/20' : 'bg-white/5'}`}>
                            <method.icon size={18} className={paymentMethod === method.id ? 'text-primary-400' : 'text-white/40'} />
                          </div>
                          <div className="flex-1">
                            <p className={`font-medium text-sm ${paymentMethod === method.id ? 'text-white' : 'text-white/70'}`}>{method.label}</p>
                            <p className="text-white/30 text-xs">{method.desc}</p>
                          </div>
                        </button>
                      ))}
                    </div>

                    <AnimatePresence mode="wait">
                      {paymentMethod === 'card' && (
                        <motion.div key="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4 pt-2 border-t border-white/5">
                          {savedCard && (
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                  <p className="text-white text-sm font-medium">Saved card available</p>
                                  <p className="text-white/40 text-xs mt-1">
                                    {savedCard.brand || 'Card'} ending {savedCard.last4}
                                    {savedCard.expiry ? ` | Exp ${savedCard.expiry}` : ''}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setUseSavedCard((current) => !current)}
                                  className="text-primary-400 hover:text-primary-300 text-sm"
                                >
                                  {useSavedCard ? 'Use different card' : 'Use saved card'}
                                </button>
                              </div>
                            </div>
                          )}

                          {!useSavedCard && (
                            <>
                              <input placeholder="Card Number" value={card.number} onChange={(event) => setCard((current) => ({ ...current, number: event.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all font-mono tracking-widest" />
                              <input placeholder="Cardholder Name" value={card.name} onChange={(event) => setCard((current) => ({ ...current, name: event.target.value.toUpperCase() }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all uppercase tracking-wider" />
                              <div className="grid grid-cols-2 gap-4">
                                <input placeholder="MM / YY" value={card.expiry} onChange={(event) => setCard((current) => ({ ...current, expiry: event.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all font-mono" />
                                <input placeholder="CVV" type="password" value={card.cvv} onChange={(event) => setCard((current) => ({ ...current, cvv: event.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" />
                              </div>
                            </>
                          )}

                          <div className="flex items-center gap-2 text-white/30 text-xs">
                            <FiLock size={11} /> Only masked card details are saved for future checkout. Full card number and CVV are never stored.
                          </div>
                        </motion.div>
                      )}

                      {paymentMethod === 'upi' && (
                        <motion.div key="upi" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="pt-2 border-t border-white/5 space-y-3">
                          <input placeholder="yourname@upi" value={upi.id} onChange={(event) => setUpi({ id: event.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" />
                          {savedUpiId && (
                            <p className="text-white/30 text-xs">Your last checkout UPI ID has been prefilled for faster payment.</p>
                          )}
                        </motion.div>
                      )}

                      {paymentMethod === 'cod' && (
                        <motion.div key="cod" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="pt-4 border-t border-white/5">
                          <div className="flex items-start gap-3 p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl">
                            <FiTruck className="text-yellow-400 flex-shrink-0 mt-0.5" size={16} />
                            <div>
                              <p className="text-yellow-300 text-sm font-medium">Cash on Delivery selected</p>
                              <p className="text-white/40 text-xs mt-1">Your order will be stored in the database and you can pay when it arrives.</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(0)} className="px-5 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm transition-all flex items-center gap-2">
                      <FiArrowLeft size={14} /> Back
                    </button>
                    <button onClick={nextStep} className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm py-3 rounded-xl">
                      Review Order <FiChevronRight size={15} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="space-y-4">
                  <div className="card-glass p-5 rounded-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <FiMapPin size={14} className="text-primary-400" />
                        <span className="text-white font-semibold text-sm">Deliver to</span>
                      </div>
                      <button onClick={() => setStep(0)} className="text-primary-400 hover:text-primary-300 text-xs">Change</button>
                    </div>
                    <p className="text-white font-medium text-sm">{address.fullName} | {address.phone}</p>
                    <p className="text-white/50 text-sm mt-0.5">{address.line1}{address.landmark ? `, ${address.landmark}` : ''}, {address.city} - {address.pincode}, {address.state}</p>
                  </div>

                  <div className="card-glass p-5 rounded-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <FiCreditCard size={14} className="text-primary-400" />
                        <span className="text-white font-semibold text-sm">Payment</span>
                      </div>
                      <button onClick={() => setStep(1)} className="text-primary-400 hover:text-primary-300 text-xs">Change</button>
                    </div>
                    <p className="text-white/70 text-sm">{reviewPaymentLabel}</p>
                  </div>

                  <div className="card-glass p-5 rounded-2xl">
                    <p className="text-white font-semibold text-sm mb-4">Order Items ({cartItems.length})</p>
                    <div className="space-y-3">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                          <img src={item.image} alt={item.title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium line-clamp-1">{item.title}</p>
                            <p className="text-white/40 text-xs">Qty: {item.quantity}</p>
                          </div>
                          <span className="text-white font-semibold text-sm">{formatCurrency(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="px-5 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm transition-all flex items-center gap-2">
                      <FiArrowLeft size={14} /> Back
                    </button>
                    <motion.button whileTap={{ scale: 0.98 }} onClick={placeOrder} disabled={placing} className="flex-1 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 text-sm hover:shadow-xl hover:shadow-primary-600/30 transition-all disabled:opacity-70">
                      {placing ? (
                        <>
                          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                          Placing Order...
                        </>
                      ) : (
                        <>
                          <FiLock size={14} /> Place Order | {formatCurrency(finalTotal)}
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="card-glass p-5 rounded-2xl sticky top-24">
              <h3 className="text-white font-display font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-2.5">
                    <div className="relative flex-shrink-0">
                      <img src={item.image} alt={item.title} className="w-10 h-10 rounded-lg object-cover" />
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary-600 rounded-full text-white text-[9px] flex items-center justify-center font-bold">{item.quantity}</span>
                    </div>
                    <p className="text-white/70 text-xs flex-1 line-clamp-2">{item.title}</p>
                    <span className="text-white text-xs font-semibold flex-shrink-0">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="mb-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={13} />
                    <input type="text" placeholder="Coupon code" value={coupon} onChange={(event) => setCoupon(event.target.value)} disabled={Boolean(couponCode)} className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white text-xs placeholder-white/20 focus:outline-none focus:border-primary-500 disabled:opacity-50" />
                  </div>
                  <button onClick={handleCoupon} disabled={Boolean(couponCode)} className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-all flex-shrink-0 ${couponCode ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-primary-600 hover:bg-primary-700 text-white'}`}>
                    {couponCode ? <FiCheck size={13} /> : 'Apply'}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-white/5 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Subtotal</span>
                  <span className="text-white">{formatCurrency(cartTotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-400">Discount</span>
                    <span className="text-green-400">{formatCurrency(-cartDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Delivery</span>
                  <span className={deliveryFee === 0 ? 'text-green-400' : 'text-white'}>
                    {deliveryFee === 0 ? 'FREE' : formatCurrency(deliveryFee)}
                  </span>
                </div>
                <div className="border-t border-white/5 pt-3 flex justify-between font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-white text-lg">{formatCurrency(finalTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
