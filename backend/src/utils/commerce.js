import crypto from 'node:crypto'
import Cart from '../models/Cart.js'
import Coupon from '../models/Coupon.js'
import Wishlist from '../models/Wishlist.js'
import { calculateCartTotals } from './cart.js'

function identityQuery(identity) {
  if (identity.type === 'user') {
    return { user: identity.userId }
  }

  return { guestSessionId: identity.guestSessionId }
}

export async function findCartByIdentity(identity) {
  return Cart.findOne(identityQuery(identity)).populate({
    path: 'items.product',
    populate: { path: 'category' },
  })
}

export async function findOrCreateCartByIdentity(identity) {
  let cart = await Cart.findOne(identityQuery(identity))

  if (!cart) {
    cart = await Cart.create({
      ...(identity.type === 'user' ? { user: identity.userId } : { guestSessionId: identity.guestSessionId }),
      items: [],
    })
  }

  return Cart.findById(cart._id).populate({
    path: 'items.product',
    populate: { path: 'category' },
  })
}

export async function recalculateCart(cart) {
  const coupon = cart.couponCode
    ? await Coupon.findOne({ code: cart.couponCode.toUpperCase(), isActive: true })
    : null

  const totals = calculateCartTotals(cart, coupon)
  cart.subtotal = totals.subtotal
  cart.discountAmount = totals.discountAmount
  cart.deliveryFee = totals.deliveryFee
  cart.totalAmount = totals.totalAmount
  await cart.save()

  return Cart.findById(cart._id).populate({
    path: 'items.product',
    populate: { path: 'category' },
  })
}

export async function findWishlistByIdentity(identity) {
  return Wishlist.findOne(identityQuery(identity)).populate({
    path: 'items.product',
    populate: { path: 'category' },
  })
}

export async function findOrCreateWishlistByIdentity(identity) {
  let wishlist = await Wishlist.findOne(identityQuery(identity))

  if (!wishlist) {
    wishlist = await Wishlist.create(
      identity.type === 'user'
        ? { user: identity.userId, items: [] }
        : { guestSessionId: identity.guestSessionId, items: [] },
    )
  }

  return Wishlist.findById(wishlist._id).populate({
    path: 'items.product',
    populate: { path: 'category' },
  })
}

export async function mergeGuestDataIntoUser(userId, guestSessionId) {
  if (!guestSessionId) return

  const guestCart = await Cart.findOne({ guestSessionId })
  if (guestCart) {
    let userCart = await Cart.findOne({ user: userId })

    if (!userCart) {
      guestCart.user = userId
      guestCart.guestSessionId = null
      await guestCart.save()
    } else {
      for (const guestItem of guestCart.items) {
        const existingItem = userCart.items.find((item) => item.product.toString() === guestItem.product.toString())
        if (existingItem) {
          existingItem.quantity += guestItem.quantity
        } else {
          userCart.items.push(guestItem)
        }
      }
      if (!userCart.couponCode && guestCart.couponCode) {
        userCart.couponCode = guestCart.couponCode
      }
      await userCart.save()
      await guestCart.deleteOne()
    }
  }

  const guestWishlist = await Wishlist.findOne({ guestSessionId })
  if (guestWishlist) {
    let userWishlist = await Wishlist.findOne({ user: userId })

    if (!userWishlist) {
      guestWishlist.user = userId
      guestWishlist.guestSessionId = null
      await guestWishlist.save()
    } else {
      const existingProductIds = new Set(userWishlist.items.map((item) => item.product.toString()))
      for (const guestItem of guestWishlist.items) {
        if (!existingProductIds.has(guestItem.product.toString())) {
          userWishlist.items.push(guestItem)
        }
      }
      await userWishlist.save()
      await guestWishlist.deleteOne()
    }
  }
}

export function createOrderNumber() {
  const random = crypto.randomInt(100000, 1000000)
  return `MM${random}`
}
