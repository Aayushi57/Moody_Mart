import { Router } from 'express'
import { login } from '../controllers/authController.js'
import {
  createAdminCategory,
  createAdminProduct,
  deleteAdminCategory,
  deleteAdminProduct,
  downloadAdminOrderInvoice,
  getAdminOrders,
  getAdminProducts,
  getAdminSettings,
  getAdminUsers,
  getDashboard,
  updateAdminCategory,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateAdminSettings,
  updateAdminUserStatus,
  bulkUploadProducts,
} from '../controllers/adminController.js'
import { exportSalesReport, getDashboardStats } from '../controllers/reportController.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

router.post(
  '/auth/login',
  (req, _res, next) => {
    req.body.adminOnly = true
    next()
  },
  login,
)

router.use(requireAdmin)

router.get('/dashboard', getDashboard)
router.get('/dashboard/stats', getDashboardStats)
router.get('/reports/export', exportSalesReport)
router.post('/categories', createAdminCategory)
router.patch('/categories/:categoryId', updateAdminCategory)
router.delete('/categories/:categoryId', deleteAdminCategory)
router.get('/products', getAdminProducts)
router.post('/products', createAdminProduct)
router.post('/products/bulk', bulkUploadProducts)
router.patch('/products/:productId', updateAdminProduct)
router.delete('/products/:productId', deleteAdminProduct)
router.get('/orders', getAdminOrders)
router.get('/orders/:orderNumber/invoice', downloadAdminOrderInvoice)
router.patch('/orders/:orderNumber/status', updateAdminOrderStatus)
router.get('/users', getAdminUsers)
router.patch('/users/:userId/status', updateAdminUserStatus)
router.get('/settings', getAdminSettings)
router.put('/settings', updateAdminSettings)

export default router
