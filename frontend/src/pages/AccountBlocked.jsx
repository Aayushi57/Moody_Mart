import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiAlertTriangle, FiLogOut, FiMail, FiPhone } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'

export default function AccountBlocked() {
  const { blockedAccount, logout } = useAuth()
  const { settings } = useStore()

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl rounded-3xl border border-red-500/20 bg-dark-700/90 p-8 shadow-2xl"
      >
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
          <FiAlertTriangle size={28} className="text-red-400" />
        </div>

        <h1 className="text-3xl font-display font-bold text-white mb-3">Account Blocked</h1>
        <p className="text-white/60 leading-relaxed mb-6">
          {blockedAccount?.message || 'Your account has been blocked by the admin team. Please contact support to reactivate access.'}
        </p>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3 mb-6">
          <p className="text-white font-medium">{settings.storeName} Support</p>
          <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-3 text-white/60 hover:text-white transition-colors">
            <FiMail size={15} className="text-primary-400" />
            {settings.supportEmail}
          </a>
          <a href={`tel:${settings.supportPhone}`} className="flex items-center gap-3 text-white/60 hover:text-white transition-colors">
            <FiPhone size={15} className="text-primary-400" />
            {settings.supportPhone}
          </a>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={logout}
            className="btn-primary flex items-center justify-center gap-2 py-3.5 rounded-2xl sm:flex-1"
          >
            <FiLogOut size={15} /> Sign Out
          </button>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 transition-all sm:flex-1"
          >
            Back to Home
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
