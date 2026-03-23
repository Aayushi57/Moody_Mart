import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiSave, FiZap, FiBell, FiShield } from 'react-icons/fi'
import { useToast } from '../../context/ToastContext'
import { useAdmin } from '../../context/AdminContext'
import { useStore } from '../../context/StoreContext'

const defaultGeneral = {
  storeName: 'Moody Mart',
  tagline: 'AI-Powered Mood Shopping',
  supportEmail: 'support@moodymart.com',
  supportPhone: '+91 98765 43210',
  currency: 'INR',
  language: 'English',
  logoUrl: '',
}

const defaultNotifications = {
  newOrders: true,
  orderShipped: true,
  lowStock: false,
  newUser: true,
  newsletter: false,
  weeklyReport: true,
}

const defaultSecurity = {
  twoFactor: false,
  loginAlerts: true,
  sessionTimeout: '30',
}

export default function AdminSettings() {
  const { toast } = useToast()
  const { settings, saveSettings } = useAdmin()
  const { refreshSettings } = useStore()

  const [general, setGeneral] = useState(defaultGeneral)
  const [notifications, setNotifications] = useState(defaultNotifications)
  const [security, setSecurity] = useState(defaultSecurity)

  useEffect(() => {
    if (!settings) return

    setGeneral({
      storeName: settings.storeName || defaultGeneral.storeName,
      tagline: settings.tagline || defaultGeneral.tagline,
      supportEmail: settings.supportEmail || defaultGeneral.supportEmail,
      supportPhone: settings.supportPhone || defaultGeneral.supportPhone,
      currency: settings.currency || defaultGeneral.currency,
      language: settings.language || defaultGeneral.language,
      logoUrl: settings.logoUrl || '',
    })

    setNotifications({
      ...defaultNotifications,
      ...(settings.notifications || {}),
    })

    setSecurity({
      ...defaultSecurity,
      ...(settings.security || {}),
    })
  }, [settings])

  const saveSection = async (section) => {
    try {
      if (section === 'General') {
        await saveSettings(general)
      }

      if (section === 'Notification') {
        await saveSettings({ notifications })
      }

      if (section === 'Security') {
        await saveSettings({ security })
      }

      await refreshSettings()

      toast(`${section} settings saved successfully.`, 'success')
    } catch (error) {
      toast(error?.response?.data?.message || `Unable to save ${section.toLowerCase()} settings.`, 'error')
    }
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold text-white mb-1">Settings</h1>
        <p className="text-white/40 text-sm">Manage your live store configuration</p>
      </motion.div>

      <div className="max-w-3xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-dark-700 border border-white/8 rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-3 p-5 border-b border-white/5">
            <div className="w-8 h-8 rounded-xl bg-primary-600/15 border border-primary-600/20 flex items-center justify-center">
              <FiZap size={14} className="text-primary-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold">General Settings</h3>
              <p className="text-white/30 text-xs">Store identity and support information</p>
            </div>
          </div>

          <div className="p-5 grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Store Name', key: 'storeName' },
              { label: 'Tagline', key: 'tagline' },
              { label: 'Support Email', key: 'supportEmail' },
              { label: 'Support Phone', key: 'supportPhone' },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">{field.label}</label>
                <input
                  value={general[field.key]}
                  onChange={(event) => setGeneral((current) => ({ ...current, [field.key]: event.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
                />
              </div>
            ))}

            <div>
              <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">Currency</label>
              <select
                value={general.currency}
                onChange={(event) => setGeneral((current) => ({ ...current, currency: event.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500 appearance-none"
              >
                {['INR', 'USD', 'EUR', 'GBP'].map((currency) => (
                  <option key={currency} value={currency} className="bg-dark-700">
                    {currency}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">Language</label>
              <select
                value={general.language}
                onChange={(event) => setGeneral((current) => ({ ...current, language: event.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500 appearance-none"
              >
                {['English', 'Hindi', 'Marathi', 'Tamil'].map((language) => (
                  <option key={language} value={language} className="bg-dark-700">
                    {language}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="px-5 pb-5">
            <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">Store Logo URL</label>
            <input
              value={general.logoUrl}
              onChange={(event) => setGeneral((current) => ({ ...current, logoUrl: event.target.value }))}
              placeholder="https://example.com/logo.png"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-primary-500 transition-all"
            />
          </div>

          <div className="px-5 pb-5">
            <button
              onClick={() => saveSection('General')}
              className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl"
            >
              <FiSave size={13} /> Save General Settings
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-dark-700 border border-white/8 rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-3 p-5 border-b border-white/5">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
              <FiBell size={14} className="text-yellow-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Notification Preferences</h3>
              <p className="text-white/30 text-xs">Stored in MongoDB for the admin dashboard</p>
            </div>
          </div>

          <div className="p-5 space-y-1">
            {[
              { key: 'newOrders', label: 'New order placed', desc: 'Get notified when a customer places an order' },
              { key: 'orderShipped', label: 'Order shipped', desc: 'Alert when an order status changes to shipped' },
              { key: 'lowStock', label: 'Low stock alert', desc: 'Notify when product stock falls below 10 units' },
              { key: 'newUser', label: 'New user signup', desc: 'Alert when a new customer registers' },
              { key: 'newsletter', label: 'Newsletter digest', desc: 'Weekly marketing performance summary' },
              { key: 'weeklyReport', label: 'Weekly sales report', desc: 'Automated weekly revenue report' },
            ].map((preference) => (
              <div
                key={preference.key}
                className="flex items-center justify-between py-3.5 border-b border-white/5 last:border-0"
              >
                <div className="flex-1 mr-4">
                  <p className="text-white/80 text-sm font-medium">{preference.label}</p>
                  <p className="text-white/30 text-xs mt-0.5">{preference.desc}</p>
                </div>
                <button
                  onClick={() => setNotifications((current) => ({ ...current, [preference.key]: !current[preference.key] }))}
                  className={`w-11 h-6 rounded-full flex-shrink-0 transition-all duration-200 relative ${
                    notifications[preference.key] ? 'bg-primary-600' : 'bg-white/10'
                  }`}
                >
                  <motion.div
                    animate={{ x: notifications[preference.key] ? 20 : 2 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="px-5 pb-5">
            <button
              onClick={() => saveSection('Notification')}
              className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl"
            >
              <FiSave size={13} /> Save Notification Settings
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-dark-700 border border-white/8 rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-3 p-5 border-b border-white/5">
            <div className="w-8 h-8 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center">
              <FiShield size={14} className="text-green-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Security</h3>
              <p className="text-white/30 text-xs">Session and alert preferences for admin access</p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {[
              { key: 'twoFactor', label: 'Two-Factor Authentication', desc: 'Require 2FA on every admin login' },
              { key: 'loginAlerts', label: 'Login Alerts', desc: 'Email alert on each new admin session' },
            ].map((preference) => (
              <div key={preference.key} className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium">{preference.label}</p>
                  <p className="text-white/30 text-xs">{preference.desc}</p>
                </div>
                <button
                  onClick={() => setSecurity((current) => ({ ...current, [preference.key]: !current[preference.key] }))}
                  className={`w-11 h-6 rounded-full flex-shrink-0 transition-all duration-200 relative ${
                    security[preference.key] ? 'bg-primary-600' : 'bg-white/10'
                  }`}
                >
                  <motion.div
                    animate={{ x: security[preference.key] ? 20 : 2 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                  />
                </button>
              </div>
            ))}

            <div>
              <label className="text-white/40 text-xs font-medium uppercase tracking-wider mb-1.5 block">
                Session Timeout (minutes)
              </label>
              <select
                value={security.sessionTimeout}
                onChange={(event) => setSecurity((current) => ({ ...current, sessionTimeout: event.target.value }))}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary-500 appearance-none"
              >
                {['15', '30', '60', '120'].map((value) => (
                  <option key={value} value={value} className="bg-dark-700">
                    {value} minutes
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="px-5 pb-5">
            <button
              onClick={() => saveSection('Security')}
              className="btn-primary flex items-center gap-2 text-sm py-2.5 px-5 rounded-xl"
            >
              <FiSave size={13} /> Save Security Settings
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5"
        >
          <h3 className="text-red-400 font-semibold mb-1">Danger Zone</h3>
          <p className="text-white/30 text-xs mb-4">Bulk destructive actions are intentionally disabled in this starter backend.</p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => toast('Clear-all actions should only be added with backups and audit logs.', 'warning')}
              className="px-4 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm transition-all"
            >
              Clear All Orders
            </button>
            <button
              onClick={() => toast('Database reset should be run manually after taking a backup.', 'warning')}
              className="px-4 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm transition-all"
            >
              Reset Store Data
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
