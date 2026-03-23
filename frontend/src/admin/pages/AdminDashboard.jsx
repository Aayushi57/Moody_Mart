import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import {
  FiPackage,
  FiUsers,
  FiShoppingBag,
  FiDollarSign,
  FiClock,
  FiDownload,
  FiChevronDown,
  FiFileText,
} from 'react-icons/fi'
import StatsCard from '../components/StatsCard'
import { useAdmin } from '../../context/AdminContext'
import { exportSalesReport } from '../../services/adminService'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-dark-700 border border-white/10 rounded-xl p-3 text-sm">
      <p className="text-white/50 mb-1">{label}</p>
      {payload.map((entry, index) => (
        <p key={index} style={{ color: entry.color }} className="font-semibold">
          {entry.name}: {entry.name === 'revenue' ? `Rs ${entry.value.toLocaleString()}` : entry.value}
        </p>
      ))}
    </div>
  )
}

export default function AdminDashboard() {
  const { stats, orders, revenueData, categoryData } = useAdmin()
  const [showExportOptions, setShowExportOptions] = useState(false)

  const statsCards = [
    { title: 'Total Products', value: stats.totalProducts, icon: FiPackage, color: '#4F46E5' },
    { title: 'Total Users', value: stats.totalUsers, icon: FiUsers, color: '#10B981' },
    { title: 'Total Orders', value: stats.totalOrders, icon: FiShoppingBag, color: '#F59E0B' },
    { title: 'Total Revenue', value: `Rs ${(stats.revenue / 1000).toFixed(1)}K`, icon: FiDollarSign, color: '#EC4899' },
  ]

  const recentOrders = orders.slice(0, 5)

  const statusColor = {
    Pending: 'text-slate-300 bg-slate-500/10',
    Confirmed: 'text-cyan-400 bg-cyan-500/10',
    Delivered: 'text-green-400 bg-green-500/10',
    Shipped: 'text-blue-400 bg-blue-500/10',
    Processing: 'text-yellow-400 bg-yellow-500/10',
    Cancelled: 'text-red-400 bg-red-500/10',
  }

  const handleExport = (format) => {
    exportSalesReport({ format })
    setShowExportOptions(false)
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-1">Dashboard</h1>
          <p className="text-white/40 text-sm">Welcome back, Admin. These metrics are now loaded from the live database.</p>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowExportOptions(!showExportOptions)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl transition-all font-semibold shadow-lg shadow-primary-600/20"
          >
            <FiDownload size={18} />
            <span>Export Report</span>
            <FiChevronDown className={`transition-transform duration-200 ${showExportOptions ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showExportOptions && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowExportOptions(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute right-0 mt-2 w-48 bg-dark-700 border border-white/10 rounded-2xl shadow-2xl z-20 overflow-hidden backdrop-blur-xl"
                >
                  <div className="p-1.5">
                    <button
                      onClick={() => handleExport('pdf')}
                      className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm font-medium"
                    >
                      <FiFileText className="text-red-400" /> Download PDF
                    </button>
                    <button
                      onClick={() => handleExport('excel')}
                      className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm font-medium"
                    >
                      <FiFileText className="text-green-400" /> Export Excel
                    </button>
                    <button
                      onClick={() => handleExport('csv')}
                      className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm font-medium"
                    >
                      <FiFileText className="text-blue-400" /> Export CSV
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {statsCards.map((card, index) => <StatsCard key={card.title} {...card} index={index} />)}
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 bg-dark-700 border border-white/8 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white font-semibold">Revenue Overview</h3>
              <p className="text-white/30 text-xs">Last 6 months performance</p>
            </div>
            <span className="text-primary-300 text-xs font-semibold bg-primary-500/10 px-2 py-1 rounded-full">
              Live data
            </span>
          </div>

          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: '#ffffff30', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#ffffff30', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={45}
                tickFormatter={(value) => `Rs ${Math.round(value / 1000)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={2} fill="url(#revenueGrad)" name="revenue" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-dark-700 border border-white/8 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-1">Sales by Category</h3>
          <p className="text-white/30 text-xs mb-4">Distribution from stored orders</p>
          <ResponsiveContainer width="100%" height={170}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                {categoryData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{ background: '#1c1c35', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                itemStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {categoryData.map((category) => (
              <div key={category.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: category.color }} />
                <span className="text-white/40 text-xs truncate">{category.name}</span>
                <span className="text-white/60 text-xs ml-auto">{category.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-dark-700 border border-white/8 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-1">Monthly Orders</h3>
          <p className="text-white/30 text-xs mb-4">Order count last 6 months</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="month" tick={{ fill: '#ffffff30', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#ffffff30', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="orders" fill="#6366F1" radius={[6, 6, 0, 0]} name="orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-dark-700 border border-white/8 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Orders</h3>
            <span className="text-white/30 text-xs flex items-center gap-1">
              <FiClock size={11} /> Live
            </span>
          </div>

          <div className="space-y-2">
            {recentOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06 }}
                className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0"
              >
                <div>
                  <p className="text-white text-sm font-medium">{order.customer}</p>
                  <p className="text-white/30 text-xs">{order.id} | {order.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm font-semibold">Rs {order.amount.toLocaleString()}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor[order.status]}`}>
                    {order.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
