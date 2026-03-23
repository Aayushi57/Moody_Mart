import { motion } from 'framer-motion'
import { FiDownload } from 'react-icons/fi'
import DataTable from '../components/DataTable'
import { useAdmin } from '../../context/AdminContext'
import { useToast } from '../../context/ToastContext'
import { useStore } from '../../context/StoreContext'
import { buildApiUrl } from '../../lib/apiUrl'

const statusColors = {
  Pending: 'text-slate-300 bg-slate-500/10 border-slate-500/20',
  Confirmed: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  Delivered: 'text-green-400 bg-green-500/10 border-green-500/20',
  Shipped: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  Processing: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  Cancelled: 'text-red-400 bg-red-500/10 border-red-500/20',
}

export default function AdminOrders() {
  const { orders, updateOrderStatus } = useAdmin()
  const { toast } = useToast()
  const { formatCurrency } = useStore()

  const totalRevenue = orders.filter((order) => order.status !== 'Cancelled').reduce((sum, order) => sum + order.amount, 0)
  const delivered = orders.filter((order) => order.status === 'Delivered').length
  const processing = orders.filter((order) => order.status === 'Processing').length

  const columns = [
    {
      key: 'id',
      label: 'Order ID',
      render: (value) => <span className="text-primary-400 font-mono font-semibold text-sm">{value}</span>,
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (name, row) => (
        <div>
          <p className="text-white text-sm font-medium">{name}</p>
          <p className="text-white/30 text-xs">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items',
      render: (value) => <span className="text-white/60 text-sm">{value} item{value > 1 ? 's' : ''}</span>,
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (value) => <span className="text-white font-semibold">{formatCurrency(value)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusColors[value] || ''}`}>{value}</span>
          <select
            value={value}
            onChange={async (event) => {
              const nextValue = event.target.value
              try {
                await updateOrderStatus(row.id, nextValue.toLowerCase())
                toast(`Order ${row.id} updated to ${nextValue}.`, 'success')
              } catch (error) {
                toast(error?.response?.data?.message || 'Unable to update order status.', 'error')
              }
            }}
            className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
          >
            {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((option) => (
              <option key={option} value={option} className="bg-dark-700">
                {option}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (value) => <span className="text-white/40 text-sm">{value}</span>,
    },
    {
      key: 'invoice',
      label: 'Invoice',
      render: (_value, row) => (
        <button
          onClick={() => window.open(buildApiUrl(`/admin/orders/${row.id}/invoice`), '_blank', 'noopener,noreferrer')}
          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-all"
        >
          <FiDownload size={12} /> Download
        </button>
      ),
    },
  ]

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-1">Orders</h1>
        <p className="text-white/40 text-sm">{orders.length} total orders</p>
      </motion.div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: formatCurrency(totalRevenue), color: 'text-primary-400' },
          { label: 'Delivered', value: delivered, color: 'text-green-400' },
          { label: 'Processing', value: processing, color: 'text-yellow-400' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07 }}
            className="bg-dark-700 border border-white/8 rounded-2xl p-4 text-center"
          >
            <p className={`text-2xl font-bold mb-1 ${stat.color}`}>{stat.value}</p>
            <p className="text-white/40 text-xs">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <DataTable title="All Orders" columns={columns} data={orders} />
    </div>
  )
}
