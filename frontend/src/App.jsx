import { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { ThemeProvider } from './context/ThemeContext'
import { AdminProvider } from './context/AdminContext'
import { AuthProvider } from './context/AuthContext'
import { StoreProvider } from './context/StoreContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Loader from './components/Loader'
import ProtectedRoute from './components/guards/ProtectedRoute'
import { useAuth } from './context/AuthContext'

const Home = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'))
const MoodAI = lazy(() => import('./pages/MoodAI'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const VerifyOTP = lazy(() => import('./pages/VerifyOTP'))
const Profile = lazy(() => import('./pages/Profile'))
const AccountBlocked = lazy(() => import('./pages/AccountBlocked'))
const AdminLayout = lazy(() => import('./admin/components/AdminLayout'))
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'))
const AdminProducts = lazy(() => import('./admin/pages/AdminProducts'))
const AdminOrders = lazy(() => import('./admin/pages/AdminOrders'))
const AdminUsers = lazy(() => import('./admin/pages/AdminUsers'))
const AdminSettings = lazy(() => import('./admin/pages/AdminSettings'))
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'))

function AppContent() {
  const location = useLocation()
  const { blockedAccount } = useAuth()
  const isAdmin = location.pathname.startsWith('/admin')
  const noLayout = ['/login', '/signup', '/verify-otp', '/admin/login'].includes(location.pathname)

  if (blockedAccount) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          <Suspense fallback={<Loader />}>
            <AccountBlocked />
          </Suspense>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdmin && !noLayout && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<Loader />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/mood-ai" element={<MoodAI />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              <Route
                path="/profile"
                element={(
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                )}
              />

              <Route path="/admin/login" element={<AdminLogin />} />

              <Route
                path="/admin"
                element={(
                  <ProtectedRoute adminOnly>
                    <AdminLayout />
                  </ProtectedRoute>
                )}
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      {!isAdmin && !noLayout && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <AdminProvider>
              <CartProvider>
                <Router>
                  <AppContent />
                </Router>
              </CartProvider>
            </AdminProvider>
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
