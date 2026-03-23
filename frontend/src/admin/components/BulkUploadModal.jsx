import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiUpload, FiAlertCircle, FiCheck } from 'react-icons/fi'
import { bulkUploadProducts } from '../../services/adminService'
import { useToast } from '../../context/ToastContext'

export default function BulkUploadModal({ open, onClose, onRefresh }) {
  const [jsonInput, setJsonInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const { toast } = useToast()

  const handleUpload = async () => {
    try {
      const products = JSON.parse(jsonInput)
      if (!Array.isArray(products)) {
        toast('Input must be a JSON array of products', 'error')
        return
      }

      setLoading(true)
      const res = await bulkUploadProducts(products)
      setResults(res.results)
      toast(res.message, res.results.failed === 0 ? 'success' : 'info')
      if (res.results.success > 0) {
        onRefresh()
      }
    } catch (e) {
      toast('Invalid JSON format', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-dark-700 border border-white/10 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-white/10 bg-white/3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary-600/20 flex items-center justify-center">
              <FiUpload className="text-primary-400" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Bulk Product Upload</h3>
              <p className="text-white/40 text-xs">Pasting JSON array of products</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-xl hover:bg-white/5 text-white/40 hover:text-white transition-all flex items-center justify-center">
            <FiX size={20} />
          </button>
        </div>

        <div className="p-6">
          {!results ? (
            <div className="space-y-4">
              <div className="bg-primary-500/5 border border-primary-500/20 rounded-2xl p-4">
                <p className="text-primary-300 text-xs font-medium mb-2 uppercase tracking-wider">Example Format</p>
                <code className="text-white/60 text-[10px] block font-mono whitespace-pre bg-black/40 p-3 rounded-xl border border-white/5">
{`[
  { 
    "title": "Neon Hoodie", 
    "price": 1299, 
    "category": "Clothing",
    "image": "https://images.unsplash.com...",
    "stock": 50,
    "tags": ["Happy", "Party"]
  }
]`}
                </code>
              </div>

              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Paste your JSON array here..."
                className="w-full h-64 bg-black/20 border border-white/10 rounded-2xl p-4 text-white text-sm font-mono focus:outline-none focus:border-primary-500 transition-all resize-none"
              />

              <button
                onClick={handleUpload}
                disabled={loading || !jsonInput.trim()}
                className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Start Bulk Upload'}
              </button>
            </div>
          ) : (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-center">
                  <p className="text-green-400 text-3xl font-bold">{results.success}</p>
                  <p className="text-white/40 text-xs uppercase font-semibold mt-1">Succeeded</p>
                </div>
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center">
                  <p className="text-red-400 text-3xl font-bold">{results.failed}</p>
                  <p className="text-white/40 text-xs uppercase font-semibold mt-1">Failed</p>
                </div>
              </div>

              {results.errors.length > 0 && (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                  <p className="text-white/60 text-sm font-semibold mb-3">Error Details</p>
                  {results.errors.map((err, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-white/3 rounded-xl border border-white/5">
                      <FiAlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={14} />
                      <div>
                        <p className="text-white text-xs font-medium">{err.title}</p>
                        <p className="text-red-400/70 text-[10px]">{err.error}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => {
                  setResults(null)
                  setJsonInput('')
                }}
                className="w-full py-4 text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all font-semibold"
              >
                Upload More
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
