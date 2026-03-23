import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiEye, FiEyeOff, FiZap, FiShield } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function AdminLogin() {
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { adminLogin } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await adminLogin(form)
      toast('Admin login successful.', 'success')
      navigate('/admin/dashboard')
    } catch (requestError) {
      const message = requestError?.response?.data?.message || 'Unable to access the dashboard.'
      setError(message)
      toast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-6">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary-600/30">
            <FiZap className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-display font-bold text-white mb-1">MoodyMart Admin</h1>
          <p className="text-white/40 text-sm">Sign in to your dashboard</p>
        </div>

        <div className="bg-dark-700 border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-2 bg-primary-600/10 border border-primary-600/20 rounded-xl px-4 py-3 mb-6">
            <FiShield size={14} className="text-primary-400 flex-shrink-0" />
            <p className="text-primary-300 text-xs">Use the seeded admin credentials from the backend seed command or your configured admin account.</p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4">
              <p className="text-red-400 text-sm">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Email</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={15} />
                <input type="email" value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" required />
              </div>
            </div>

            <div>
              <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={15} />
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-11 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" required />
                <button type="button" onClick={() => setShowPass((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
                  {showPass ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading} className="w-full btn-primary py-3.5 rounded-xl flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                  Signing in...
                </>
              ) : (
                <>
                  <FiShield size={15} /> Access Dashboard
                </>
              )}
            </motion.button>
          </form>

          <div className="border-t border-white/5 pt-5 mt-6 flex items-center justify-between text-sm">
            <Link to="/" className="text-white/30 hover:text-white transition-colors text-xs">← Back to Store</Link>
            <Link to="/login" className="text-primary-400 hover:text-primary-300 transition-colors text-xs">Customer Login</Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
