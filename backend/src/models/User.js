import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

const addressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: '' },
    landmark: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: 'India' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
)

const preferenceSchema = new mongoose.Schema(
  {
    emailNotifications: { type: Boolean, default: true },
    moodRecommendations: { type: Boolean, default: true },
    wishlistSaleAlerts: { type: Boolean, default: false },
  },
  { _id: false },
)

const savedCardSchema = new mongoose.Schema(
  {
    holderName: { type: String, default: '' },
    last4: { type: String, default: '' },
    expiry: { type: String, default: '' },
    brand: { type: String, default: '' },
  },
  { _id: false },
)

const savedUpiSchema = new mongoose.Schema(
  {
    id: { type: String, default: '' },
  },
  { _id: false },
)

const savedCheckoutSchema = new mongoose.Schema(
  {
    lastPaymentMethod: { type: String, enum: ['card', 'upi', 'cod'], default: 'cod' },
    card: { type: savedCardSchema, default: () => ({}) },
    upi: { type: savedUpiSchema, default: () => ({}) },
  },
  { _id: false },
)

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, default: '' },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    status: { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
    avatarUrl: { type: String, default: '' },
    otp: {
      code: { type: String, default: '' },
      expiresAt: { type: Date, default: null },
      type: { type: String, enum: ['signup', 'login', 'reset'], default: 'signup' },
    },
    socialLogin: {
      provider: { type: String, enum: ['google', 'none'], default: 'none' },
      providerId: { type: String, default: '' },
    },
    preferences: { type: preferenceSchema, default: () => ({}) },
    addresses: [addressSchema],
    savedCheckout: { type: savedCheckoutSchema, default: () => ({}) },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
)

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}

userSchema.statics.hashPassword = function hashPassword(password) {
  return bcrypt.hash(password, 12)
}

export default mongoose.model('User', userSchema)
