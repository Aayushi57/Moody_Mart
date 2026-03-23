import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function CategoryCard({ category, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      whileHover={{ y: -6 }}
    >
      <Link
        to={`/products?category=${category.name}`}
        className="flex flex-col items-center gap-3 p-5 card-glass rounded-2xl hover:border-primary-600/40 transition-all duration-300 group"
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300"
          style={{ backgroundColor: `${category.color}20`, border: `1px solid ${category.color}30` }}
        >
          {category.icon}
        </div>
        <span className="text-white/80 font-medium text-sm group-hover:text-white transition-colors">
          {category.name}
        </span>
      </Link>
    </motion.div>
  )
}
