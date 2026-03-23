import { createContext, useContext, useEffect, useState } from 'react'
import {
  createAdminCategory,
  createAdminProduct,
  deleteAdminCategory,
  deleteAdminProduct,
  getAdminOrders,
  getAdminProducts,
  getAdminSettings,
  getAdminUsers,
  getDashboard,
  updateAdminCategory,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateAdminSettings,
  updateAdminUserStatus,
} from '../services/adminService'
import { getCategories } from '../services/storeService'
import { useAuth } from './AuthContext'

const AdminContext = createContext()

export function AdminProvider({ children }) {
  const { isAdmin } = useAuth()
  const [loading, setLoading] = useState(false)
  const [adminProducts, setAdminProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    revenue: 0,
  })
  const [revenueData, setRevenueData] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [settings, setSettings] = useState(null)
  const [categories, setCategories] = useState([])

  const refreshCategories = async () => {
    const nextCategories = await getCategories()
    setCategories(nextCategories)
    return nextCategories
  }

  const refreshAdminData = async () => {
    if (!isAdmin) return

    setLoading(true)
    try {
      const [dashboard, products, nextOrders, nextUsers, nextSettings, nextCategories] = await Promise.all([
        getDashboard(),
        getAdminProducts(),
        getAdminOrders(),
        getAdminUsers(),
        getAdminSettings(),
        refreshCategories(),
      ])

      setStats(dashboard.stats)
      setRevenueData(dashboard.revenueData)
      setCategoryData(dashboard.categoryData)
      setOrders(nextOrders)
      setUsers(nextUsers)
      setAdminProducts(products)
      setSettings(nextSettings)
      setCategories(nextCategories)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshAdminData().catch(() => {
      setLoading(false)
    })
  }, [isAdmin])

  const addProduct = async (payload) => {
    const product = await createAdminProduct(payload)
    setAdminProducts((prev) => [product, ...prev])
    await refreshCategories()
    return product
  }

  const editProduct = async (id, payload) => {
    const product = await updateAdminProduct(id, payload)
    setAdminProducts((prev) => prev.map((item) => (item.id === id ? product : item)))
    await refreshCategories()
    return product
  }

  const removeProduct = async (id) => {
    await deleteAdminProduct(id)
    setAdminProducts((prev) => prev.filter((item) => item.id !== id))
  }

  const addCategory = async (payload) => {
    const category = await createAdminCategory(payload)
    await refreshCategories()
    return category
  }

  const editCategory = async (id, payload) => {
    const category = await updateAdminCategory(id, payload)
    await refreshCategories()
    return category
  }

  const removeCategory = async (id) => {
    await deleteAdminCategory(id)
    await refreshCategories()
  }

  const saveSettings = async (payload) => {
    const nextSettings = await updateAdminSettings(payload)
    setSettings(nextSettings)
    return nextSettings
  }

  const changeUserStatus = async (userId, status) => {
    const user = await updateAdminUserStatus(userId, status)
    setUsers((prev) => prev.map((entry) => (entry.id === user.id ? { ...entry, ...user } : entry)))
    return user
  }

  const changeOrderStatus = async (orderNumber, status) => {
    const order = await updateAdminOrderStatus(orderNumber, status)
    setOrders((prev) =>
      prev.map((entry) =>
        entry.id === orderNumber
          ? {
              ...entry,
              status: order.status.charAt(0).toUpperCase() + order.status.slice(1),
            }
          : entry,
      ),
    )
    return order
  }

  return (
    <AdminContext.Provider
      value={{
        loading,
        categories,
        adminProducts,
        orders,
        users,
        stats,
        revenueData,
        categoryData,
        settings,
        refreshCategories,
        refreshAdminData,
        addProduct,
        updateProduct: editProduct,
        deleteProduct: removeProduct,
        addCategory,
        updateCategory: editCategory,
        deleteCategory: removeCategory,
        saveSettings,
        updateUserStatus: changeUserStatus,
        updateOrderStatus: changeOrderStatus,
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export const useAdmin = () => {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be within AdminProvider')
  return ctx
}
