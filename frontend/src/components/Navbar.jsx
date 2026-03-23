import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiShoppingCart, FiUser, FiMenu, FiX, FiSearch, FiZap, FiLogIn, FiUserPlus, FiLogOut } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { searchProducts } from '../services/storeService'

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSearch, setShowSearch] = useState(false)
  const { cartCount } = useCart()
  const { user, logout } = useAuth()
  const { settings, formatCurrency } = useStore()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setShowSearch(false)
    setSearchQuery('')
  }, [location.pathname])

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([])
      return
    }

    let active = true
    const timer = setTimeout(() => {
      searchProducts(searchQuery)
        .then((results) => {
          if (active) setSearchResults(results)
        })
        .catch(() => {
          if (active) setSearchResults([])
        })
    }, 250)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [searchQuery])

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Shop' },
    { to: '/mood-ai', label: 'Mood Shop', special: true },
  ]

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }} className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-dark-800/90 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-black/20' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.storeName}
                className="w-9 h-9 rounded-lg object-cover border border-white/10 group-hover:scale-110 transition-transform"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FiZap className="text-white text-sm" />
              </div>
            )}
            <span className="font-display font-bold text-xl text-white">{settings.storeName}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className={`px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${link.special ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white hover:shadow-lg hover:shadow-primary-600/30' : location.pathname === link.to ? 'text-primary-400 bg-primary-600/10' : 'text-white/70 hover:text-white hover:bg-white/5'}`}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button onClick={() => setShowSearch(!showSearch)} className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all">
                <FiSearch size={20} />
              </button>
              <AnimatePresence>
                {showSearch && (
                  <motion.div initial={{ opacity: 0, scale: 0.95, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -10 }} className="absolute right-0 top-12 w-80 bg-dark-700 border border-white/10 rounded-2xl p-3 shadow-2xl">
                    <input type="text" placeholder="Search products..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="input-field text-sm" autoFocus />
                    {searchResults.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {searchResults.map((product) => (
                          <button
                            key={product.id}
                            onClick={() => {
                              navigate(`/product/${product.id}`)
                              setShowSearch(false)
                              setSearchQuery('')
                            }}
                            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all text-left"
                          >
                            <img src={product.image} alt={product.title} className="w-10 h-10 rounded-lg object-cover" />
                            <div>
                              <p className="text-sm text-white font-medium line-clamp-1">{product.title}</p>
                              <p className="text-xs text-white/50">{formatCurrency(product.price)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/cart" className="relative p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all">
              <FiShoppingCart size={20} />
              {cartCount > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 rounded-full text-xs text-white flex items-center justify-center font-bold">{cartCount}</motion.span>}
            </Link>

            {user ? (
              <div className="hidden sm:flex items-center gap-2 ml-1 pl-3 border-l border-white/10">
                <Link to={user.role === 'admin' ? '/admin/dashboard' : '/profile'} className="flex items-center gap-2 text-white/70 hover:text-white px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/5">
                  <FiUser size={16} /> {user.role === 'admin' ? 'Dashboard' : 'Profile'}
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-2 text-white/70 hover:text-white px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/5">
                  <FiLogOut size={16} /> Logout
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 ml-1 pl-3 border-l border-white/10">
                <Link to="/login" className="flex items-center gap-2 text-white/70 hover:text-white px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/5">
                  <FiLogIn size={16} /> Login
                </Link>
                <Link to="/signup" className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-primary-500/20">
                  <FiUserPlus size={16} /> Sign Up
                </Link>
              </div>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="md:hidden bg-dark-800/95 backdrop-blur-xl border-t border-white/5 overflow-hidden">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${link.special ? 'bg-gradient-to-r from-primary-600 to-purple-600 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'}`}>
                  {link.label}
                </Link>
              ))}

              {user ? (
                <>
                  <Link to={user.role === 'admin' ? '/admin/dashboard' : '/profile'} className="flex items-center gap-2 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all font-medium">
                    <FiUser size={18} /> {user.role === 'admin' ? 'Dashboard' : 'Profile'}
                  </Link>
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all font-medium">
                    <FiLogOut size={18} /> Logout
                  </button>
                </>
              ) : (
                <div className="border-t border-white/10 mt-4 pt-4 space-y-2">
                  <Link to="/login" className="flex items-center gap-2 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all font-medium">
                    <FiLogIn size={18} /> Login
                  </Link>
                  <Link to="/signup" className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary-600/20 text-primary-400 font-medium hover:bg-primary-600/30 transition-all border border-primary-500/20">
                    <FiUserPlus size={18} /> Create Account
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
