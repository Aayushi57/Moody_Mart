import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    sku: { type: String, trim: true, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: null },
    description: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    tags: [{ type: String }],
    badge: { type: String, default: null },
    badgeColor: { type: String, default: null },
    stockQuantity: { type: Number, default: 0, min: 0 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
  },
  { timestamps: true },
)

productSchema.index({ title: 'text', tags: 'text' })

export default mongoose.model('Product', productSchema)
