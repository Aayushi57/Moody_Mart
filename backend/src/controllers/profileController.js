import Order from '../models/Order.js'
import User from '../models/User.js'
import Wishlist from '../models/Wishlist.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { serializeOrder, serializeUser } from '../utils/serializers.js'

export const getProfile = asyncHandler(async (req, res) => {
  const [ordersCount, wishlist] = await Promise.all([
    Order.countDocuments({ user: req.user._id }),
    Wishlist.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      populate: { path: 'category' },
    }),
  ])

  res.json({
    user: serializeUser(req.user),
    stats: {
      orders: ordersCount,
      wishlist: wishlist?.items?.length || 0,
    },
  })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, phone } = req.body

  if (email && email.toLowerCase() !== req.user.email) {
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: req.user._id },
    })

    if (existingUser) {
      return res.status(409).json({ message: 'That email address is already in use.' })
    }

    req.user.email = email.toLowerCase()
  }

  if (name) req.user.name = name
  if (typeof phone === 'string') req.user.phone = phone

  await req.user.save()

  res.json({
    message: 'Profile updated successfully.',
    user: serializeUser(req.user),
  })
})

export const updatePreferences = asyncHandler(async (req, res) => {
  req.user.preferences = {
    ...req.user.preferences.toObject(),
    ...req.body,
  }
  await req.user.save()

  res.json({
    message: 'Preferences updated successfully.',
    preferences: req.user.preferences,
  })
})

export const addAddress = asyncHandler(async (req, res) => {
  const address = req.body
  const isFirst = req.user.addresses.length === 0
  req.user.addresses.push({ ...address, isDefault: isFirst || Boolean(address.isDefault) })

  if (address.isDefault) {
    req.user.addresses.forEach((entry, index) => {
      entry.isDefault = index === req.user.addresses.length - 1
    })
  }

  await req.user.save()

  res.status(201).json({
    message: 'Address added successfully.',
    addresses: serializeUser(req.user).addresses,
  })
})

export const updateAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId)
  if (!address) {
    return res.status(404).json({ message: 'Address not found.' })
  }

  Object.assign(address, req.body)
  if (req.body.isDefault) {
    req.user.addresses.forEach((entry) => {
      entry.isDefault = entry._id.toString() === req.params.addressId
    })
  }

  await req.user.save()

  res.json({
    message: 'Address updated successfully.',
    addresses: serializeUser(req.user).addresses,
  })
})

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId)
  if (!address) {
    return res.status(404).json({ message: 'Address not found.' })
  }

  const deletedWasDefault = address.isDefault
  address.deleteOne()

  if (deletedWasDefault && req.user.addresses[0]) {
    req.user.addresses[0].isDefault = true
  }

  await req.user.save()

  res.json({
    message: 'Address deleted successfully.',
    addresses: serializeUser(req.user).addresses,
  })
})

export const getProfileOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({
    orders: orders.map(serializeOrder),
  })
})
