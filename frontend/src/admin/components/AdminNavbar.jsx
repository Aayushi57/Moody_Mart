import { FiBell, FiSearch, FiSun, FiMoon } from 'react-icons/fi'
import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

export default function AdminNavbar({ collapsed }) {
  const { dark, toggleTheme } = useTheme()

  return (
    <header
      className="fixed top-0 right-0 z-30 h-16 bg-dark-800/90 backdrop-blur-xl border-b border-white/5 flex items-center px-6 gap-4 transition-all duration-300"
      style={{ left: collapsed ? 68 : 240 }}
    >
      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
        <input
          type="text"
          placeholder="Search dashboard..."
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white/70 placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Theme toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all"
        >
          {dark ? <FiSun size={16} /> : <FiMoon size={16} />}
        </motion.button>

        {/* Notifications */}
        <button className="relative w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all">
          <FiBell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Admin avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
            AD
          </div>
          <div className="hidden sm:block">
            <p className="text-white text-sm font-medium leading-none">Admin</p>
            <p className="text-white/30 text-xs">admin@moodymart.com</p>
          </div>
        </div>
      </div>
    </header>
  )
}
