import Coupon from '../models/Coupon.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import StoreSetting from '../models/StoreSetting.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { calculateCartTotals } from '../utils/cart.js'
import { createOrderNumber, findOrCreateCartByIdentity, recalculateCart } from '../utils/commerce.js'
import { sendInvoiceDownload } from '../utils/invoice.js'
import { serializeOrder } from '../utils/serializers.js'
import { sendOrderConfirmationEmail } from '../utils/email.js'
import logger from '../utils/logger.js'

function normalizeAddressPayload(address = {}, fallbackEmail = '') {
  return {
    fullName: address.fullName || '',
    email: address.email || fallbackEmail || '',
    phone: address.phone || '',
    line1: address.line1 || address.address || '',
    line2: address.line2 || '',
    landmark: address.landmark || '',
    city: address.city || '',
    state: address.state || '',
    pincode: address.pincode || '',
    country: address.country || 'India',
  }
}

function validateAddress(address) {
  const requiredFields = ['fullName', 'phone', 'line1', 'city', 'state', 'pincode']
  return requiredFields.every((field) => address[field] && String(address[field]).trim())
}

function detectCardBrand(cardNumber = '') {
  if (/^4/.test(cardNumber)) return 'Visa'
  if (/^5[1-5]/.test(cardNumber)) return 'Mastercard'
  if (/^3[47]/.test(cardNumber)) return 'American Express'
  if (/^6(?:011|5)/.test(cardNumber)) return 'Discover'
  if (/^(60|65|81|82|508)/.test(cardNumber)) return 'RuPay'
  return 'Card'
}

function normalizePaymentSummary(paymentMethod, paymentDetails = {}, user = null) {
  if (paymentMethod === 'card') {
    if (paymentDetails.savedCard && user?.savedCheckout?.card?.last4) {
      return {
        cardHolderName: user.savedCheckout.card.holderName || '',
        cardLast4: user.savedCheckout.card.last4 || '',
        cardBrand: user.savedCheckout.card.brand || '',
        cardExpiry: user.savedCheckout.card.expiry || '',
        upiId: '',
      }
    }

    const cardNumber = String(paymentDetails.number || '').replace(/\D/g, '')
    return {
      cardHolderName: String(paymentDetails.name || '').trim(),
      cardLast4: cardNumber.slice(-4),
      cardBrand: detectCardBrand(cardNumber),
      cardExpiry: String(paymentDetails.expiry || '').trim(),
      upiId: '',
    }
  }

  if (paymentMethod === 'upi') {
    return {
      cardHolderName: '',
      cardLast4: '',
      cardBrand: '',
      cardExpiry: '',
      upiId: String(paymentDetails.id || '').trim().toLowerCase(),
    }
  }

  return {
    cardHolderName: '',
    cardLast4: '',
    cardBrand: '',
    cardExpiry: '',
    upiId: '',
  }
}

function validatePaymentDetails(paymentMethod, paymentDetails = {}, user = null) {
  if (paymentMethod === 'card') {
    if (paymentDetails.savedCard && user?.savedCheckout?.card?.last4) {
      return null
    }

    const { number, name, expiry, cvv } = paymentDetails
    if (!number || !name || !expiry || !cvv) {
      return 'Please provide complete card details.'
    }
  }

  if (paymentMethod === 'upi') {
    if (!paymentDetails.id || !String(paymentDetails.id).includes('@')) {
      return 'Please provide a valid UPI ID.'
    }
  }

  return null
}

async function getAccessibleOrder(req, orderNumber) {
  if (req.user?.status === 'blocked') {
    return 'blocked'
  }

  const order = await Order.findOne({ orderNumber })
  if (!order) return null

  const isOwner =
    (req.user && order.user && order.user.toString() === req.user._id.toString()) ||
    (!req.user &&
      order.guestSessionId &&
      order.guestSessionId === req.cookies?.[process.env.GUEST_COOKIE_NAME || 'moodymart_guest'])

  return isOwner ? order : false
}

export const createOrder = asyncHandler(async (req, res) => {
  const { paymentMethod, address, saveAddress = false, savePaymentDetails = false, paymentDetails = {} } = req.body

  if (!['card', 'upi', 'cod'].includes(paymentMethod)) {
    return res.status(400).json({ message: 'Invalid payment method.' })
  }

  const paymentValidationError = validatePaymentDetails(paymentMethod, paymentDetails, req.user)
  if (paymentValidationError) {
    return res.status(400).json({ message: paymentValidationError })
  }

  const cart = await findOrCreateCartByIdentity(req.identity)
  if (!cart.items.length) {
    return res.status(400).json({ message: 'Cart is empty.' })
  }

  const normalizedAddress = normalizeAddressPayload(address, req.user?.email)
  if (!validateAddress(normalizedAddress)) {
    return res.status(400).json({ message: 'Please provide a complete delivery address.' })
  }

  const productIds = cart.items.map((item) => item.product._id.toString())
  const products = await Product.find({ _id: { $in: productIds } }).populate('category')
  const productsById = new Map(products.map((product) => [product._id.toString(), product]))

  for (const item of cart.items) {
    const product = productsById.get(item.product._id.toString())
    if (!product || !product.isActive) {
      return res.status(400).json({ message: 'One or more products are no longer available.' })
    }
    if (product.stockQuantity < item.quantity) {
      return res.status(400).json({ message: `${product.title} does not have enough stock.` })
    }
    item.unitPrice = product.price
  }

  const coupon = cart.couponCode
    ? await Coupon.findOne({ code: cart.couponCode.toUpperCase(), isActive: true })
    : null
  const totals = calculateCartTotals(cart, coupon)
  const paymentSummary = normalizePaymentSummary(paymentMethod, paymentDetails, req.user)

  const order = await Order.create({
    orderNumber: createOrderNumber(),
    user: req.identity.type === 'user' ? req.identity.userId : null,
    guestSessionId: req.identity.type === 'guest' ? req.identity.guestSessionId : null,
    items: cart.items.map((item) => {
      const product = productsById.get(item.product._id.toString())
      return {
        product: product._id,
        productTitle: product.title,
        productImageUrl: product.imageUrl,
        categoryName: product.category?.name || '',
        unitPrice: product.price,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      }
    }),
    addressSnapshot: normalizedAddress,
    status: 'confirmed',
    paymentStatus: 'pending',
    paymentMethod,
    paymentSummary,
    couponCode: cart.couponCode,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    deliveryFee: totals.deliveryFee,
    totalAmount: totals.totalAmount,
    statusHistory: [{ status: 'confirmed', note: 'Order placed successfully.' }],
  })

  for (const item of cart.items) {
    const product = productsById.get(item.product._id.toString())
    product.stockQuantity -= item.quantity
    await product.save()
  }

  if (coupon) {
    coupon.usedCount += 1
    await coupon.save()
  }

  if (req.user && saveAddress) {
    const hasSameAddress = req.user.addresses.some(
      (entry) =>
        entry.line1 === normalizedAddress.line1 &&
        entry.city === normalizedAddress.city &&
        entry.pincode === normalizedAddress.pincode,
    )

    if (!hasSameAddress) {
      const shouldBeDefault = req.user.addresses.length === 0
      req.user.addresses.push({ ...normalizedAddress, isDefault: shouldBeDefault })
    }
  }

  if (req.user && savePaymentDetails) {
    if (!req.user.savedCheckout) {
      req.user.savedCheckout = {}
    }

    req.user.savedCheckout.lastPaymentMethod = paymentMethod

    if (paymentMethod === 'card' && paymentSummary.cardLast4) {
      req.user.savedCheckout.card = {
        holderName: paymentSummary.cardHolderName,
        last4: paymentSummary.cardLast4,
        expiry: paymentSummary.cardExpiry,
        brand: paymentSummary.cardBrand,
      }
    }

    if (paymentMethod === 'upi' && paymentSummary.upiId) {
      req.user.savedCheckout.upi = {
        id: paymentSummary.upiId,
      }
    }
  }

  if (req.user && (saveAddress || savePaymentDetails)) {
    await req.user.save()
  }

  cart.items = []
  cart.couponCode = null
  await recalculateCart(cart)

  // Send Order Confirmation Email
  const orderEmail = order.addressSnapshot?.email || req.user?.email
  if (orderEmail) {
    sendOrderConfirmationEmail(orderEmail, order).catch((err) => {
      logger.error('Order confirmation email failed to send', { error: err.message, orderId: order._id })
    })
  }

  res.status(201).json({
    message: 'Order placed successfully.',
    order: serializeOrder(order),
  })
})

export const getMyOrders = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Please log in to view your orders.' })
  }

  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })

  res.json({
    orders: orders.map(serializeOrder),
  })
})

export const getOrderByNumber = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params
  const order = await getAccessibleOrder(req, orderNumber)

  if (order === 'blocked') {
    return res.status(403).json({
      message: 'This account is blocked. Please contact support.',
      code: 'ACCOUNT_BLOCKED',
    })
  }

  if (order === null) {
    return res.status(404).json({ message: 'Order not found.' })
  }

  if (order === false) {
    return res.status(403).json({ message: 'You do not have access to this order.' })
  }

  res.json({
    order: serializeOrder(order),
  })
})

export const downloadOrderInvoice = asyncHandler(async (req, res) => {
  const order = await getAccessibleOrder(req, req.params.orderNumber)

  if (order === 'blocked') {
    return res.status(403).json({
      message: 'This account is blocked. Please contact support.',
      code: 'ACCOUNT_BLOCKED',
    })
  }

  if (order === null) {
    return res.status(404).json({ message: 'Order not found.' })
  }

  if (order === false) {
    return res.status(403).json({ message: 'You do not have access to this order.' })
  }

  const settings = await StoreSetting.findOne().lean()
  sendInvoiceDownload(res, order, settings || {})
})
