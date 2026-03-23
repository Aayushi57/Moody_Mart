import { Router } from 'express'
import {
  addCartItem,
  applyCoupon,
  getCart,
  getWishlist,
  removeCartItem,
  removeCoupon,
  toggleWishlistItem,
  updateCartItem,
} from '../controllers/cartController.js'
import { attachIdentity } from '../middleware/auth.js'

const router = Router()

router.use(attachIdentity)

router.get('/', getCart)
router.post('/items', addCartItem)
router.patch('/items/:itemId', updateCartItem)
router.delete('/items/:itemId', removeCartItem)
router.post('/coupon', applyCoupon)
router.delete('/coupon', removeCoupon)
router.get('/wishlist', getWishlist)
router.post('/wishlist/:productId', toggleWishlistItem)

export default router
