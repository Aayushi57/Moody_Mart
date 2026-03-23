import { motion } from 'framer-motion'
import DataTable from '../components/DataTable'
import { useAdmin } from '../../context/AdminContext'
import { useToast } from '../../context/ToastContext'

const statusStyles = {
  active: 'text-green-400 bg-green-500/10 border-green-500/20',
  inactive: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  blocked: 'text-red-400 bg-red-500/10 border-red-500/20',
}

export default function AdminUsers() {
  const { users, updateUserStatus } = useAdmin()
  const { toast } = useToast()

  const activeCount = users.filter((user) => user.status === 'active').length
  const totalOrders = users.reduce((sum, user) => sum + user.orders, 0)

  const columns = [
    {
      key: 'avatar',
      label: 'User',
      render: (avatar, row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600/30 to-purple-600/30 border border-primary-600/20 text-primary-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
            {avatar}
          </div>
          <div>
            <p className="text-white text-sm font-medium">{row.name}</p>
            <p className="text-white/30 text-xs">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'orders',
      label: 'Orders',
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min((value / 20) * 100, 100)}%` }} />
          </div>
          <span className="text-white/60 text-sm">{value}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusStyles[value] || statusStyles.inactive}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'joined',
      label: 'Joined',
      render: (value) => <span className="text-white/40 text-sm">{value}</span>,
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-2">
          {row.status !== 'blocked' && (
            <button
              onClick={async () => {
                try {
                  await updateUserStatus(row.id, 'blocked')
                  toast(`User ${row.name} blocked.`, 'success')
                } catch (error) {
                  toast(error?.response?.data?.message || 'Unable to block user.', 'error')
                }
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all"
            >
              Block
            </button>
          )}
          {row.status === 'blocked' ? (
            <button
              onClick={async () => {
                try {
                  await updateUserStatus(row.id, 'active')
                  toast(`User ${row.name} activated.`, 'success')
                } catch (error) {
                  toast(error?.response?.data?.message || 'Unable to activate user.', 'error')
                }
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-400 transition-all"
            >
              Activate
            </button>
          ) : (
            <button
              onClick={async () => {
                const nextStatus = row.status === 'active' ? 'inactive' : 'active'
                try {
                  await updateUserStatus(row.id, nextStatus)
                  toast(`User ${row.name} changed to ${nextStatus}.`, 'success')
                } catch (error) {
                  toast(error?.response?.data?.message || 'Unable to update user status.', 'error')
                }
              }}
              className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                row.status === 'active'
                  ? 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400'
                  : 'bg-green-500/10 hover:bg-green-500/20 text-green-400'
              }`}
            >
              {row.status === 'active' ? 'Set Inactive' : 'Set Active'}
            </button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-1">Users</h1>
        <p className="text-white/40 text-sm">{users.length} registered users</p>
      </motion.div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Users', value: users.length, color: 'text-primary-400' },
          { label: 'Active', value: activeCount, color: 'text-green-400' },
          { label: 'Total Orders Placed', value: totalOrders, color: 'text-yellow-400' },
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

      <DataTable title="All Users" columns={columns} data={users} />
    </div>
  )
}
