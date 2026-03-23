import { Router } from 'express'
import {
  addAddress,
  deleteAddress,
  getProfile,
  getProfileOrders,
  updateAddress,
  updatePreferences,
  updateProfile,
} from '../controllers/profileController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/', getProfile)
router.patch('/', updateProfile)
router.patch('/preferences', updatePreferences)
router.get('/orders', getProfileOrders)
router.post('/addresses', addAddress)
router.patch('/addresses/:addressId', updateAddress)
router.delete('/addresses/:addressId', deleteAddress)

export default router
