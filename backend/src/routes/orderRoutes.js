import { Router } from 'express'
import { createOrder, downloadOrderInvoice, getMyOrders, getOrderByNumber } from '../controllers/orderController.js'
import { attachIdentity, requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/', attachIdentity, createOrder)
router.get('/', requireAuth, getMyOrders)
router.get('/:orderNumber/invoice', downloadOrderInvoice)
router.get('/:orderNumber', getOrderByNumber)

export default router
