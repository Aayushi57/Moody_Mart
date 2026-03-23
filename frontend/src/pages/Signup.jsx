import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiZap, FiCheck } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const benefits = [
  'Mood-powered recommendations',
  'Persistent cart and wishlist',
  'Order tracking and history',
  'Secure account management',
]

export default function Signup() {
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      await signup(form)
      toast('Verification code sent to your email.', 'success')
      navigate('/verify-otp', { state: { email: form.email } })
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to create account.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex">
      <div className="flex-1 flex items-center justify-center p-6 order-1 lg:order-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <FiZap className="text-white" size={14} />
            </div>
            <span className="font-display font-bold text-xl text-white">
              Moody<span className="text-primary-400">Mart</span>
            </span>
          </Link>

          <h1 className="text-3xl font-display font-bold text-white mb-2">Create account</h1>
          <p className="text-white/40 mb-8">Turn the frontend into your live shopping account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/60 text-sm font-medium mb-2 block">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input type="text" placeholder="Your name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="input-field pl-11" required />
              </div>
            </div>
            <div>
              <label className="text-white/60 text-sm font-medium mb-2 block">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input type="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="input-field pl-11" required />
              </div>
            </div>
            <div>
              <label className="text-white/60 text-sm font-medium mb-2 block">Password</label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input type={showPass ? 'text' : 'password'} placeholder="Min. 8 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="input-field pl-11 pr-11" required minLength={8} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <p className="text-white/30 text-xs">
              By signing up, you agree to the application terms and privacy policy used by this backend.
            </p>

            <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading} className="w-full btn-primary py-4 text-base rounded-2xl flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                  Creating account...
                </>
              ) : 'Create Account'}
            </motion.button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-sm">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <button type="button" className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl border border-white/10 text-white/80 opacity-60 cursor-not-allowed font-medium">
            <FcGoogle size={20} />
            Google signup not configured yet
          </button>

          <p className="text-center text-white/40 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium">Sign in</Link>
          </p>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-col justify-center w-1/2 relative overflow-hidden p-12 order-2 lg:order-1">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 via-dark-900 to-primary-900/40" />
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/3 w-56 h-56 bg-primary-600/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2 mb-16">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <FiZap className="text-white" size={16} />
            </div>
            <span className="font-display font-bold text-2xl text-white">
              Moody<span className="text-primary-400">Mart</span>
            </span>
          </Link>
          <h2 className="text-4xl font-display font-bold text-white mb-4 leading-tight">Shop smarter with a real backend</h2>
          <p className="text-white/50 mb-10 text-lg">Your cart, wishlist, account, and orders now persist through the API instead of browser-only demo state.</p>
          <div className="space-y-4">
            {benefits.map((benefit, i) => (
              <motion.div key={benefit} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-primary-600/30 border border-primary-600/50 flex items-center justify-center flex-shrink-0">
                  <FiCheck size={12} className="text-primary-400" />
                </div>
                <span className="text-white/70">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
