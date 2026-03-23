export const categories = [
  { id: 1, name: "Electronics", icon: "💻", color: "#4F46E5" },
  { id: 2, name: "Fashion", icon: "👗", color: "#EC4899" },
  { id: 3, name: "Books", icon: "📚", color: "#F59E0B" },
  { id: 4, name: "Skincare", icon: "✨", color: "#10B981" },
  { id: 5, name: "Home & Living", icon: "🏡", color: "#8B5CF6" },
  { id: 6, name: "Accessories", icon: "💎", color: "#06B6D4" },
];

export const moodMap = {
  Happy: ["Fashion", "Accessories", "Electronics"],
  Sad: ["Skincare", "Books", "Home & Living"],
  Relax: ["Skincare", "Home & Living", "Books"],
  Party: ["Fashion", "Accessories", "Electronics"],
  Study: ["Electronics", "Books", "Accessories"],
};

export const products = [
  {
    id: 1,
    title: "Wireless Noise-Cancelling Headphones",
    price: 2999,
    originalPrice: 4999,
    category: "Electronics",
    rating: 4.7,
    reviews: 1243,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
    description:
      "Immersive sound experience with active noise cancellation. 30-hour battery life, premium cushions for all-day comfort.",
    tags: ["Study", "Party"],
    badge: "Best Seller",
    badgeColor: "#4F46E5",
  },
  {
    id: 2,
    title: "Floral Summer Dress",
    price: 1299,
    originalPrice: 2199,
    category: "Fashion",
    rating: 4.5,
    reviews: 876,
    image:
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=400&fit=crop",
    description:
      "Light and breezy floral dress perfect for sunny days. Made from 100% organic cotton.",
    tags: ["Happy", "Party"],
    badge: "Trending",
    badgeColor: "#EC4899",
  },
  {
    id: 3,
    title: "The Art of Mindfulness",
    price: 499,
    originalPrice: 799,
    category: "Books",
    rating: 4.9,
    reviews: 2134,
    image:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop",
    description:
      "A comprehensive guide to living mindfully. Transform your daily routine with these evidence-based practices.",
    tags: ["Relax", "Sad", "Study"],
    badge: "Top Rated",
    badgeColor: "#F59E0B",
  },
  {
    id: 4,
    title: "Vitamin C Glow Serum",
    price: 899,
    originalPrice: 1499,
    category: "Skincare",
    rating: 4.6,
    reviews: 3421,
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop",
    description:
      "Brightening serum with 15% vitamin C. Reduces dark spots and boosts radiance in just 2 weeks.",
    tags: ["Relax", "Sad"],
    badge: "New",
    badgeColor: "#10B981",
  },
  {
    id: 5,
    title: "Scented Soy Candle Set",
    price: 699,
    originalPrice: 999,
    category: "Home & Living",
    rating: 4.8,
    reviews: 987,
    image:
      "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=400&h=400&fit=crop",
    description:
      "Hand-poured soy candles in lavender, vanilla, and eucalyptus. 40-hour burn time each.",
    tags: ["Relax", "Sad"],
    badge: null,
  },
  {
    id: 6,
    title: "Slim Leather Wallet",
    price: 799,
    originalPrice: 1299,
    category: "Accessories",
    rating: 4.4,
    reviews: 654,
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=400&fit=crop",
    description:
      "Premium genuine leather wallet. Ultra-slim profile fits 8 cards and cash. RFID protected.",
    tags: ["Happy", "Party"],
    badge: null,
  },
  {
    id: 7,
    title: "Smart Watch Series X",
    price: 8999,
    originalPrice: 12999,
    category: "Electronics",
    rating: 4.8,
    reviews: 5432,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
    description:
      "Advanced health monitoring, GPS, and 7-day battery. Water resistant to 50m. Works with iOS & Android.",
    tags: ["Study", "Happy"],
    badge: "Hot",
    badgeColor: "#EF4444",
  },
  {
    id: 8,
    title: "Retro Denim Jacket",
    price: 2199,
    originalPrice: 3499,
    category: "Fashion",
    rating: 4.3,
    reviews: 432,
    image:
      "https://images.unsplash.com/photo-1601933973783-43cf8a7d4c5f?w=400&h=400&fit=crop",
    description:
      "Classic denim jacket with modern cut. Vintage wash finish. Perfect for layering.",
    tags: ["Happy", "Party"],
    badge: null,
  },
  {
    id: 9,
    title: "Atomic Habits – James Clear",
    price: 349,
    originalPrice: 599,
    category: "Books",
    rating: 4.9,
    reviews: 8765,
    image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop",
    description:
      "The #1 bestseller. Learn how tiny changes can make a remarkable difference in your life.",
    tags: ["Study", "Happy"],
    badge: "Best Seller",
    badgeColor: "#4F46E5",
  },
  {
    id: 10,
    title: "Hydrating Face Moisturizer",
    price: 649,
    originalPrice: 999,
    category: "Skincare",
    rating: 4.5,
    reviews: 2109,
    image:
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop",
    description:
      "Lightweight daily moisturizer with hyaluronic acid. Non-comedogenic, suitable for all skin types.",
    tags: ["Relax", "Sad"],
    badge: null,
  },
  {
    id: 11,
    title: "Aesthetic Desk Lamp",
    price: 1499,
    originalPrice: 2299,
    category: "Home & Living",
    rating: 4.6,
    reviews: 765,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop",
    description:
      "USB-C rechargeable LED lamp with 3 color temperatures. Touch dimmer, perfect for reading and study.",
    tags: ["Study", "Relax"],
    badge: "New",
    badgeColor: "#10B981",
  },
  {
    id: 12,
    title: "Crystal Pendant Necklace",
    price: 899,
    originalPrice: 1499,
    category: "Accessories",
    rating: 4.7,
    reviews: 543,
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
    description:
      "Elegant crystal pendant on a dainty gold chain. Comes in a gift box.",
    tags: ["Happy", "Party"],
    badge: "Trending",
    badgeColor: "#EC4899",
  },
  {
    id: 13,
    title: "Mechanical Keyboard RGB",
    price: 3499,
    originalPrice: 5999,
    category: "Electronics",
    rating: 4.8,
    reviews: 2341,
    image:
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop",
    description:
      "TKL layout with per-key RGB. Blue switches for tactile feedback. Aluminum frame.",
    tags: ["Study", "Party"],
    badge: null,
  },
  {
    id: 14,
    title: "Embroidered Tote Bag",
    price: 799,
    originalPrice: 1199,
    category: "Accessories",
    rating: 4.4,
    reviews: 876,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop",
    description:
      "Hand-embroidered canvas tote. Sturdy, spacious, eco-friendly alternative to plastic bags.",
    tags: ["Happy", "Relax"],
    badge: null,
  },
  {
    id: 15,
    title: "Herbal Green Tea Collection",
    price: 449,
    originalPrice: 699,
    category: "Home & Living",
    rating: 4.7,
    reviews: 1876,
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop",
    description:
      "Premium selection of 6 herbal green teas. Includes chamomile, jasmine, and matcha blends.",
    tags: ["Relax", "Sad", "Study"],
    badge: null,
  },
  {
    id: 16,
    title: "Deep Focus – Productivity Book",
    price: 399,
    originalPrice: 649,
    category: "Books",
    rating: 4.6,
    reviews: 3210,
    image:
      "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=400&fit=crop",
    description:
      "Master the skill of deep focus. Strategies for managing distraction in the digital age.",
    tags: ["Study"],
    badge: null,
  },
  {
    id: 17,
    title: "Party Sequin Mini Dress",
    price: 1799,
    originalPrice: 2999,
    category: "Fashion",
    rating: 4.5,
    reviews: 654,
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop",
    description:
      "Head-turning sequin mini dress. Available in gold, silver, and rose gold.",
    tags: ["Party", "Happy"],
    badge: "Party Pick",
    badgeColor: "#8B5CF6",
  },
  {
    id: 18,
    title: "Rose Quartz Roller",
    price: 599,
    originalPrice: 999,
    category: "Skincare",
    rating: 4.5,
    reviews: 1432,
    image:
      "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=400&fit=crop",
    description:
      "Genuine rose quartz facial roller. Reduces puffiness and promotes lymphatic drainage.",
    tags: ["Relax", "Sad"],
    badge: null,
  },
  {
    id: 19,
    title: "Wireless Earbuds Pro",
    price: 1999,
    originalPrice: 3499,
    category: "Electronics",
    rating: 4.6,
    reviews: 4321,
    image:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop",
    description:
      "True wireless earbuds with 8h battery + 32h charging case. IPX5 water resistant.",
    tags: ["Study", "Party", "Happy"],
    badge: "Popular",
    badgeColor: "#4F46E5",
  },
  {
    id: 20,
    title: "Boho Layered Bracelet Set",
    price: 549,
    originalPrice: 899,
    category: "Accessories",
    rating: 4.3,
    reviews: 987,
    image:
      "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400&h=400&fit=crop",
    description:
      "Set of 5 stackable bracelets. Mix of beaded, chain, and charm styles.",
    tags: ["Happy", "Party", "Relax"],
    badge: null,
  },
  {
    id: 21,
    title: "Cozy Knit Sweater",
    price: 1699,
    originalPrice: 2499,
    category: "Fashion",
    rating: 4.7,
    reviews: 1123,
    image:
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop",
    description:
      "Soft chunky knit sweater. Oversized fit, perfect for cozy evenings and casual outings.",
    tags: ["Sad", "Relax"],
    badge: null,
  },
  {
    id: 22,
    title: "Himalayan Salt Lamp",
    price: 899,
    originalPrice: 1499,
    category: "Home & Living",
    rating: 4.8,
    reviews: 2345,
    image:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400&h=400&fit=crop",
    description:
      "Natural Himalayan pink salt lamp. Creates a warm ambient glow. Includes dimmer switch.",
    tags: ["Relax", "Sad"],
    badge: "Cozy Pick",
    badgeColor: "#F59E0B",
  },
];

export const testimonials = [
  {
    id: 1,
    name: "Simmi",
    role: "Part time coder",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    text: "Moody Mart recommended the perfect dress for my party when I was in a happy mood. The AI really understands my style!",
    rating: 5,
  },
  {
    id: 2,
    name: "Rahul Verma",
    role: "Software Engineer",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    text: "The Study mood feature helped me find the perfect headphones and books for my exam prep. Highly recommend!",
    rating: 5,
  },
  {
    id: 3,
    name: "Ananya Patel",
    role: "Wellness Coach",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    text: "Selected the Relax mood when I was stressed and got amazing skincare and tea recommendations. Life-changing!",
    rating: 5,
  },
];

export const extraProducts = [
  {
    id: 23,
    title: "Yoga Mat Premium Non-Slip",
    price: 1299,
    originalPrice: 1999,
    category: "Fitness",
    rating: 4.6,
    reviews: 1876,
    stock: 55,
    image:
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=400&h=400&fit=crop",
    description:
      "6mm thick eco-friendly TPE yoga mat. Superior grip on both sides. Carry strap included.",
    tags: ["Relax", "Study"],
    badge: "Eco Pick",
    badgeColor: "#10B981",
  },
  {
    id: 24,
    title: "Resistance Bands Set",
    price: 699,
    originalPrice: 1199,
    category: "Fitness",
    rating: 4.5,
    reviews: 3421,
    stock: 82,
    image:
      "https://images.unsplash.com/photo-1544216717-3bbf52512659?w=400&h=400&fit=crop",
    description:
      "Set of 5 resistance bands from light to extra heavy. Perfect for home workouts.",
    tags: ["Happy", "Study"],
    badge: null,
  },
  {
    id: 25,
    title: "Portable Bluetooth Speaker",
    price: 1799,
    originalPrice: 2999,
    category: "Electronics",
    rating: 4.7,
    reviews: 2109,
    stock: 29,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop",
    description:
      "360° surround sound, 12-hour playtime. IPX7 waterproof. Perfect for parties.",
    tags: ["Party", "Happy"],
    badge: "Party Pick",
    badgeColor: "#EC4899",
  },
];

export const allProducts = [...products, ...extraProducts];
