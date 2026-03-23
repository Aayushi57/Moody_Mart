export function serializeCategory(category) {
  if (!category) return null

  return {
    id: category._id.toString(),
    name: category.name,
    slug: category.slug,
    icon: category.icon,
    color: category.color,
  }
}

export function serializeMood(mood) {
  if (!mood) return null

  return {
    id: mood._id.toString(),
    name: mood.name,
    slug: mood.slug,
    label: mood.label,
    description: mood.description,
    emoji: mood.emoji,
    color: mood.color,
  }
}

export function serializeProduct(product) {
  if (!product) return null

  const categoryName = typeof product.category === 'object' ? product.category?.name : product.category

  return {
    id: product._id.toString(),
    title: product.title,
    slug: product.slug,
    price: product.price,
    originalPrice: product.originalPrice,
    category: categoryName,
    rating: product.ratingAvg,
    reviews: product.reviewsCount,
    image: product.imageUrl,
    description: product.description,
    shortDescription: product.shortDescription,
    tags: product.tags || [],
    badge: product.badge || null,
    badgeColor: product.badgeColor || null,
    stock: product.stockQuantity,
    featured: product.isFeatured,
    trending: product.isTrending,
  }
}

export function serializeReview(review) {
  return {
    id: review._id.toString(),
    name: review.userName,
    rating: review.rating,
    text: review.comment,
    date: review.createdAt,
    avatar: review.avatarUrl,
  }
}

export function serializeWishlistItem(item) {
  return serializeProduct(item.product)
}

export function serializeCart(cart) {
  const items = (cart.items || []).map((item) => ({
    id: item._id.toString(),
    productId: item.product?._id?.toString?.() || item.product?.toString?.(),
    title: item.product?.title,
    image: item.product?.imageUrl,
    category: item.product?.category?.name || item.product?.category,
    price: item.unitPrice,
    quantity: item.quantity,
    stock: item.product?.stockQuantity ?? 0,
  }))

  return {
    id: cart._id.toString(),
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: cart.subtotal,
    discount: cart.discountAmount,
    deliveryFee: cart.deliveryFee,
    total: cart.totalAmount,
    coupon: cart.couponCode || null,
  }
}

export function serializeAddress(address) {
  return {
    id: address._id?.toString?.() || address.id,
    fullName: address.fullName,
    email: address.email,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2,
    landmark: address.landmark,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    country: address.country,
    isDefault: Boolean(address.isDefault),
  }
}

export function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    status: user.status,
    avatarUrl: user.avatarUrl || '',
    preferences: user.preferences,
    addresses: (user.addresses || []).map(serializeAddress),
    savedCheckout: {
      lastPaymentMethod: user.savedCheckout?.lastPaymentMethod || 'cod',
      card: user.savedCheckout?.card
        ? {
            holderName: user.savedCheckout.card.holderName || '',
            last4: user.savedCheckout.card.last4 || '',
            expiry: user.savedCheckout.card.expiry || '',
            brand: user.savedCheckout.card.brand || '',
          }
        : null,
      upi: user.savedCheckout?.upi
        ? {
            id: user.savedCheckout.upi.id || '',
          }
        : null,
    },
    createdAt: user.createdAt,
  }
}

export function serializeOrder(order) {
  return {
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    paymentSummary: order.paymentSummary
      ? {
          cardHolderName: order.paymentSummary.cardHolderName || '',
          cardLast4: order.paymentSummary.cardLast4 || '',
          cardBrand: order.paymentSummary.cardBrand || '',
          cardExpiry: order.paymentSummary.cardExpiry || '',
          upiId: order.paymentSummary.upiId || '',
        }
      : null,
    subtotal: order.subtotal,
    discount: order.discountAmount,
    deliveryFee: order.deliveryFee,
    total: order.totalAmount,
    createdAt: order.createdAt,
    placedAt: order.placedAt,
    items: (order.items || []).map((item) => ({
      id: item._id.toString(),
      productId: item.product?.toString?.() || null,
      title: item.productTitle,
      image: item.productImageUrl,
      price: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
      category: item.categoryName,
    })),
    address: order.addressSnapshot,
    statusHistory: (order.statusHistory || []).map((entry) => ({
      status: entry.status,
      note: entry.note,
      createdAt: entry.createdAt,
    })),
  }
}
