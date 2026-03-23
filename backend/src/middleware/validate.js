import { z } from 'zod'
import logger from '../utils/logger.js'

export const validate = (schema) => (req, res, next) => {
  try {
    const validatedData = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    })

    // Optionally attach validated data back to req to ensure type safety in controllers
    req.body = validatedData.body || req.body
    req.query = validatedData.query || req.query
    req.params = validatedData.params || req.params

    next()
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map((issue) => ({
        message: `${issue.path.join('.')} is ${issue.message}`,
      }))
      logger.warn('Validation error', { ...errorMessages[0], path: req.path })
      return res.status(400).json({
        message: 'Invalid request data',
        errors: errorMessages,
      })
    }
    next(error)
  }
}
