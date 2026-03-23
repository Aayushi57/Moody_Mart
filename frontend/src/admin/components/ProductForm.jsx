import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiSave } from 'react-icons/fi'
import { useToast } from '../../context/ToastContext'

const emptyForm = {
  title: '',
  price: '',
  originalPrice: '',
  category: 'General',
  tags: '',
  description: '',
  image: '',
  stock: '',
  rating: '4.0',
}

export default function ProductForm({ open, onClose, product, onSave, categories = [] }) {
  const [form, setForm] = useState(emptyForm)
  const [useCustomCategory, setUseCustomCategory] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const defaultCategory = categories[0]?.name || 'General'

    if (product) {
      const selectedCategory = product.category || defaultCategory || ''
      const categoryExists = categories.some((entry) => entry.name === selectedCategory)

      setUseCustomCategory(!categoryExists)
      setForm({
        title: product.title || '',
        price: product.price || '',
        originalPrice: product.originalPrice || '',
        category: selectedCategory,
        tags: (product.tags || []).join(', '),
        description: product.description || '',
        image: product.image || '',
        stock: product.stock || '',
        rating: product.rating || '4.0',
      })
    } else {
      setUseCustomCategory(categories.length === 0)
      setForm({ ...emptyForm, category: defaultCategory })
    }
  }, [product, open, categories])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.title || !form.price || !form.category) {
      toast('Please fill all required fields.', 'error')
      return
    }

    try {
      await onSave({
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || undefined,
        stock: Number(form.stock) || 0,
        rating: Number(form.rating) || 4.0,
        tags: form.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      })

      toast(product ? 'Product updated!' : 'Product added!', 'success')
      onClose()
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to save product.', 'error')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-2xl bg-dark-700 border border-white/10 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-white/5 sticky top-0 bg-dark-700 z-10">
              <h2 className="text-white font-display font-bold text-xl">{product ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all">
                <FiX size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {form.image && (
                <div className="w-full h-40 rounded-xl overflow-hidden bg-dark-600 mb-2">
                  <img src={form.image} alt="preview" className="w-full h-full object-cover" onError={(event) => { event.target.style.display = 'none' }} />
                </div>
              )}

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Product Title *</label>
                <input value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="Wireless Headphones Pro" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Price (Rs) *</label>
                  <input type="number" value={form.price} onChange={(event) => update('price', event.target.value)} min="1" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" required />
                </div>
                <div>
                  <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Original Price (Rs)</label>
                  <input type="number" value={form.originalPrice} onChange={(event) => update('originalPrice', event.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Category *</label>
                  {!useCustomCategory && categories.length > 0 ? (
                    <select
                      value={form.category}
                      onChange={(event) => {
                        if (event.target.value === '__custom__') {
                          setUseCustomCategory(true)
                          update('category', '')
                          return
                        }

                        update('category', event.target.value)
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary-500 transition-all appearance-none cursor-pointer"
                    >
                      {categories.map((category) => (
                        <option key={category.id} value={category.name} className="bg-dark-700">{category.name}</option>
                      ))}
                      <option value="__custom__" className="bg-dark-700">Add new category</option>
                    </select>
                  ) : (
                    <>
                      <input
                        value={form.category}
                        onChange={(event) => update('category', event.target.value)}
                        placeholder="Enter category name"
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                      />
                      <p className="text-white/30 text-xs mt-2">
                        {categories.length === 0
                          ? 'No categories were found in the database yet. Enter one here and it will be created automatically.'
                          : 'Enter a new category name and it will be created automatically.'}
                      </p>
                      {categories.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setUseCustomCategory(false)
                            update('category', categories[0]?.name || '')
                          }}
                          className="text-primary-400 hover:text-primary-300 text-xs mt-2"
                        >
                          Use existing category instead
                        </button>
                      )}
                    </>
                  )}
                </div>
                <div>
                  <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Stock</label>
                  <input type="number" value={form.stock} onChange={(event) => update('stock', event.target.value)} min="0" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" />
                </div>
              </div>

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Image URL</label>
                <input value={form.image} onChange={(event) => update('image', event.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" />
              </div>

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Description</label>
                <textarea value={form.description} onChange={(event) => update('description', event.target.value)} rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all resize-none" />
              </div>

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Mood Tags</label>
                <input
                  value={form.tags}
                  onChange={(event) => update('tags', event.target.value)}
                  placeholder="Happy, Relax, Study"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                />
                <p className="text-white/30 text-xs mt-2">Used by Mood Shop recommendations. Leave blank to auto-map from the category.</p>
              </div>

              <div>
                <label className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1.5 block">Rating (0-5)</label>
                <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(event) => update('rating', event.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm font-medium transition-all">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2 py-3 rounded-xl text-sm">
                  <FiSave size={14} />
                  {product ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
