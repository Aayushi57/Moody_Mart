import User from '../models/User.js'
import { mergeGuestDataIntoUser } from '../utils/commerce.js'
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { serializeUser } from '../utils/serializers.js'
import { signAuthToken } from '../utils/tokens.js'
import { sendOTP } from '../utils/email.js'
import crypto from 'crypto'
import logger from '../utils/logger.js'

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  const existingUser = await User.findOne({ email: email.toLowerCase() })
  if (existingUser) {
    if (existingUser.status !== 'inactive') {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }
    // If user is inactive, let's update their details and re-send OTP
    existingUser.name = name
    existingUser.passwordHash = await User.hashPassword(password)
    const otp = generateOTP()
    existingUser.otp = {
      code: otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 mins
      type: 'signup',
    }
    await existingUser.save()
    await sendOTP(email, otp)
    return res.status(200).json({ message: 'Verification code sent to your email.' })
  }

  const otp = generateOTP()
  const passwordHash = await User.hashPassword(password)
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    status: 'inactive',
    otp: {
      code: otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      type: 'signup',
    },
  })

  await sendOTP(email, otp)

  res.status(201).json({
    message: 'Account created. Please verify your email.',
    email: user.email,
  })
})

export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body

  const user = await User.findOne({ email: email.toLowerCase() })
  if (!user || user.status === 'blocked') {
    return res.status(404).json({ message: 'User not found or blocked.' })
  }

  if (!user.otp || user.otp.code !== otp || user.otp.expiresAt < new Date()) {
    return res.status(400).json({ message: 'Invalid or expired OTP.' })
  }

  user.status = 'active'
  user.otp = { code: '', expiresAt: null, type: 'signup' }
  await user.save()

  // Auto-login after verification
  await mergeGuestDataIntoUser(user._id, req.cookies?.[process.env.GUEST_COOKIE_NAME || 'moodymart_guest'])

  const token = signAuthToken(user._id.toString())
  setAuthCookie(res, token)

  res.json({
    message: 'Email verified successfully.',
    user: serializeUser(user),
  })
})

export const resendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body
  const user = await User.findOne({ email: email.toLowerCase() })

  if (!user) {
    return res.status(404).json({ message: 'User not found.' })
  }

  const otp = generateOTP()
  user.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    type: 'signup',
  }
  await user.save()
  await sendOTP(email, otp)

  res.json({ message: 'New verification code sent.' })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password, adminOnly = false } = req.body

  const user = await User.findOne({ email: email.toLowerCase() })
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }

  if (user.status === 'inactive') {
    return res.status(403).json({ message: 'Please verify your email first.', code: 'EMAIL_UNVERIFIED' })
  }

  if (user.status === 'blocked') {
    return res.status(403).json({
      message: 'This account is blocked. Please contact support.',
      code: 'ACCOUNT_BLOCKED',
    })
  }

  const isMatch = await user.comparePassword(password)
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }

  if (adminOnly && user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' })
  }

  user.lastLoginAt = new Date()
  await user.save()

  await mergeGuestDataIntoUser(user._id, req.cookies?.[process.env.GUEST_COOKIE_NAME || 'moodymart_guest'])

  const token = signAuthToken(user._id.toString())
  setAuthCookie(res, token)

  res.json({
    message: 'Logged in successfully.',
    user: serializeUser(user),
  })
})

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res)
  res.json({ message: 'Logged out successfully.' })
})

export const me = asyncHandler(async (req, res) => {
  if (req.user?.status === 'blocked') {
    return res.status(403).json({
      message: 'This account is blocked. Please contact support.',
      code: 'ACCOUNT_BLOCKED',
    })
  }

  res.json({
    user: req.user ? serializeUser(req.user) : null,
  })
})

export const socialLogin = asyncHandler(async (req, res) => {
  // Placeholder for Google/Social Login logic
  logger.info('Social login attempt', { provider: req.body.provider })
  res.status(501).json({ message: 'Social login is not fully configured yet.' })
})
