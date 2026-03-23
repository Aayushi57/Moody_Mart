import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiStar, FiAlertCircle, FiGrid, FiUpload } from 'react-icons/fi'
import DataTable from '../components/DataTable'
import ProductForm from '../components/ProductForm'
import CategoryManager from '../components/CategoryManager'
import BulkUploadModal from '../components/BulkUploadModal'
import { useAdmin } from '../../context/AdminContext'
import { useToast } from '../../context/ToastContext'
import { useStore } from '../../context/StoreContext'

export default function AdminProducts() {
  const {
    adminProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    refreshAdminData,
  } = useAdmin()
  const { toast } = useToast()
  const { formatCurrency } = useStore()
  const [formOpen, setFormOpen] = useState(false)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false)

  const handleSave = async (data) => {
    if (editProduct) {
      return updateProduct(editProduct.id, data)
    }

    return addProduct(data)
  }

  const handleDelete = async (product) => {
    await deleteProduct(product.id)
    setConfirmDelete(null)
    toast(`"${product.title}" deleted`, 'success')
  }

  const columns = [
    {
      key: 'image',
      label: 'Product',
      render: (image, row) => (
        <div className="flex items-center gap-3">
          <img
            src={image}
            alt=""
            className="w-10 h-10 rounded-xl object-cover bg-dark-600 flex-shrink-0"
            onError={(event) => {
              event.target.src = 'https://via.placeholder.com/40'
            }}
          />
          <div className="min-w-0">
            <p className="text-white text-sm font-medium line-clamp-1">{row.title}</p>
            <p className="text-white/30 text-xs">{row.category}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (price, row) => (
        <div>
          <p className="text-white font-semibold">{formatCurrency(price)}</p>
          {row.originalPrice && (
            <p className="text-white/30 text-xs line-through">{formatCurrency(row.originalPrice)}</p>
          )}
        </div>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (rating) => (
        <span className="flex items-center gap-1 text-yellow-400 font-semibold text-sm">
          <FiStar size={11} fill="currentColor" /> {rating}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (stock) => (
        <span className={`text-sm font-semibold ${
          stock > 20 ? 'text-green-400' : stock > 5 ? 'text-yellow-400' : 'text-red-400'
        }`}>
          {stock} units
        </span>
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_value, row) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditProduct(row)
              setFormOpen(true)
            }}
            className="w-8 h-8 rounded-xl bg-primary-600/10 hover:bg-primary-600/20 text-primary-400 flex items-center justify-center transition-all"
          >
            <FiEdit2 size={13} />
          </button>
          <button
            onClick={() => setConfirmDelete(row)}
            className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 flex items-center justify-center transition-all"
          >
            <FiTrash2 size={13} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-1">Products</h1>
        <p className="text-white/40 text-sm">{adminProducts.length} products in your store</p>
        {categories.length === 0 && (
          <p className="text-primary-400 text-xs mt-2">
            No categories exist yet. You can still add a product and create the first category directly from the form.
          </p>
        )}
      </motion.div>

      <DataTable
        title="All Products"
        columns={columns}
        data={adminProducts}
        actions={(
          <div className="flex items-center gap-2">
            <button
              onClick={() => setBulkOpen(true)}
              className="px-4 py-2 rounded-xl border border-white/5 bg-white/3 hover:bg-white/10 text-white/50 hover:text-white text-sm transition-all flex items-center gap-2"
            >
              <FiUpload size={14} /> Bulk
            </button>
            <button
              onClick={() => setCategoryManagerOpen(true)}
              className="px-4 py-2 rounded-xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 text-sm transition-all flex items-center gap-2"
            >
              <FiGrid size={14} /> Categories
            </button>
            <button
              onClick={() => {
                setEditProduct(null)
                setFormOpen(true)
              }}
              className="btn-primary flex items-center gap-2 text-sm py-2 px-4"
            >
              <FiPlus size={14} /> Add Product
            </button>
          </div>
        )}
      />

      <BulkUploadModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onRefresh={refreshAdminData}
      />

      <ProductForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditProduct(null)
        }}
        product={editProduct}
        onSave={handleSave}
        categories={categories}
      />

      <CategoryManager
        open={categoryManagerOpen}
        onClose={() => setCategoryManagerOpen(false)}
        categories={categories}
        onCreate={addCategory}
        onUpdate={updateCategory}
        onDelete={deleteCategory}
      />

      {confirmDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setConfirmDelete(null)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-dark-700 border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center"
          >
            <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiAlertCircle size={22} className="text-red-400" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Delete Product?</h3>
            <p className="text-white/50 text-sm mb-5">
              Are you sure you want to delete <strong className="text-white">"{confirmDelete.title}"</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white text-sm transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-all"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
