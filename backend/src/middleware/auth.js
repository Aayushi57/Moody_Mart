import crypto from 'node:crypto'
import User from '../models/User.js'
import { setGuestCookie } from '../utils/cookies.js'
import { verifyAuthToken } from '../utils/tokens.js'

function blockedAccountResponse(res) {
  return res.status(403).json({
    message: 'This account is blocked. Please contact support.',
    code: 'ACCOUNT_BLOCKED',
  })
}

export async function attachUser(req, _res, next) {
  const token =
    req.cookies?.[process.env.COOKIE_NAME || 'moodymart_token'] ||
    req.headers.authorization?.replace('Bearer ', '')

  if (!token) {
    req.user = null
    return next()
  }

  try {
    const payload = verifyAuthToken(token)
    req.user = await User.findById(payload.sub)
  } catch {
    req.user = null
  }

  next()
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  if (req.user.status === 'blocked') {
    return blockedAccountResponse(res)
  }

  next()
}

export function requireAdmin(req, res, next) {
  if (req.user?.status === 'blocked') {
    return blockedAccountResponse(res)
  }

  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' })
  }

  next()
}

export function attachIdentity(req, res, next) {
  if (req.user) {
    req.identity = { type: 'user', userId: req.user._id.toString() }
    return next()
  }

  const cookieName = process.env.GUEST_COOKIE_NAME || 'moodymart_guest'
  let guestSessionId = req.cookies?.[cookieName]

  if (!guestSessionId) {
    guestSessionId = crypto.randomUUID()
    setGuestCookie(res, guestSessionId)
  }

  req.identity = { type: 'guest', guestSessionId }
  next()
}
