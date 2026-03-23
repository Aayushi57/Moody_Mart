import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiEye, FiEyeOff, FiZap } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Login() {
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      const user = await login({
        email: form.email,
        password: form.password,
      })
      toast(`Welcome back, ${user.name}!`, 'success')
      navigate(location.state?.from || (user.role === 'admin' ? '/admin/dashboard' : '/'), { replace: true })
    } catch (error) {
      if (error?.response?.data?.code === 'EMAIL_UNVERIFIED') {
        toast('Please verify your email.', 'info')
        navigate('/verify-otp', { state: { email: form.email } })
      } else {
        toast(error?.response?.data?.message || 'Unable to sign in.', 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex">
      <div className="hidden lg:flex flex-col justify-between w-1/2 relative overflow-hidden p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/60 via-dark-900 to-purple-900/40" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <FiZap className="text-white" size={16} />
            </div>
            <span className="font-display font-bold text-2xl text-white">
              Moody<span className="text-primary-400">Mart</span>
            </span>
          </Link>
        </div>
        <div className="relative z-10">
          <div className="space-y-6">
            {[
              { emoji: '😊', mood: 'Happy', text: 'Colorful fashion and accessories' },
              { emoji: '📚', mood: 'Study', text: 'Books, tech and focus tools' },
              { emoji: '🌿', mood: 'Relax', text: 'Skincare, candles and teas' },
            ].map((item, i) => (
              <motion.div key={item.mood} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.15 }} className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl">
                <span className="text-3xl">{item.emoji}</span>
                <div>
                  <p className="text-white font-semibold">{item.mood} Mood</p>
                  <p className="text-white/50 text-sm">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="relative z-10">
          <p className="text-white/30 text-sm">© 2026 MoodyMart</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
              <FiZap className="text-white" size={14} />
            </div>
            <span className="font-display font-bold text-xl text-white">
              Moody<span className="text-primary-400">Mart</span>
            </span>
          </Link>

          <h1 className="text-3xl font-display font-bold text-white mb-2">Welcome back!</h1>
          <p className="text-white/40 mb-8">Sign in to continue your mood shopping journey</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-white/60 text-sm font-medium mb-2 block">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input type="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="input-field pl-11" required />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-white/60 text-sm font-medium">Password</label>
                <span className="text-primary-400 text-sm">Secure backend login</span>
              </div>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="input-field pl-11 pr-11" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="remember" checked={form.remember} onChange={(event) => setForm({ ...form, remember: event.target.checked })} className="w-4 h-4 accent-primary-500 rounded" />
              <label htmlFor="remember" className="text-white/50 text-sm cursor-pointer">Keep this session active</label>
            </div>

            <motion.button whileTap={{ scale: 0.98 }} type="submit" disabled={loading} className="w-full btn-primary py-4 text-base rounded-2xl flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                  Signing in...
                </>
              ) : 'Sign In'}
            </motion.button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-sm">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <button type="button" className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl border border-white/10 text-white/80 opacity-60 cursor-not-allowed font-medium">
            <FcGoogle size={20} />
            Google login not configured yet
          </button>

          <p className="text-center text-white/40 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-medium">Sign up free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
