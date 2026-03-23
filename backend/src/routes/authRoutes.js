import { Router } from 'express'
import { login, logout, me, signup, verifyOTP, resendOTP, socialLogin } from '../controllers/authController.js'
import { validate } from '../middleware/validate.js'
import { signupSchema, loginSchema, verifyOtpSchema, resendOtpSchema } from '../validators/authValidator.js'

const router = Router()

router.post('/signup', validate(signupSchema), signup)
router.post('/login', validate(loginSchema), login)
router.post('/verify-otp', validate(verifyOtpSchema), verifyOTP)
router.post('/resend-otp', validate(resendOtpSchema), resendOTP)
router.post('/logout', logout)
router.post('/social', socialLogin)
router.get('/me', me)

export default router
