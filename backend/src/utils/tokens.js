import jwt from 'jsonwebtoken'

export function signAuthToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

export function verifyAuthToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET)
}
