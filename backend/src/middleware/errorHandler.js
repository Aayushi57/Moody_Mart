import logger from '../utils/logger.js'

export function notFoundHandler(req, res) {
  logger.warn(`Route not found: ${req.method} ${req.originalUrl}`)
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(err, req, res, _next) {
  logger.error(err.message, { stack: err.stack, path: req.path, method: req.method })

  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid identifier supplied.' })
  }

  if (err?.name === 'ValidationError') {
    const message = Object.values(err.errors || {})
      .map((entry) => entry.message)
      .filter(Boolean)
      .join(' ')

    return res.status(400).json({
      message: message || 'Validation failed.',
    })
  }

  if (err?.code === 11000) {
    return res.status(409).json({ message: 'A record with these details already exists.' })
  }

  const status = err.statusCode || 500

  res.status(status).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}
