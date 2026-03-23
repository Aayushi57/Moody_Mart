import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiEdit2, FiGrid, FiPlus, FiSave, FiTrash2, FiX } from 'react-icons/fi'
import { useToast } from '../../context/ToastContext'

const iconSuggestions = ['💻', '👗', '📚', '✨', '🏠', '💎', '🎧', '🍵', '🎮', '🧴', '⌚', '🎁']

const emptyForm = {
  name: '',
  icon: '✨',
  color: '#4F46E5',
}

export default function CategoryManager({
  open,
  onClose,
  categories = [],
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [form, setForm] = useState(emptyForm)
  const [editCategory, setEditCategory] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const { toast } = useToast()

  useEffect(() => {
    if (!open) {
      setForm(emptyForm)
      setEditCategory(null)
      setDeletingId(null)
    }
  }, [open])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const startEdit = (category) => {
    setEditCategory(category)
    setForm({
      name: category.name || '',
      icon: category.icon || '✨',
      color: category.color || '#4F46E5',
    })
  }

  const resetForm = () => {
    setEditCategory(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.name.trim()) {
      toast('Category name is required.', 'error')
      return
    }

    setSaving(true)
    try {
      if (editCategory) {
        await onUpdate(editCategory.id, form)
        toast('Category updated successfully.', 'success')
      } else {
        await onCreate(form)
        toast('Category created successfully.', 'success')
      }

      resetForm()
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to save category.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (category) => {
    setDeletingId(category.id)
    try {
      await onDelete(category.id)
      toast(`Category "${category.name}" deleted.`, 'success')
      if (editCategory?.id === category.id) {
        resetForm()
      }
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to delete category.', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <motion.div initial={{ opacity: 0, scale: 0.94, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 18 }} className="relative w-full max-w-5xl bg-dark-700 border border-white/10 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/5 bg-dark-700/95 px-6 py-5 backdrop-blur">
              <div>
                <h2 className="text-white font-display font-bold text-xl">Manage Categories</h2>
                <p className="text-white/40 text-sm">Create categories with an icon or emoji, then use them directly in products.</p>
              </div>
              <button onClick={onClose} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all">
                <FiX size={16} />
              </button>
            </div>

            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-0">
              <div className="p-6 border-b lg:border-b-0 lg:border-r border-white/5">
                <div className="flex items-center gap-2 mb-5">
                  <FiGrid size={15} className="text-primary-400" />
                  <h3 className="text-white font-semibold">Existing Categories</h3>
                </div>

                {categories.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {categories.map((category) => (
                      <div key={category.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                              style={{ backgroundColor: `${category.color}20`, border: `1px solid ${category.color}50` }}
                            >
                              {category.icon || '✨'}
                            </div>
                            <div className="min-w-0">
                              <p className="text-white font-medium">{category.name}</p>
                              <p className="text-white/30 text-xs">{category.color}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(category)}
                              className="w-8 h-8 rounded-xl bg-primary-600/10 hover:bg-primary-600/20 text-primary-400 flex items-center justify-center transition-all"
                            >
                              <FiEdit2 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(category)}
                              disabled={deletingId === category.id}
                              className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center transition-all disabled:opacity-50"
                            >
                              <FiTrash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-8 text-center text-white/40 text-sm">
                    No categories yet. Create your first one from the form.
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-white font-semibold">{editCategory ? 'Edit Category' : 'Add Category'}</h3>
                    <p className="text-white/40 text-sm">Choose a display icon or emoji for the store.</p>
                  </div>
                  {editCategory && (
                    <button type="button" onClick={resetForm} className="text-primary-400 hover:text-primary-300 text-sm">
                      Add new instead
                    </button>
                  )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5 flex items-center gap-4">
                    <div
                      className="w-16 h-16 rounded-3xl flex items-center justify-center text-3xl flex-shrink-0"
                      style={{ backgroundColor: `${form.color}20`, border: `1px solid ${form.color}50` }}
                    >
                      {form.icon || '✨'}
                    </div>
                    <div>
                      <p className="text-white font-medium">{form.name || 'Category Preview'}</p>
                      <p className="text-white/40 text-sm">This is how the category will appear on the website.</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">Category Name</label>
                    <input
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      placeholder="Electronics"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">Icon / Emoji</label>
                    <input
                      value={form.icon}
                      onChange={(event) => update('icon', event.target.value)}
                      placeholder="💻"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                    />
                    <div className="flex flex-wrap gap-2 mt-3">
                      {iconSuggestions.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => update('icon', icon)}
                          className={`w-10 h-10 rounded-xl border text-xl transition-all ${form.icon === icon ? 'border-primary-500 bg-primary-600/15' : 'border-white/10 bg-white/5 hover:border-white/20'}`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={form.color}
                        onChange={(event) => update('color', event.target.value)}
                        className="h-12 w-14 rounded-xl border border-white/10 bg-white/5 p-1"
                      />
                      <input
                        value={form.color}
                        onChange={(event) => update('color', event.target.value)}
                        placeholder="#4F46E5"
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm font-medium transition-all">
                      Close
                    </button>
                    <button type="submit" disabled={saving} className="flex-1 btn-primary flex items-center justify-center gap-2 py-3 rounded-xl text-sm disabled:opacity-60">
                      {editCategory ? <FiSave size={14} /> : <FiPlus size={14} />}
                      {editCategory ? 'Update Category' : 'Add Category'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
