import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiShoppingCart, FiHeart, FiStar, FiCheck, FiShare2, FiMinus, FiPlus } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import Loader from '../components/Loader'
import { getProduct, getProductReviews, submitProductReview } from '../services/storeService'

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart, toggleWishlist, isInWishlist } = useCart()
  const { toast } = useToast()
  const { user } = useAuth()
  const { formatCurrency } = useStore()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [myReview, setMyReview] = useState(null)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    let active = true

    async function loadProduct() {
      setLoading(true)
      try {
        const [productData, reviewData] = await Promise.all([getProduct(id), getProductReviews(id)])
        if (!active) return
        setProduct(productData.product)
        setRelated(productData.relatedProducts)
        setReviews(reviewData.reviews)
        setMyReview(reviewData.myReview)
        setReviewForm({
          rating: reviewData.myReview?.rating || 5,
          comment: reviewData.myReview?.text || '',
        })
      } catch {
        if (active) setProduct(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProduct()

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return <Loader />
  }

  if (!product) {
    return (
      <div className="pt-24 min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-display font-bold text-white mb-4">Product not found</h2>
        <Link to="/products" className="btn-primary">Back to Products</Link>
      </div>
    )
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  const inWishlist = isInWishlist(product.id)

  const handleAddToCart = async () => {
    try {
      await addToCart(product, quantity)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to add item to cart.', 'error')
    }
  }

  const handleToggleWishlist = async () => {
    try {
      const action = await toggleWishlist(product)
      toast(action === 'added' ? 'Added to wishlist.' : 'Removed from wishlist.', 'success')
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to update wishlist.', 'error')
    }
  }

  const handleReviewSubmit = async (event) => {
    event.preventDefault()

    if (!user) {
      toast('Please log in to rate this product.', 'error')
      return
    }

    setSubmittingReview(true)
    try {
      const response = await submitProductReview(id, reviewForm)
      const reviewData = await getProductReviews(id)

      setProduct(response.product)
      setReviews(reviewData.reviews)
      setMyReview(reviewData.myReview)
      setReviewForm({
        rating: reviewData.myReview?.rating || reviewForm.rating,
        comment: reviewData.myReview?.text || reviewForm.comment,
      })

      toast(response.message, 'success')
    } catch (error) {
      toast(error?.response?.data?.message || 'Unable to save your rating.', 'error')
    } finally {
      setSubmittingReview(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-24 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm text-white/40 mb-8">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-white transition-colors">Products</Link>
          <span>/</span>
          <Link to={`/products?category=${product.category}`} className="hover:text-white transition-colors">{product.category}</Link>
          <span>/</span>
          <span className="text-white/70 line-clamp-1">{product.title}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          <div>
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="aspect-square rounded-3xl overflow-hidden bg-dark-700 border border-white/10">
              <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <Link to={`/products?category=${product.category}`} className="text-sm text-primary-400 hover:text-primary-300 font-medium uppercase tracking-wider">
                {product.category}
              </Link>
              {product.badge && (
                <span className="badge text-xs" style={{ backgroundColor: `${product.badgeColor}20`, border: `1px solid ${product.badgeColor}40`, color: product.badgeColor }}>
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-display font-bold text-white mb-4">{product.title}</h1>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FiStar key={star} size={16} className={star <= Math.round(product.rating) ? 'star-filled' : 'star-empty'} fill={star <= Math.round(product.rating) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span className="text-white font-semibold">{product.rating}</span>
              <span className="text-white/40 text-sm">({product.reviews?.toLocaleString()} ratings)</span>
            </div>

            <div className="flex items-center gap-4 mb-5 p-4 bg-white/3 border border-white/5 rounded-2xl">
              <span className="text-4xl font-bold text-white">{formatCurrency(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xl text-white/30 line-through">{formatCurrency(product.originalPrice)}</span>
                  <span className="badge bg-green-500/20 text-green-400 border border-green-500/30">{discount}% OFF</span>
                </>
              )}
            </div>

            <p className="text-white/60 leading-relaxed mb-6">{product.description}</p>

            {product.tags?.length > 0 && (
              <div className="flex items-center gap-2 mb-6 flex-wrap">
                <span className="text-white/40 text-sm">Mood:</span>
                {product.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-primary-600/10 border border-primary-600/20 text-primary-400 px-3 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 mb-6">
              <span className="text-white/60 text-sm font-medium">Quantity:</span>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl p-1">
                <button onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-primary-600 flex items-center justify-center text-white transition-all">
                  <FiMinus size={14} />
                </button>
                <span className="text-white font-semibold w-8 text-center">{quantity}</span>
                <button onClick={() => setQuantity((value) => value + 1)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-primary-600 flex items-center justify-center text-white transition-all">
                  <FiPlus size={14} />
                </button>
              </div>
            </div>

            <div className="flex gap-3 mb-6">
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleAddToCart} className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-semibold text-base transition-all duration-300 ${added ? 'bg-green-500 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-xl hover:shadow-primary-600/30'}`}>
                {added ? <><FiCheck size={18} /> Added to Cart!</> : <><FiShoppingCart size={18} /> Add to Cart</>}
              </motion.button>
              <button onClick={handleToggleWishlist} className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-all ${inWishlist ? 'bg-red-500 border-red-500 text-white' : 'border-white/10 text-white/60 hover:border-red-500/40 hover:text-red-400'}`}>
                <FiHeart size={18} fill={inWishlist ? 'currentColor' : 'none'} />
              </button>
              <button onClick={() => navigator.clipboard?.writeText(window.location.href)} className="w-14 h-14 rounded-2xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all">
                <FiShare2 size={18} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: '🚚', title: 'Free Delivery', desc: 'Above Rs 499' },
                { icon: '🔄', title: 'Easy Returns', desc: '7 days' },
                { icon: '🔒', title: 'Secure Pay', desc: 'Protected' },
              ].map((guarantee) => (
                <div key={guarantee.title} className="text-center p-3 bg-white/3 rounded-xl">
                  <div className="text-xl mb-1">{guarantee.icon}</div>
                  <p className="text-white text-xs font-medium">{guarantee.title}</p>
                  <p className="text-white/40 text-xs">{guarantee.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 mb-20">
          <div className="card-glass p-6 rounded-3xl h-fit">
            <h2 className="text-2xl font-display font-bold text-white mb-4">Rate This Product</h2>
            <p className="text-white/40 text-sm mb-6">
              {myReview ? 'You already rated this product. You can update your rating anytime.' : 'Logged-in users can give a star rating and short review.'}
            </p>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-5">
                <div>
                  <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-2 block">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm((current) => ({ ...current, rating: star }))}
                        className="text-2xl transition-transform hover:scale-110"
                      >
                        <FiStar
                          className={star <= reviewForm.rating ? 'star-filled' : 'text-white/20'}
                          fill={star <= reviewForm.rating ? 'currentColor' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-2 block">Your Review</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
                    rows={5}
                    placeholder="What did you like about this product?"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all resize-none"
                  />
                </div>

                <button type="submit" disabled={submittingReview} className="btn-primary w-full py-3.5 rounded-2xl disabled:opacity-60">
                  {submittingReview ? 'Saving Rating...' : myReview ? 'Update Rating' : 'Submit Rating'}
                </button>
              </form>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-white/60 text-sm mb-4">Please sign in to submit a product rating.</p>
                <Link to="/login" className="btn-primary inline-flex items-center justify-center px-5 py-3 rounded-2xl">
                  Login to Rate
                </Link>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-display font-bold text-white">Customer Reviews</h2>
                <p className="text-white/40 text-sm mt-1">Average rating {product.rating} from {product.reviews?.toLocaleString()} ratings</p>
              </div>
            </div>

            {reviews.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {reviews.map((review, index) => (
                  <motion.div key={review.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} className={`card-glass p-5 rounded-2xl ${myReview?.id === review.id ? 'border-primary-500/30' : ''}`}>
                    <div className="flex gap-1 mb-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar key={star} size={12} className={star <= review.rating ? 'star-filled' : 'star-empty'} fill={star <= review.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    <p className="text-white/70 text-sm mb-4 italic">"{review.text}"</p>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-primary-600/20 border border-primary-600/30 flex items-center justify-center text-xs text-primary-300 font-semibold flex-shrink-0">
                          {review.name?.slice(0, 1)?.toUpperCase() || 'U'}
                        </div>
                        <span className="text-white text-sm font-medium line-clamp-1">
                          {review.name}
                          {myReview?.id === review.id ? ' (You)' : ''}
                        </span>
                      </div>
                      <span className="text-white/30 text-xs">{new Date(review.date).toLocaleDateString('en-IN')}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="card-glass p-8 rounded-2xl text-center text-white/40 text-sm">
                No reviews yet. Be the first to rate this product.
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-6">Related Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
