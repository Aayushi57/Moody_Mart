import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiPackage, FiHeart, FiSettings, FiLogOut, FiMapPin, FiEdit2 } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import Loader from '../components/Loader'
import { getProfile, updatePreferences, updateProfile } from '../services/profileService'
import { getMyOrders } from '../services/orderService'

const tabs = [
  { id: 'orders', label: 'Orders', icon: FiPackage },
  { id: 'wishlist', label: 'Wishlist', icon: FiHeart },
  { id: 'settings', label: 'Settings', icon: FiSettings },
]

export default function Profile() {
  const [activeTab, setActiveTab] = useState('orders')
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const { wishlist } = useCart()
  const { logout } = useAuth()
  const { toast } = useToast()
  const { formatCurrency } = useStore()

  useEffect(() => {
    let active = true

    async function loadProfile() {
      setLoading(true)
      try {
        const [profileData, orderData] = await Promise.all([getProfile(), getMyOrders()])
        if (!active) return

        setProfile(profileData)
        setOrders(orderData)
        setForm({
          name: profileData.user.name || '',
          email: profileData.user.email || '',
          phone: profileData.user.phone || '',
        })
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile().catch(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  const defaultAddress = useMemo(
    () => profile?.user?.addresses?.find((address) => address.isDefault) || profile?.user?.addresses?.[0],
    [profile],
  )
  const savedPayment = profile?.user?.savedCheckout

  const handleProfileSave = async () => {
    try {
      const response = await updateProfile(form)
      setProfile((current) => ({ ...current, user: response.user }))
      toast('Profile updated successfully.', 'success')
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to save profile.', 'error')
    }
  }

  const handlePreferenceSave = async (key, value) => {
    try {
      const response = await updatePreferences({ [key]: value })
      setProfile((current) => ({
        ...current,
        user: {
          ...current.user,
          preferences: {
            ...current.user.preferences,
            ...response.preferences,
          },
        },
      }))
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to update preferences.', 'error')
    }
  }

  const handleLogout = async () => {
    await logout()
  }

  if (loading) {
    return <Loader />
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="card-glass p-6 rounded-2xl mb-4 text-center">
              <div className="relative inline-block mb-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-3xl mx-auto">
                  {profile.user.name?.[0] || 'U'}
                </div>
                <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center">
                  <FiEdit2 size={11} className="text-white" />
                </button>
              </div>
              <h2 className="text-white font-display font-bold text-lg">{profile.user.name}</h2>
              <p className="text-white/40 text-sm mb-3">{profile.user.email}</p>
              <div className="flex justify-center gap-3 text-sm">
                <div className="text-center">
                  <div className="text-white font-bold">{orders.length}</div>
                  <div className="text-white/40 text-xs">Orders</div>
                </div>
                <div className="w-px bg-white/10" />
                <div className="text-center">
                  <div className="text-white font-bold">{wishlist.length}</div>
                  <div className="text-white/40 text-xs">Wishlist</div>
                </div>
              </div>
            </div>

            <div className="card-glass rounded-2xl overflow-hidden">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary-600/20 text-primary-400 border-r-2 border-primary-600'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-white/60 hover:text-red-400 hover:bg-red-500/5 transition-all border-t border-white/5"
              >
                <FiLogOut size={16} />
                Sign Out
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            {activeTab === 'orders' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-2xl font-display font-bold text-white mb-6">My Orders</h2>
                <div className="space-y-4">
                  {orders.map((order, index) => (
                    <motion.div
                      key={order.orderNumber}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className="card-glass p-5 rounded-2xl hover:border-primary-600/30 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-primary-600/10 border border-primary-600/20 rounded-xl flex items-center justify-center">
                            <FiPackage className="text-primary-400" size={18} />
                          </div>
                          <div>
                            <p className="text-white font-semibold">{order.orderNumber}</p>
                            <p className="text-white/40 text-sm">
                              {new Date(order.createdAt).toLocaleDateString('en-IN')} | {order.items.length} item{order.items.length > 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-white font-bold">{formatCurrency(order.total)}</span>
                          <span className="text-xs font-semibold px-3 py-1.5 rounded-full text-green-400 bg-green-500/10">
                            {order.status}
                          </span>
                          <Link to={`/order-success?order=${order.orderNumber}`} className="text-primary-400 hover:text-primary-300 text-sm">
                            View
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'wishlist' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-2xl font-display font-bold text-white mb-6">
                  My Wishlist
                  {wishlist.length > 0 && <span className="text-white/40 text-base font-normal ml-3">({wishlist.length} items)</span>}
                </h2>
                {wishlist.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {wishlist.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
                  </div>
                ) : (
                  <div className="text-center py-20 card-glass rounded-2xl">
                    <h3 className="text-white font-semibold text-lg mb-2">Your wishlist is empty</h3>
                    <p className="text-white/40 mb-6">Heart products you love to save them here</p>
                    <Link to="/products" className="btn-primary">Browse Products</Link>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-2xl font-display font-bold text-white mb-6">Account Settings</h2>
                <div className="space-y-6">
                  <div className="card-glass p-6 rounded-2xl">
                    <h3 className="text-white font-semibold mb-5">Personal Information</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {[
                        { label: 'Full Name', key: 'name' },
                        { label: 'Email', key: 'email' },
                        { label: 'Phone', key: 'phone' },
                      ].map((field) => (
                        <div key={field.key}>
                          <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">{field.label}</label>
                          <input
                            value={form[field.key] || ''}
                            onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                            className="input-field text-sm"
                          />
                        </div>
                      ))}
                    </div>
                    <button onClick={handleProfileSave} className="btn-primary mt-5">Save Changes</button>
                  </div>

                  <div className="card-glass p-6 rounded-2xl">
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="text-white font-semibold">Delivery Address</h3>
                      <button className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
                        <FiEdit2 size={12} /> Saved from checkout
                      </button>
                    </div>
                    {defaultAddress ? (
                      <div className="flex items-start gap-3 text-sm text-white/60">
                        <FiMapPin className="text-primary-400 mt-0.5 flex-shrink-0" size={16} />
                        <p>{defaultAddress.line1}, {defaultAddress.city} - {defaultAddress.pincode}, {defaultAddress.state}</p>
                      </div>
                    ) : (
                      <p className="text-white/40 text-sm">No saved address yet. Place an order to save one automatically.</p>
                    )}
                  </div>

                  <div className="card-glass p-6 rounded-2xl">
                    <h3 className="text-white font-semibold mb-3">Saved Payment</h3>
                    {savedPayment?.lastPaymentMethod === 'card' && savedPayment?.card?.last4 ? (
                      <p className="text-white/60 text-sm">
                        {savedPayment.card.brand || 'Card'} ending {savedPayment.card.last4}
                        {savedPayment.card.expiry ? ` | Exp ${savedPayment.card.expiry}` : ''}
                      </p>
                    ) : savedPayment?.lastPaymentMethod === 'upi' && savedPayment?.upi?.id ? (
                      <p className="text-white/60 text-sm">UPI: {savedPayment.upi.id}</p>
                    ) : (
                      <p className="text-white/40 text-sm">No saved payment method yet. Complete a checkout to save one securely.</p>
                    )}
                  </div>

                  <div className="card-glass p-6 rounded-2xl">
                    <h3 className="text-white font-semibold mb-5">Preferences</h3>
                    {[
                      { key: 'emailNotifications', label: 'Email notifications for new deals' },
                      { key: 'moodRecommendations', label: 'Mood-based recommendations' },
                      { key: 'wishlistSaleAlerts', label: 'Wishlist sale alerts' },
                    ].map((preference) => (
                      <div key={preference.key} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                        <span className="text-white/70 text-sm">{preference.label}</span>
                        <button
                          onClick={() => handlePreferenceSave(preference.key, !profile.user.preferences[preference.key])}
                          className={`w-10 h-6 rounded-full transition-all duration-200 ${
                            profile.user.preferences[preference.key] ? 'bg-primary-600' : 'bg-white/10'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white rounded-full transition-all duration-200 mx-1 ${
                              profile.user.preferences[preference.key] ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
