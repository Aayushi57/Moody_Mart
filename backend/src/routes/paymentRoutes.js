import { Router } from 'express'
import { createStripeSession, stripeWebhook } from '../controllers/paymentController.js'
import { requireAuth } from '../middleware/auth.js'
import express from 'express'

const router = Router()

// Webhook needs raw body, we'll handle this in app.js or here
// If we handle here, we need to make sure express.json() doesn't consume it first
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook)

router.post('/create-checkout-session', requireAuth, createStripeSession)

export default router
