export function calculateCartTotals(cart, coupon = null) {
  const subtotal = cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  let discountAmount = 0

  if (coupon?.isActive) {
    if (!coupon.minOrderAmount || subtotal >= coupon.minOrderAmount) {
      if (coupon.discountType === 'percentage') {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100)
        if (coupon.maxDiscountAmount) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount)
        }
      } else {
        discountAmount = coupon.discountValue
      }
    }
  }

  const deliveryFee = subtotal > 499 ? 0 : subtotal === 0 ? 0 : 49
  const totalAmount = Math.max(subtotal - discountAmount + deliveryFee, 0)

  return {
    subtotal,
    discountAmount,
    deliveryFee,
    totalAmount,
  }
}
