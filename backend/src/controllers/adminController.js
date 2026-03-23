import mongoose from 'mongoose'
import Category from '../models/Category.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import StoreSetting from '../models/StoreSetting.js'
import User from '../models/User.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendInvoiceDownload } from '../utils/invoice.js'
import { inferMoodTagsForCategory, normalizeMoodTags } from '../utils/moods.js'
import { serializeCategory, serializeOrder, serializeProduct, serializeUser } from '../utils/serializers.js'
import { slugify } from '../utils/slugify.js'

async function createUniqueProductSlug(title, excludeProductId = null) {
  const baseSlug = slugify(title)
  let slug = baseSlug
  let counter = 1

  while (
    await Product.findOne({
      slug,
      ...(excludeProductId ? { _id: { $ne: excludeProductId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${counter}`
    counter += 1
  }

  return slug
}

async function createUniqueCategorySlug(name, excludeCategoryId = null) {
  const baseSlug = slugify(name) || 'category'
  let slug = baseSlug
  let counter = 1

  while (
    await Category.findOne({
      slug,
      ...(excludeCategoryId ? { _id: { $ne: excludeCategoryId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${counter}`
    counter += 1
  }

  return slug
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildCategoryLookup(body) {
  const conditions = []
  const categoryName = String(body.category || '').trim()

  if (categoryName) {
    conditions.push({
      name: { $regex: `^${escapeRegex(categoryName)}$`, $options: 'i' },
    })
  }

  if (body.categoryId && mongoose.isValidObjectId(body.categoryId)) {
    conditions.push({ _id: body.categoryId })
  }

  return conditions.length ? { $or: conditions } : null
}

async function resolveCategoryFromBody(body) {
  const categoryName = String(body.category || '').trim()
  const categoryLookup = buildCategoryLookup({ ...body, category: categoryName })
  let category = categoryLookup ? await Category.findOne(categoryLookup) : null

  if (category) {
    return category
  }

  if (!categoryName) {
    return null
  }

  const slug = await createUniqueCategorySlug(categoryName)
  const sortOrder = await Category.countDocuments({})

  category = await Category.create({
    name: categoryName,
    slug,
    sortOrder,
    isActive: true,
  })

  return category
}

async function getOrCreateDefaultCategory() {
  const defaultName = 'General'
  const existing = await Category.findOne({
    name: { $regex: `^${escapeRegex(defaultName)}$`, $options: 'i' },
  })

  if (existing) {
    return existing
  }

  const slug = await createUniqueCategorySlug(defaultName)
  const sortOrder = await Category.countDocuments({})

  return Category.create({
    name: defaultName,
    slug,
    sortOrder,
    isActive: true,
  })
}

function getLastSixMonthBuckets() {
  const months = []
  const cursor = new Date()
  cursor.setDate(1)
  cursor.setHours(0, 0, 0, 0)

  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(cursor)
    date.setMonth(cursor.getMonth() - i)
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: date.toLocaleString('en-IN', { month: 'short' }),
      revenue: 0,
      orders: 0,
    })
  }

  return months
}

export const getDashboard = asyncHandler(async (_req, res) => {
  const [productsCount, users, orders, categories] = await Promise.all([
    Product.countDocuments({}),
    User.find({ role: 'customer' }),
    Order.find({}).sort({ createdAt: -1 }).limit(100),
    Category.find({ isActive: true }),
  ])

  const stats = {
    totalProducts: productsCount,
    totalUsers: users.length,
    totalOrders: orders.length,
    revenue: orders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.totalAmount, 0),
  }

  const revenueData = getLastSixMonthBuckets()
  const revenueMap = new Map(revenueData.map((entry) => [entry.key, entry]))
  for (const order of orders) {
    const date = new Date(order.createdAt)
    const key = `${date.getFullYear()}-${date.getMonth()}`
    const bucket = revenueMap.get(key)
    if (bucket) {
      bucket.orders += 1
      if (order.status !== 'cancelled') {
        bucket.revenue += order.totalAmount
      }
    }
  }

  const categoryTotals = new Map(categories.map((category) => [category.name, 0]))
  for (const order of orders) {
    for (const item of order.items) {
      categoryTotals.set(item.categoryName, (categoryTotals.get(item.categoryName) || 0) + item.lineTotal)
    }
  }

  const grandTotal = Array.from(categoryTotals.values()).reduce((sum, value) => sum + value, 0) || 1
  const categoryData = categories.map((category) => ({
    name: category.name,
    value: Math.round(((categoryTotals.get(category.name) || 0) / grandTotal) * 100),
    color: category.color,
  }))

  const userById = new Map(users.map((user) => [user._id.toString(), user]))
  const recentOrders = orders.slice(0, 5).map((order) => {
    const customer = order.user ? userById.get(order.user.toString()) : null
    return {
      id: order.orderNumber,
      customer: customer?.name || order.addressSnapshot.fullName,
      email: customer?.email || order.addressSnapshot.email,
      amount: order.totalAmount,
      status: order.status.charAt(0).toUpperCase() + order.status.slice(1),
      date: new Date(order.createdAt).toISOString().slice(0, 10),
      items: order.items.length,
    }
  })

  res.json({
    stats,
    revenueData,
    categoryData,
    recentOrders,
  })
})

export const getAdminProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find({}).sort({ createdAt: -1 }).populate('category')
  res.json({
    products: products.map(serializeProduct),
  })
})

export const createAdminCategory = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim()
  const icon = String(req.body.icon || '').trim()
  const color = String(req.body.color || '#4F46E5').trim() || '#4F46E5'

  if (!name) {
    return res.status(400).json({ message: 'Category name is required.' })
  }

  const existing = await Category.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
  })

  if (existing) {
    return res.status(409).json({ message: 'A category with that name already exists.' })
  }

  const slug = await createUniqueCategorySlug(name)
  const sortOrder = await Category.countDocuments({})

  const category = await Category.create({
    name,
    slug,
    icon,
    color,
    sortOrder,
    isActive: true,
  })

  res.status(201).json({
    message: 'Category created successfully.',
    category: serializeCategory(category),
  })
})

export const updateAdminCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.categoryId)) {
    return res.status(400).json({ message: 'Invalid category id.' })
  }

  const category = await Category.findById(req.params.categoryId)
  if (!category) {
    return res.status(404).json({ message: 'Category not found.' })
  }

  const nextName = String(req.body.name || category.name).trim()
  if (!nextName) {
    return res.status(400).json({ message: 'Category name is required.' })
  }

  const conflictingCategory = await Category.findOne({
    _id: { $ne: category._id },
    name: { $regex: `^${escapeRegex(nextName)}$`, $options: 'i' },
  })

  if (conflictingCategory) {
    return res.status(409).json({ message: 'A category with that name already exists.' })
  }

  if (nextName !== category.name) {
    category.name = nextName
    category.slug = await createUniqueCategorySlug(nextName, category._id)
  }

  if (req.body.icon !== undefined) category.icon = String(req.body.icon || '').trim()
  if (req.body.color !== undefined) category.color = String(req.body.color || '#4F46E5').trim() || '#4F46E5'
  if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive)

  await category.save()

  res.json({
    message: 'Category updated successfully.',
    category: serializeCategory(category),
  })
})

export const deleteAdminCategory = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.categoryId)) {
    return res.status(400).json({ message: 'Invalid category id.' })
  }

  const category = await Category.findById(req.params.categoryId)
  if (!category) {
    return res.status(404).json({ message: 'Category not found.' })
  }

  const productsCount = await Product.countDocuments({ category: category._id })
  if (productsCount > 0) {
    return res.status(409).json({
      message: 'This category is used by existing products. Move or delete those products first.',
    })
  }

  await category.deleteOne()

  res.json({
    message: 'Category deleted successfully.',
  })
})

export const createAdminProduct = asyncHandler(async (req, res) => {
  const category = (await resolveCategoryFromBody(req.body)) || (await getOrCreateDefaultCategory())
  const suppliedTags = normalizeMoodTags(req.body.tags)
  const moodTags = suppliedTags.length ? suppliedTags : await inferMoodTagsForCategory(category._id)

  const slug = await createUniqueProductSlug(req.body.title)

  const product = await Product.create({
    title: req.body.title,
    slug,
    category: category._id,
    price: Number(req.body.price),
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : null,
    description: req.body.description || '',
    shortDescription: req.body.shortDescription || req.body.description || '',
    imageUrl: req.body.image || req.body.imageUrl || '',
    stockQuantity: Number(req.body.stock || 0),
    ratingAvg: Number(req.body.rating || 0),
    reviewsCount: Number(req.body.reviews || 0),
    tags: moodTags,
    badge: req.body.badge || null,
    badgeColor: req.body.badgeColor || null,
    isActive: true,
    isFeatured: Boolean(req.body.featured),
    isTrending: Boolean(req.body.trending),
  })

  await product.populate('category')

  res.status(201).json({
    message: 'Product created successfully.',
    product: serializeProduct(product),
  })
})

export const updateAdminProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) {
    return res.status(400).json({ message: 'Invalid product id.' })
  }

  const product = await Product.findById(req.params.productId)
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  if (req.body.category || req.body.categoryId) {
    const category = await resolveCategoryFromBody(req.body)
    if (!category) {
      return res.status(400).json({ message: 'Valid category is required.' })
    }
    product.category = category._id
  }

  if (req.body.title && req.body.title !== product.title) {
    product.title = req.body.title
    product.slug = await createUniqueProductSlug(req.body.title, product._id)
  }

  if (req.body.price !== undefined) product.price = Number(req.body.price)
  if (req.body.originalPrice !== undefined) product.originalPrice = req.body.originalPrice ? Number(req.body.originalPrice) : null
  if (req.body.description !== undefined) product.description = req.body.description
  if (req.body.shortDescription !== undefined) product.shortDescription = req.body.shortDescription
  if (req.body.image !== undefined || req.body.imageUrl !== undefined) product.imageUrl = req.body.image || req.body.imageUrl || ''
  if (req.body.stock !== undefined) product.stockQuantity = Number(req.body.stock)
  if (req.body.rating !== undefined) product.ratingAvg = Number(req.body.rating)
  if (req.body.badge !== undefined) product.badge = req.body.badge || null
  if (req.body.badgeColor !== undefined) product.badgeColor = req.body.badgeColor || null
  if (req.body.tags !== undefined) product.tags = normalizeMoodTags(req.body.tags)
  if (req.body.featured !== undefined) product.isFeatured = Boolean(req.body.featured)
  if (req.body.trending !== undefined) product.isTrending = Boolean(req.body.trending)

  await product.save()
  await product.populate('category')

  res.json({
    message: 'Product updated successfully.',
    product: serializeProduct(product),
  })
})

export const deleteAdminProduct = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) {
    return res.status(400).json({ message: 'Invalid product id.' })
  }

  const product = await Product.findById(req.params.productId)
  if (!product) {
    return res.status(404).json({ message: 'Product not found.' })
  }

  await product.deleteOne()

  res.json({
    message: 'Product deleted successfully.',
  })
})

export const bulkUploadProducts = asyncHandler(async (req, res) => {
  const products = req.body.products
  if (!Array.isArray(products) || !products.length) {
    return res.status(400).json({ message: 'Please provide an array of products.' })
  }

  const results = {
    success: 0,
    failed: 0,
    errors: [],
  }

  for (const item of products) {
    try {
      if (!item.title || !item.price) {
        throw new Error(`Missing title or price for: ${item.title || 'Unknown'}`)
      }

      const category = (await resolveCategoryFromBody(item)) || (await getOrCreateDefaultCategory())
      const slug = await createUniqueProductSlug(item.title)
      
      await Product.create({
        title: item.title,
        slug,
        category: category._id,
        price: Number(item.price),
        originalPrice: item.originalPrice ? Number(item.originalPrice) : null,
        description: item.description || '',
        imageUrl: item.image || item.imageUrl || '',
        stockQuantity: Number(item.stock || 0),
        isActive: true,
        tags: normalizeMoodTags(item.tags),
      })
      results.success += 1
    } catch (error) {
      results.failed += 1
      results.errors.push({ title: item.title, error: error.message })
    }
  }

  res.json({
    message: `Bulk upload complete. Success: ${results.success}, Failed: ${results.failed}`,
    results,
  })
})

export const getAdminOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find({}).sort({ createdAt: -1 })
  const users = await User.find({})
  const userById = new Map(users.map((user) => [user._id.toString(), user]))

  res.json({
    orders: orders.map((order) => {
      const customer = order.user ? userById.get(order.user.toString()) : null
      return {
        id: order.orderNumber,
        customer: customer?.name || order.addressSnapshot.fullName,
        email: customer?.email || order.addressSnapshot.email,
        amount: order.totalAmount,
        status: order.status.charAt(0).toUpperCase() + order.status.slice(1),
        date: new Date(order.createdAt).toISOString().slice(0, 10),
        items: order.items.length,
        paymentMethod: order.paymentMethod,
      }
    }),
  })
})

export const updateAdminOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber })
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' })
  }

  const status = String(req.body.status || '').toLowerCase()
  const allowed = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Invalid order status.' })
  }

  order.status = status
  order.statusHistory.push({ status, note: req.body.note || 'Updated by admin.' })
  await order.save()

  res.json({
    message: 'Order status updated successfully.',
    order: serializeOrder(order),
  })
})

export const getAdminUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({ role: 'customer' }).sort({ createdAt: -1 })
  const orders = await Order.find({ user: { $ne: null } })
  const ordersCountByUserId = new Map()

  for (const order of orders) {
    const key = order.user.toString()
    ordersCountByUserId.set(key, (ordersCountByUserId.get(key) || 0) + 1)
  }

  res.json({
    users: users.map((user) => ({
      ...serializeUser(user),
      orders: ordersCountByUserId.get(user._id.toString()) || 0,
      joined: user.createdAt.toISOString().slice(0, 10),
      avatar: user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    })),
  })
})

export const updateAdminUserStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).json({ message: 'Invalid user id.' })
  }

  const user = await User.findById(req.params.userId)
  if (!user) {
    return res.status(404).json({ message: 'User not found.' })
  }

  const status = req.body.status
  if (!['active', 'inactive', 'blocked'].includes(status)) {
    return res.status(400).json({ message: 'Invalid user status.' })
  }

  user.status = status
  await user.save()

  res.json({
    message: 'User status updated successfully.',
    user: serializeUser(user),
  })
})

export const getAdminSettings = asyncHandler(async (_req, res) => {
  let settings = await StoreSetting.findOne()
  if (!settings) settings = await StoreSetting.create({})

  res.json({
    settings,
  })
})

export const updateAdminSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSetting.findOne()
  if (!settings) settings = await StoreSetting.create({})

  Object.assign(settings, req.body)
  await settings.save()

  res.json({
    message: 'Settings updated successfully.',
    settings,
  })
})

export const downloadAdminOrderInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber })
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' })
  }

  const settings = await StoreSetting.findOne().lean()
  sendInvoiceDownload(res, order, settings || {})
})
