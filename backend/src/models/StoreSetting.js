import mongoose from 'mongoose'

const storeSettingSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: 'Moody Mart' },
    tagline: { type: String, default: 'AI-Powered Mood Shopping' },
    supportEmail: { type: String, default: 'support@moodymart.com' },
    supportPhone: { type: String, default: '+91 98765 43210' },
    currency: { type: String, default: 'INR' },
    language: { type: String, default: 'English' },
    logoUrl: { type: String, default: '' },
    notifications: {
      newOrders: { type: Boolean, default: true },
      orderShipped: { type: Boolean, default: true },
      lowStock: { type: Boolean, default: true },
      newUser: { type: Boolean, default: true },
      newsletter: { type: Boolean, default: false },
      weeklyReport: { type: Boolean, default: true },
    },
    security: {
      twoFactor: { type: Boolean, default: false },
      loginAlerts: { type: Boolean, default: true },
      sessionTimeout: { type: String, default: '30' },
    },
  },
  { timestamps: true },
)

export default mongoose.model('StoreSetting', storeSettingSchema)
