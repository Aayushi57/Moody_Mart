import mongoose from 'mongoose'

const moodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    label: { type: String, default: '' },
    description: { type: String, default: '' },
    emoji: { type: String, default: '' },
    color: { type: String, default: '#4F46E5' },
    categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('Mood', moodSchema)
