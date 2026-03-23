import mongoose from 'mongoose'

const wishlistItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  },
  { timestamps: true },
)

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    guestSessionId: { type: String, default: null, index: true },
    items: [wishlistItemSchema],
  },
  { timestamps: true },
)

export default mongoose.model('Wishlist', wishlistSchema)
