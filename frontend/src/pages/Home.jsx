import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight, FiZap, FiStar, FiTrendingUp, FiShield, FiTruck, FiRefreshCw } from 'react-icons/fi'
import ProductCard from '../components/ProductCard'
import CategoryCard from '../components/CategoryCard'
import Loader from '../components/Loader'
import { useStore } from '../context/StoreContext'
import { getHomeData, getMoodRecommendations, getMoods, getProducts } from '../services/storeService'

const features = [
  { icon: FiTruck, title: 'Free Delivery', desc: 'On all orders above Rs 499', color: '#4F46E5' },
  { icon: FiShield, title: 'Secure Payment', desc: 'Protected order sessions', color: '#10B981' },
  { icon: FiRefreshCw, title: 'Easy Returns', desc: '7-day hassle-free returns', color: '#F59E0B' },
  { icon: FiZap, title: 'Mood Powered', desc: 'Smart mood-based picks', color: '#EC4899' },
]

export default function Home() {
  const [activeMood, setActiveMood] = useState(null)
  const [homeData, setHomeData] = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [moods, setMoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeMoodProducts, setActiveMoodProducts] = useState([])
  const [loadingMoodProducts, setLoadingMoodProducts] = useState(false)
  const { settings, formatCurrency } = useStore()

  useEffect(() => {
    let active = true

    async function loadHome() {
      setLoading(true)
      try {
        const [home, moodData, productsData] = await Promise.all([getHomeData(), getMoods(), getProducts()])
        if (!active) return
        setHomeData(home)
        setMoods(moodData)
        setAllProducts(productsData.products)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadHome().catch(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  const featured = homeData?.featuredProducts || []
  const trending = homeData?.trendingProducts || []
  const categories = homeData?.categories || []
  const testimonials = homeData?.testimonials || []

  const relaxPreview = useMemo(
    () => allProducts.filter((product) => product.tags?.includes('Relax')).slice(0, 2),
    [allProducts],
  )

  const averageRating = useMemo(() => {
    if (!allProducts.length) return '0.0'
    const total = allProducts.reduce((sum, product) => sum + (product.rating || 0), 0)
    return (total / allProducts.length).toFixed(1)
  }, [allProducts])

  if (loading && !homeData) {
    return <Loader />
  }

  const handleMoodToggle = async (mood) => {
    if (activeMood?.id === mood.id) {
      setActiveMood(null)
      setActiveMoodProducts([])
      return
    }

    setActiveMood(mood)
    setLoadingMoodProducts(true)

    try {
      const response = await getMoodRecommendations(mood.slug)
      setActiveMoodProducts(response.products.slice(0, 4))
    } catch {
      setActiveMoodProducts([])
    } finally {
      setLoadingMoodProducts(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      <section className="relative min-h-screen flex items-center overflow-hidden pt-16">
        <div className="absolute inset-0 bg-dark-900">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-900/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 bg-primary-600/10 border border-primary-600/20 rounded-full px-4 py-2 mb-6"
              >
                <FiZap size={14} className="text-primary-400" />
                <span className="text-primary-400 text-sm font-medium">API-Backed Mood Shopping</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-5xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-tight mb-6"
              >
                Shop by{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-400 via-purple-400 to-pink-400">
                  Your Mood
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-white/50 text-lg leading-relaxed mb-10 max-w-lg"
              >
                {homeData?.settings?.tagline || settings.tagline}. Products, categories, testimonials, and mood recommendations now come from your backend database.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-4 mb-12"
              >
                <Link to="/mood-ai" className="btn-primary flex items-center gap-2 text-base">
                  Try Mood Shop <FiArrowRight size={16} />
                </Link>
                <Link to="/products" className="btn-outline flex items-center gap-2 text-base">
                  Browse All Products
                </Link>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex gap-8">
                {[
                  { value: `${allProducts.length}+`, label: 'Live Products' },
                  { value: `${categories.length}`, label: 'Categories' },
                  { value: `${averageRating}/5`, label: 'Avg Rating' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-white/40 text-sm">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            <div className="relative hidden lg:block">
              <div className="relative h-[500px]">
                <motion.div
                  animate={{ y: [0, -12, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                  className="absolute top-10 left-10 right-10 card-glass p-6 rounded-3xl"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                      <FiZap className="text-white" />
                    </div>
                    <div>
                      <p className="text-white font-semibold">MoodBot</p>
                      <p className="text-white/40 text-xs">Live recommendations</p>
                    </div>
                  </div>
                  <p className="text-white/70 text-sm mb-4">Products for a Relax mood are pulled from the live catalog and matched to your mood selections.</p>
                  <div className="grid grid-cols-2 gap-3">
                    {relaxPreview.map((product) => (
                      <div key={product.id} className="bg-white/5 rounded-xl p-2 flex gap-2 items-center">
                        <img src={product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="text-white text-xs font-medium line-clamp-1">{product.title}</p>
                          <p className="text-primary-400 text-xs">{formatCurrency(product.price)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {moods.map((mood, i) => (
                  <motion.div
                    key={mood.id}
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 2.5 + i * 0.3, delay: i * 0.4, ease: 'easeInOut' }}
                    className="absolute"
                    style={{
                      bottom: `${20 + i * 30}px`,
                      right: i % 2 === 0 ? '20px' : 'auto',
                      left: i % 2 !== 0 ? '20px' : 'auto',
                      ...(i > 2 ? { bottom: `${(i - 3) * 60}px`, right: `${i * 20}px` } : {}),
                    }}
                  >
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-sm border text-sm font-medium" style={{ backgroundColor: `${mood.color}15`, borderColor: `${mood.color}30`, color: mood.color }}>
                      {mood.emoji} {mood.name}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <div className="w-px h-12 bg-gradient-to-b from-primary-500 to-transparent" />
        </motion.div>
      </section>

      <section className="py-12 border-y border-white/5 bg-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${feature.color}15` }}>
                  <feature.icon size={18} style={{ color: feature.color }} />
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{feature.title}</p>
                  <p className="text-white/40 text-xs">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="inline-flex items-center gap-2 bg-purple-600/10 border border-purple-600/20 rounded-full px-4 py-2 mb-4">
              <FiZap size={14} className="text-purple-400" />
              <span className="text-purple-400 text-sm font-medium">Mood API</span>
            </motion.div>
            <h2 className="section-title">How are you feeling today?</h2>
            <p className="section-subtitle">Choose a mood and see products matched from the live database</p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {moods.map((mood, i) => (
              <motion.button
                key={mood.id}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleMoodToggle(mood)}
                className={`mood-chip flex items-center gap-3 px-6 py-4 rounded-2xl border font-medium transition-all duration-300 ${
                  activeMood?.id === mood.id ? 'text-white shadow-2xl scale-105' : 'bg-white/5 border-white/10 text-white/70 hover:text-white'
                }`}
                style={activeMood?.id === mood.id ? { backgroundColor: `${mood.color}20`, borderColor: mood.color, boxShadow: `0 0 30px ${mood.color}40` } : {}}
              >
                <span className="text-2xl">{mood.emoji}</span>
                <span>{mood.name}</span>
              </motion.button>
            ))}
          </div>

          {activeMood && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-semibold text-white">
                  Perfect for {activeMood.emoji} {activeMood.name} mood
                </h3>
                <Link to="/mood-ai" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
                  See all <FiArrowRight size={14} />
                </Link>
              </div>
              {loadingMoodProducts ? (
                <div className="text-center text-white/40 py-8">Loading mood-based products...</div>
              ) : activeMoodProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {activeMoodProducts.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
                </div>
              ) : (
                <div className="text-center text-white/40 py-8">No products are mapped to this mood yet.</div>
              )}
            </motion.div>
          )}

          {!activeMood && <div className="text-center text-white/30 py-8">Select a mood above to see recommendations</div>}
        </div>
      </section>

      <section className="py-20 bg-dark-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title mb-1">Shop by Category</h2>
              <p className="text-white/40">Discover curated collections</p>
            </div>
            <Link to="/products" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {categories.map((category, i) => <CategoryCard key={category.id} category={category} index={i} />)}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title mb-1">Featured Products</h2>
              <p className="text-white/40">Live products from your database</p>
            </div>
            <Link to="/products" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
              View all <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
          </div>
        </div>
      </section>

      <section className="py-20 bg-dark-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FiTrendingUp className="text-pink-400" />
                <span className="text-pink-400 text-sm font-medium uppercase tracking-wider">Trending Now</span>
              </div>
              <h2 className="section-title mb-1">Hot This Week</h2>
            </div>
            <Link to="/products" className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1">
              See more <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {trending.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">Testimonials are now loaded from the database</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <motion.div key={testimonial.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card-glass p-6 rounded-2xl hover:border-primary-600/30 transition-all duration-300">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, starIndex) => (
                    <FiStar key={starIndex} size={14} className="star-filled" fill="currentColor" />
                  ))}
                </div>
                <p className="text-white/70 text-sm leading-relaxed mb-5 italic">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="text-white font-medium text-sm">{testimonial.name}</p>
                    <p className="text-white/40 text-xs">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 to-purple-700 p-12 text-center">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-64 h-64 bg-pink-500 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
            </div>
            <div className="relative z-10">
              <div className="text-sm font-semibold uppercase tracking-[0.3em] text-white/70 mb-4">Live Store</div>
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4">Ready to shop with your mood?</h2>
              <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">Browse live products, build your cart on the backend, and turn this frontend into a real store.</p>
              <Link to="/mood-ai" className="inline-flex items-center gap-2 bg-white text-primary-600 font-semibold px-8 py-4 rounded-2xl hover:bg-white/90 transition-all hover:shadow-xl hover:shadow-black/20">
                Start Mood Shopping <FiArrowRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  )
}
