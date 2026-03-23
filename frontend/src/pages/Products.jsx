import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSearch, FiFilter, FiX, FiChevronDown } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import Loader from '../components/Loader'
import { getCategories, getProducts } from '../services/storeService'

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
]

export default function Products() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All')
  const [priceRange, setPriceRange] = useState([0, 15000])
  const [sortBy, setSortBy] = useState('default')
  const [showFilters, setShowFilters] = useState(false)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    getCategories()
      .then((items) => {
        if (active) setCategories(items)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadProducts() {
      setLoading(true)
      try {
        const response = await getProducts({
          search,
          category: selectedCategory,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
          sort: sortBy,
        })
        if (active) setProducts(response.products)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProducts().catch(() => {
      if (active) {
        setProducts([])
        setLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [search, selectedCategory, priceRange, sortBy])

  const allCategories = ['All', ...categories.map((category) => category.name)]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-white mb-2">All Products</h1>
          <p className="text-white/40">{products.length} products found</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={16} />
            <input type="text" placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} className="input-field pl-10" />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <FiX size={16} />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="input-field pr-10 appearance-none cursor-pointer min-w-[160px] text-sm">
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value} className="bg-dark-700">
                    {option.label}
                  </option>
                ))}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" size={14} />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-medium text-sm transition-all ${showFilters ? 'bg-primary-600 border-primary-600 text-white' : 'border-white/10 text-white/70 hover:text-white hover:bg-white/5'}`}>
              <FiFilter size={14} /> Filters
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-6">
              <div className="card-glass p-6 rounded-2xl">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-white/70 text-sm font-medium mb-3 block">
                      Price Range: Rs {priceRange[0].toLocaleString()} - Rs {priceRange[1].toLocaleString()}
                    </label>
                    <input type="range" min={0} max={15000} step={100} value={priceRange[1]} onChange={(event) => setPriceRange([0, Number(event.target.value)])} className="w-full accent-primary-500" />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        setSearch('')
                        setSelectedCategory('All')
                        setPriceRange([0, 15000])
                        setSortBy('default')
                      }}
                      className="text-sm text-white/50 hover:text-white border border-white/10 hover:border-white/30 px-4 py-2 rounded-xl transition-all"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-6">
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="card-glass p-4 rounded-2xl sticky top-24">
              <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Categories</h3>
              <div className="space-y-1">
                {allCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all ${selectedCategory === category ? 'bg-primary-600 text-white font-medium' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="lg:hidden w-full mb-4">
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {allCategories.map((category) => (
                <button key={category} onClick={() => setSelectedCategory(category)} className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-medium transition-all ${selectedCategory === category ? 'bg-primary-600 text-white' : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'}`}>
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            {loading ? (
              <Loader />
            ) : (
              <AnimatePresence mode="wait">
                {products.length > 0 ? (
                  <motion.div key={selectedCategory + search + sortBy} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
                    {products.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
                  </motion.div>
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-white font-semibold text-xl mb-2">No products found</h3>
                    <p className="text-white/40 mb-6">Try different filters or search terms</p>
                    <button onClick={() => { setSearch(''); setSelectedCategory('All') }} className="btn-primary">
                      Clear Filters
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
