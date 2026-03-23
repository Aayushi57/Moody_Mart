import { Router } from 'express'
import {
  getCategories,
  getHomeData,
  getMoodRecommendations,
  getMoods,
  getProductById,
  getProductReviews,
  getProducts,
  getStoreSettings,
  searchProducts,
  submitProductReview,
} from '../controllers/publicController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/settings', getStoreSettings)
router.get('/home', getHomeData)
router.get('/categories', getCategories)
router.get('/moods', getMoods)
router.get('/products', getProducts)
router.get('/products/:id', getProductById)
router.get('/products/:id/reviews', getProductReviews)
router.post('/products/:id/reviews', requireAuth, submitProductReview)
router.get('/search', searchProducts)
router.get('/recommendations/mood/:moodSlug', getMoodRecommendations)

export default router
