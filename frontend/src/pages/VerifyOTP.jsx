import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { verifyOTP, resendOTP } from '../services/authService'
import { useAuth } from '../context/AuthContext'

export default function VerifyOTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [timer, setTimer] = useState(60)
  
  const location = useLocation()
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const inputs = useRef([])

  const email = location.state?.email

  useEffect(() => {
    if (!email) {
      navigate('/signup')
      return
    }

    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(interval)
  }, [email, navigate])

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)

    if (value && index < 5) {
      inputs.current[index + 1].focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1].focus()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length < 6) {
      toast.error('Please enter 6 digit code')
      return
    }

    setLoading(true)
    try {
      const response = await verifyOTP({ email, otp: code })
      toast.success('Email verified successfully!')
      setUser(response.user)
      navigate('/') // Root path is the home page
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (timer > 0) return
    setResending(true)
    try {
      await resendOTP({ email })
      toast.success('New code sent to your email')
      setTimer(60)
    } catch (error) {
      toast.error('Failed to resend code')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-12 px-4 bg-background">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl shadow-2xl"
      >
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-white mb-2">Verify Email</h2>
          <p className="text-white/60">We sent a 6-digit code to <span className="text-primary-400 font-medium">{email}</span></p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex justify-between gap-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputs.current[idx] = el)}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl text-center text-2xl font-bold text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-primary-600/20 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-white/60 mb-2">Didn't receive code?</p>
          <button
            onClick={handleResend}
            disabled={timer > 0 || resending}
            className={`font-semibold ${timer > 0 ? 'text-white/30' : 'text-primary-400 hover:text-primary-300'} transition-all`}
          >
            {resending ? 'Sending...' : timer > 0 ? `Resend code in ${timer}s` : 'Resend Code'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
