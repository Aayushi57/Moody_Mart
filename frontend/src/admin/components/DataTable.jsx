import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const PAGE_SIZE = 8

export default function DataTable({ title, columns, data, actions }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const filtered = data.filter(row =>
    Object.values(row).some(v =>
      String(v).toLowerCase().includes(search.toLowerCase())
    )
  )

  const pages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="bg-dark-700 border border-white/8 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-5 border-b border-white/5">
        <h3 className="text-white font-semibold">{title}</h3>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={13} />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white/70 placeholder-white/20 focus:outline-none focus:border-primary-500"
            />
          </div>
          {actions}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {columns.map(col => (
                <th key={col.key} className="text-left px-5 py-3 text-xs font-semibold text-white/30 uppercase tracking-wider">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length > 0 ? paginated.map((row, i) => (
              <motion.tr
                key={row.id || i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="border-b border-white/3 hover:bg-white/2 transition-colors"
              >
                {columns.map(col => (
                  <td key={col.key} className="px-5 py-3.5 text-sm">
                    {col.render ? col.render(row[col.key], row) : (
                      <span className="text-white/70">{row[col.key]}</span>
                    )}
                  </td>
                ))}
              </motion.tr>
            )) : (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 text-white/30 text-sm">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
          <p className="text-white/30 text-xs">
            {filtered.length} records | Page {page} of {pages}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 flex items-center justify-center text-white/60 hover:text-white transition-all"
            >
              <FiChevronLeft size={13} />
            </button>
            {[...Array(Math.min(pages, 5))].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                  page === i + 1
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-white/50 hover:text-white'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 flex items-center justify-center text-white/60 hover:text-white transition-all"
            >
              <FiChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
