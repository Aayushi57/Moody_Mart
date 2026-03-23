import Stripe from 'stripe'
import Order from '../models/Order.js'
import logger from '../utils/logger.js'

let stripe = null
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
}

export const createStripeSession = async (req, res) => {
  if (!stripe) {
    return res.status(501).json({ message: 'Stripe is not configured on the server.' })
  }

  const { orderId } = req.body
  const order = await Order.findById(orderId).populate('items.product')

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' })
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: order.items.map(item => ({
        price_data: {
          currency: 'inr',
          product_data: {
            name: item.productTitle,
            images: [item.productImageUrl],
          },
          unit_amount: Math.round(item.unitPrice * 100),
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`,
      cancel_url: `${process.env.CLIENT_URL}/checkout?cancelled=true`,
      metadata: {
        orderId: order._id.toString(),
      },
      customer_email: order.addressSnapshot?.email || '',
    })

    res.json({ id: session.id, url: session.url })
  } catch (error) {
    logger.error('Stripe session creation failed', { error: error.message, orderId })
    res.status(500).json({ message: 'Payment initiation failed.' })
  }
}

export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    logger.warn('Webhook signature verification failed', { error: err.message })
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const orderId = session.metadata.orderId

    const order = await Order.findById(orderId)
    if (order) {
      order.paymentStatus = 'paid'
      order.status = 'confirmed'
      order.statusHistory.push({ status: 'confirmed', note: 'Payment verified via Stripe.' })
      await order.save()
      logger.info('Order paid via Stripe', { orderId })
    }
  }

  res.json({ received: true })
}
