import Coupon from '../models/Coupon.js'
import Product from '../models/Product.js'
import {
  findOrCreateCartByIdentity,
  findOrCreateWishlistByIdentity,
  recalculateCart,
} from '../utils/commerce.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { serializeCart, serializeWishlistItem } from '../utils/serializers.js'

export const getCart = asyncHandler(async (req, res) => {
  const cart = await findOrCreateCartByIdentity(req.identity)
  const updatedCart = await recalculateCart(cart)

  res.json({
    cart: serializeCart(updatedCart),
  })
})

export const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body

  const product = await Product.findById(productId).populate('category')
  if (!product || !product.isActive) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  if (product.stockQuantity < quantity) {
    return res.status(400).json({ message: 'Requested quantity is not available in stock.' })
  }

  const cart = await findOrCreateCartByIdentity(req.identity)
  const existingItem = cart.items.find((item) => item.product._id.toString() === productId)

  if (existingItem) {
    const nextQuantity = existingItem.quantity + Number(quantity)
    if (nextQuantity > product.stockQuantity) {
      return res.status(400).json({ message: 'Requested quantity exceeds available stock.' })
    }
    existingItem.quantity = nextQuantity
  } else {
    cart.items.push({
      product: product._id,
      quantity: Number(quantity),
      unitPrice: product.price,
    })
  }

  const updatedCart = await recalculateCart(cart)

  res.status(201).json({
    message: 'Item added to cart.',
    cart: serializeCart(updatedCart),
  })
})

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params
  const { quantity } = req.body

  const cart = await findOrCreateCartByIdentity(req.identity)
  const item = cart.items.id(itemId)

  if (!item) {
    return res.status(404).json({ message: 'Cart item not found.' })
  }

  if (Number(quantity) <= 0) {
    item.deleteOne()
  } else {
    const product = await Product.findById(item.product)
    if (!product || product.stockQuantity < Number(quantity)) {
      return res.status(400).json({ message: 'Requested quantity exceeds available stock.' })
    }
    item.quantity = Number(quantity)
    item.unitPrice = product.price
  }

  const updatedCart = await recalculateCart(cart)

  res.json({
    message: 'Cart updated.',
    cart: serializeCart(updatedCart),
  })
})

export const removeCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params
  const cart = await findOrCreateCartByIdentity(req.identity)
  const item = cart.items.id(itemId)

  if (!item) {
    return res.status(404).json({ message: 'Cart item not found.' })
  }

  item.deleteOne()
  const updatedCart = await recalculateCart(cart)

  res.json({
    message: 'Item removed from cart.',
    cart: serializeCart(updatedCart),
  })
})

export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body

  if (!code) {
    return res.status(400).json({ message: 'Coupon code is required.' })
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true })
  if (!coupon) {
    return res.status(404).json({ message: 'Coupon not found or inactive.' })
  }

  const now = new Date()
  if (coupon.startsAt && coupon.startsAt > now) {
    return res.status(400).json({ message: 'Coupon is not active yet.' })
  }
  if (coupon.endsAt && coupon.endsAt < now) {
    return res.status(400).json({ message: 'Coupon has expired.' })
  }

  const cart = await findOrCreateCartByIdentity(req.identity)
  cart.couponCode = coupon.code
  const updatedCart = await recalculateCart(cart)

  if (updatedCart.discountAmount === 0) {
    updatedCart.couponCode = null
    await updatedCart.save()
    return res.status(400).json({ message: 'Cart does not meet this coupon requirement.' })
  }

  res.json({
    message: 'Coupon applied successfully.',
    cart: serializeCart(updatedCart),
  })
})

export const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await findOrCreateCartByIdentity(req.identity)
  cart.couponCode = null
  const updatedCart = await recalculateCart(cart)

  res.json({
    message: 'Coupon removed.',
    cart: serializeCart(updatedCart),
  })
})

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await findOrCreateWishlistByIdentity(req.identity)
  res.json({
    wishlist: wishlist.items.map(serializeWishlistItem),
  })
})

export const toggleWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.params

  const product = await Product.findById(productId).populate('category')
  if (!product || !product.isActive) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  const wishlist = await findOrCreateWishlistByIdentity(req.identity)
  const existingIndex = wishlist.items.findIndex((item) => item.product._id.toString() === productId)

  let action = 'added'
  if (existingIndex >= 0) {
    wishlist.items.splice(existingIndex, 1)
    action = 'removed'
  } else {
    wishlist.items.unshift({ product: product._id })
  }

  await wishlist.save()
  const populatedWishlist = await findOrCreateWishlistByIdentity(req.identity)

  res.json({
    message: action === 'added' ? 'Added to wishlist.' : 'Removed from wishlist.',
    action,
    wishlist: populatedWishlist.items.map(serializeWishlistItem),
  })
})
