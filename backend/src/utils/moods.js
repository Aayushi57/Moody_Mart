import Category from '../models/Category.js'
import Mood from '../models/Mood.js'
import { slugify } from './slugify.js'

const DEFAULT_MOODS = [
  {
    name: 'Happy',
    label: "You're glowing!",
    description: 'Bright, colorful picks to match your energy.',
    emoji: '😊',
    color: '#F59E0B',
    categories: ['Fashion', 'Accessories', 'Electronics'],
  },
  {
    name: 'Sad',
    label: 'A little down?',
    description: 'Comfort picks to lift your spirits.',
    emoji: '😢',
    color: '#6366F1',
    categories: ['Skincare', 'Books', 'Home & Living'],
  },
  {
    name: 'Relax',
    label: 'Chill mode on',
    description: 'Calming essentials for a peaceful evening.',
    emoji: '😌',
    color: '#10B981',
    categories: ['Skincare', 'Home & Living', 'Books'],
  },
  {
    name: 'Party',
    label: "Let's get lit!",
    description: 'Bold, festive choices for the night ahead.',
    emoji: '🎉',
    color: '#EC4899',
    categories: ['Fashion', 'Accessories', 'Electronics'],
  },
  {
    name: 'Study',
    label: 'Focus activated',
    description: 'Tools to maximize your productivity.',
    emoji: '📚',
    color: '#06B6D4',
    categories: ['Electronics', 'Books', 'Accessories'],
  },
]

function toTitleCase(value = '') {
  return value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function normalizeMoodTag(value = '') {
  const normalized = toTitleCase(value)
  const defaultMood = DEFAULT_MOODS.find((mood) => mood.name.toLowerCase() === normalized.toLowerCase())
  return defaultMood?.name || normalized
}

export function normalizeMoodTags(input) {
  const values = Array.isArray(input) ? input : String(input || '').split(',')
  return [...new Set(values.map(normalizeMoodTag).filter(Boolean))]
}

export async function ensureDefaultMoods() {
  const moodsCount = await Mood.countDocuments({})
  if (moodsCount > 0) {
    return Mood.find({ isActive: true }).sort({ name: 1 })
  }

  const categories = await Category.find({ isActive: true })
  const categoriesByName = new Map(categories.map((category) => [category.name.toLowerCase(), category]))

  const payload = DEFAULT_MOODS.map((mood) => ({
    name: mood.name,
    slug: slugify(mood.name),
    label: mood.label,
    description: mood.description,
    emoji: mood.emoji,
    color: mood.color,
    categoryIds: mood.categories
      .map((categoryName) => categoriesByName.get(categoryName.toLowerCase())?._id)
      .filter(Boolean),
    isActive: true,
  }))

  if (payload.length) {
    try {
      await Mood.insertMany(payload)
    } catch (error) {
      if (error?.code !== 11000) {
        throw error
      }
    }
  }

  return Mood.find({ isActive: true }).sort({ name: 1 })
}

export async function inferMoodTagsForCategory(categoryId) {
  if (!categoryId) return []

  const moods = await ensureDefaultMoods()
  const categoryIdString = categoryId.toString()

  return moods
    .filter((mood) => mood.categoryIds?.some((entry) => entry.toString() === categoryIdString))
    .map((mood) => mood.name)
}
