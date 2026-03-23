import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSearch, FiX, FiTrendingUp } from 'react-icons/fi'
import { searchProducts } from '../services/storeService'

const trending = ['Headphones', 'Skincare', 'Books', 'Dress', 'Watch']

export default function SearchBar({ onClose }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([])
      return
    }

    let active = true
    const timer = setTimeout(() => {
      searchProducts(query)
        .then((items) => {
          if (active) setResults(items)
        })
        .catch(() => {
          if (active) setResults([])
        })
    }, 200)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  const go = (product) => {
    navigate(`/product/${product.id}`)
    onClose?.()
  }

  return (
    <div className="p-4">
      <div className="relative mb-4">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search for products, categories..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="input-field pl-12 pr-12 text-base py-4 rounded-2xl"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
            <FiX size={16} />
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="space-y-1">
          {results.map((product) => (
            <button key={product.id} onClick={() => go(product)} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-left">
              <img src={product.image} alt="" className="w-12 h-12 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm line-clamp-1">{product.title}</p>
                <p className="text-white/40 text-xs">{product.category} • Rs {product.price.toLocaleString()}</p>
              </div>
            </button>
          ))}
        </div>
      ) : !query ? (
        <div>
          <p className="text-white/30 text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
            <FiTrendingUp size={12} /> Trending Searches
          </p>
          <div className="flex flex-wrap gap-2">
            {trending.map((item) => (
              <button key={item} onClick={() => setQuery(item)} className="px-3 py-1.5 text-sm bg-white/5 hover:bg-primary-600/20 border border-white/10 hover:border-primary-600/30 text-white/60 hover:text-white rounded-full transition-all">
                {item}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-center text-white/30 py-8 text-sm">No results for "{query}"</p>
      )}
    </div>
  )
}
