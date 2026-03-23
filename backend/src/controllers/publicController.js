import mongoose from 'mongoose'
import Category from '../models/Category.js'
import Mood from '../models/Mood.js'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import StoreSetting from '../models/StoreSetting.js'
import Testimonial from '../models/Testimonial.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ensureDefaultMoods } from '../utils/moods.js'
import {
  serializeCategory,
  serializeMood,
  serializeProduct,
  serializeReview,
} from '../utils/serializers.js'

function buildIdOrSlugQuery(id) {
  if (mongoose.isValidObjectId(id)) {
    return {
      $or: [{ _id: id }, { slug: id }],
    }
  }

  return { slug: id }
}

export const getStoreSettings = asyncHandler(async (_req, res) => {
  const settings = await StoreSetting.findOne().lean()
  res.json({
    settings: settings || null,
  })
})

export const getHomeData = asyncHandler(async (_req, res) => {
  const [categories, featuredProducts, trendingProducts, testimonials, settings] = await Promise.all([
    Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }),
    Product.find({ isActive: true, isFeatured: true }).sort({ createdAt: -1 }).limit(8).populate('category'),
    Product.find({ isActive: true, isTrending: true }).sort({ createdAt: -1 }).limit(4).populate('category'),
    Testimonial.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).limit(6),
    StoreSetting.findOne().lean(),
  ])

  res.json({
    settings,
    categories: categories.map(serializeCategory),
    featuredProducts: featuredProducts.map(serializeProduct),
    trendingProducts: trendingProducts.map(serializeProduct),
    testimonials: testimonials.map((item) => ({
      id: item._id.toString(),
      name: item.name,
      role: item.role,
      avatar: item.avatarUrl,
      text: item.text,
      rating: item.rating,
    })),
  })
})

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 })
  res.json({
    categories: categories.map(serializeCategory),
  })
})

export const getMoods = asyncHandler(async (_req, res) => {
  const moods = await ensureDefaultMoods()
  res.json({
    moods: moods.map(serializeMood),
  })
})

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    minPrice = 0,
    maxPrice,
    sort = 'default',
    featured,
    trending,
  } = req.query

  const query = { isActive: true }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { tags: { $elemMatch: { $regex: search, $options: 'i' } } },
    ]
  }

  if (minPrice || maxPrice) {
    query.price = {}
    if (minPrice) query.price.$gte = Number(minPrice)
    if (maxPrice) query.price.$lte = Number(maxPrice)
  }

  if (featured === 'true') query.isFeatured = true
  if (trending === 'true') query.isTrending = true

  let categoryDoc = null
  if (category && category !== 'All') {
    categoryDoc = await Category.findOne({
      $or: [{ name: category }, { slug: category }],
      isActive: true,
    })
    if (!categoryDoc) {
      return res.json({ products: [] })
    }
    query.category = categoryDoc._id
  }

  const sortMap = {
    default: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { ratingAvg: -1, reviewsCount: -1 },
  }

  const products = await Product.find(query).sort(sortMap[sort] || sortMap.default).populate('category')

  res.json({
    products: products.map(serializeProduct),
    meta: {
      category: categoryDoc ? serializeCategory(categoryDoc) : null,
      count: products.length,
    },
  })
})

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params

  const product = await Product.findOne({
    ...buildIdOrSlugQuery(id),
    isActive: true,
  }).populate('category')

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category._id,
    isActive: true,
  })
    .limit(4)
    .populate('category')

  res.json({
    product: serializeProduct(product),
    relatedProducts: relatedProducts.map(serializeProduct),
  })
})

export const getProductReviews = asyncHandler(async (req, res) => {
  const { id } = req.params
  const product = await Product.findOne(buildIdOrSlugQuery(id))

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  const reviews = await Review.find({
    product: product._id,
    status: 'approved',
  }).sort({ createdAt: -1 })

  const myReview = req.user
    ? await Review.findOne({
        product: product._id,
        user: req.user._id,
        status: 'approved',
      })
    : null

  res.json({
    reviews: reviews.map(serializeReview),
    myReview: myReview ? serializeReview(myReview) : null,
  })
})

export const submitProductReview = asyncHandler(async (req, res) => {
  const { id } = req.params
  const product = await Product.findOne(buildIdOrSlugQuery(id)).populate('category')

  if (!product || !product.isActive) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  const rating = Number(req.body.rating)
  const comment = String(req.body.comment || '').trim() || 'Rated this product.'

  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Please provide a rating between 1 and 5.' })
  }

  let review = await Review.findOne({
    product: product._id,
    user: req.user._id,
  })

  if (review) {
    const count = Math.max(Number(product.reviewsCount || 0), 1)
    const total = Number(product.ratingAvg || 0) * count

    product.ratingAvg = Number(((total - review.rating + rating) / count).toFixed(1))
    review.rating = rating
    review.comment = comment
    review.status = 'approved'
    review.userName = req.user.name
    review.avatarUrl = req.user.avatarUrl || review.avatarUrl || ''

    await Promise.all([review.save(), product.save()])

    return res.json({
      message: 'Your rating was updated successfully.',
      review: serializeReview(review),
      product: serializeProduct(product),
    })
  }

  review = await Review.create({
    product: product._id,
    user: req.user._id,
    userName: req.user.name,
    avatarUrl: req.user.avatarUrl || '',
    rating,
    comment,
    status: 'approved',
  })

  const currentCount = Number(product.reviewsCount || 0)
  const newCount = currentCount + 1
  const nextAverage = ((Number(product.ratingAvg || 0) * currentCount) + rating) / newCount

  product.reviewsCount = newCount
  product.ratingAvg = Number(nextAverage.toFixed(1))
  await product.save()

  res.status(201).json({
    message: 'Thanks for rating this product.',
    review: serializeReview(review),
    product: serializeProduct(product),
  })
})

export const searchProducts = asyncHandler(async (req, res) => {
  const { q = '' } = req.query

  if (!q || q.trim().length < 2) {
    return res.json({ products: [] })
  }

  const products = await Product.find({
    isActive: true,
    $or: [
      { title: { $regex: q, $options: 'i' } },
      { tags: { $elemMatch: { $regex: q, $options: 'i' } } },
    ],
  })
    .limit(8)
    .populate('category')

  res.json({
    products: products.map(serializeProduct),
  })
})

export const getMoodRecommendations = asyncHandler(async (req, res) => {
  const { moodSlug } = req.params
  await ensureDefaultMoods()
  const mood = await Mood.findOne({
    $or: [{ slug: moodSlug }, { name: { $regex: `^${moodSlug}$`, $options: 'i' } }],
    isActive: true,
  }).populate('categoryIds')

  if (!mood) {
    return res.status(404).json({ message: 'Mood not found.' })
  }

  const products = await Product.find({
    isActive: true,
    $or: [
      { tags: mood.name },
      { category: { $in: mood.categoryIds.map((category) => category._id) } },
    ],
  })
    .limit(12)
    .populate('category')

  res.json({
    mood: serializeMood(mood),
    products: products.map(serializeProduct),
  })
})
