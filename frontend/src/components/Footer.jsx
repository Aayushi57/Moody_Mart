import { Link } from 'react-router-dom'
import { FiZap, FiInstagram, FiTwitter, FiGithub, FiMail } from 'react-icons/fi'
import { useStore } from '../context/StoreContext'

export default function Footer() {
  const { settings } = useStore()

  return (
    <footer className="bg-dark-800 border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt={settings.storeName} className="w-9 h-9 rounded-lg object-cover border border-white/10" />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                  <FiZap className="text-white text-sm" />
                </div>
              )}
              <span className="font-display font-bold text-xl text-white">{settings.storeName}</span>
            </Link>

            <p className="text-white/40 text-sm leading-relaxed mb-6">{settings.tagline}</p>

            <div className="space-y-2 mb-6 text-sm text-white/50">
              <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-2 hover:text-white transition-colors">
                <FiMail size={14} className="text-primary-400" />
                {settings.supportEmail}
              </a>
              <a href={`tel:${settings.supportPhone}`} className="hover:text-white transition-colors">
                {settings.supportPhone}
              </a>
            </div>

            <div className="flex gap-3">
              {[FiInstagram, FiTwitter, FiGithub, FiMail].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-primary-600 hover:border-primary-600 transition-all duration-200"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {[
            {
              title: 'Shop',
              links: [
                { label: 'All Products', to: '/products' },
                { label: 'AI Mood Shop', to: '/mood-ai' },
                { label: 'New Arrivals', to: '/products' },
                { label: 'Best Sellers', to: '/products' },
              ],
            },
            {
              title: 'Account',
              links: [
                { label: 'Profile', to: '/profile' },
                { label: 'My Cart', to: '/cart' },
                { label: 'Login', to: '/login' },
                { label: 'Sign Up', to: '/signup' },
              ],
            },
            {
              title: 'Company',
              links: [
                { label: 'About Us', to: '#' },
                { label: 'Contact', to: '#' },
                { label: 'Privacy Policy', to: '#' },
                { label: 'Terms of Service', to: '#' },
              ],
            },
          ].map((column) => (
            <div key={column.title}>
              <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">{column.title}</h4>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-white/40 hover:text-white text-sm transition-colors duration-200">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="card-glass p-6 rounded-2xl mb-10">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1">
              <h4 className="font-display font-semibold text-white mb-1">Get mood-based deals in your inbox</h4>
              <p className="text-white/40 text-sm">Join 50,000+ happy shoppers</p>
            </div>
            <div className="flex w-full sm:w-auto gap-2">
              <input
                type="email"
                placeholder="your@email.com"
                className="input-field text-sm flex-1 sm:w-60"
              />
              <button className="btn-primary text-sm whitespace-nowrap">Subscribe</button>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
          </p>
          <p className="text-white/30 text-sm">Configured from your live admin settings.</p>
        </div>
      </div>
    </footer>
  )
}
