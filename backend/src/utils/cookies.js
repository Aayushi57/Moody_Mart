export function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production'

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  }
}

export function setAuthCookie(res, token) {
  res.cookie(process.env.COOKIE_NAME || 'moodymart_token', token, getCookieOptions())
}

export function clearAuthCookie(res) {
  res.clearCookie(process.env.COOKIE_NAME || 'moodymart_token', {
    ...getCookieOptions(),
    maxAge: 0,
  })
}

export function setGuestCookie(res, guestSessionId) {
  res.cookie(process.env.GUEST_COOKIE_NAME || 'moodymart_guest', guestSessionId, getCookieOptions())
}
