import PDFDocument from 'pdfkit'

function sanitizePdfText(value = '') {
  return String(value)
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x0A\x0D\x20-\x7E\u00A0-\u00FF]/g, '')
}

function getNumberLocale(currency = 'INR') {
  const locales = { INR: 'en-IN', USD: 'en-US', EUR: 'en-IE', GBP: 'en-GB' }
  return locales[currency] || 'en-IN'
}

function formatCurrency(value, currency = 'INR') {
  const formattedNumber = new Intl.NumberFormat(getNumberLocale(currency), {
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
  return `Rs. ${formattedNumber}`
}

function ensurePageSpace(doc, requiredHeight) {
  const bottomLimit = doc.page.height - doc.page.margins.bottom
  if (doc.y + requiredHeight <= bottomLimit) return
  doc.addPage()
  doc.y = 50
}

function drawBadge(doc, label, x, y, color = '#6366F1') {
  doc.save()
  const textWidth = doc.widthOfString(label.toUpperCase()) + 16
  doc
    .roundedRect(x, y - 2, textWidth, 18, 4)
    .fill(color)
  
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor('#FFFFFF')
    .text(label.toUpperCase(), x + 8, y + 3)
  doc.restore()
}

export function sendInvoiceDownload(res, order, settings = {}) {
  const storeName = settings.storeName || 'Moody Mart'
  const tagline = settings.tagline || 'AI-Powered Mood Shopping'
  const supportEmail = settings.supportEmail || 'support@moodymart.com'
  const supportPhone = settings.supportPhone || '+91 91575 87671'
  const address = order.addressSnapshot || {}

  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="Invoice_${order.orderNumber}.pdf"`)

  const doc = new PDFDocument({
    size: 'A4',
    margin: 45,
    info: { Title: `Invoice ${order.orderNumber}`, Author: storeName }
  })

  doc.pipe(res)

  // -- HERO SECTION --
  // Indigo background block
  doc
    .rect(0, 0, doc.page.width, 160)
    .fill('#6366F1')

  // Top header text
  doc
    .font('Helvetica-Bold')
    .fontSize(32)
    .fillColor('#FFFFFF')
    .text(sanitizePdfText(storeName), 50, 50)

  doc
    .font('Helvetica')
    .fontSize(12)
    .fillColor('#E0E7FF')
    .text(sanitizePdfText(tagline), 50, 90)

  // Right aligned Invoice Label
  doc
    .font('Helvetica-Bold')
    .fontSize(36)
    .fillColor('#FFFFFF')
    .text('INVOICE', 350, 50, { align: 'right', width: 200, characterSpacing: 2 })

  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#E0E7FF')
    .text(`#${order.orderNumber}`, 350, 95, { align: 'right', width: 200 })

  doc.y = 190

  // -- MAIN GRID --
  const mainY = doc.y

  // LEFT COLUMN: Addresses
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748B').text('BILL TO', 50, mainY, { characterSpacing: 1 })
  doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(
    sanitizePdfText(
      [
        address.fullName,
        address.line1,
        [address.city, address.state, address.pincode].filter(Boolean).join(', '),
        address.email,
        address.phone,
      ].filter(Boolean).join('\n')
    ), 
    50, 
    mainY + 18, 
    { width: 240, lineHeight: 1.4 }
  )

  // RIGHT COLUMN: Meta info
  const metaX = 350
  const drawMeta = (label, value, y) => {
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748B').text(label.toUpperCase(), metaX, y, { characterSpacing: 1 })
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#1E293B').text(value, metaX, y + 14)
  }

  drawMeta('Date Issued', new Date(order.createdAt).toLocaleDateString('en-IN'), mainY)
  drawMeta('Payment', (order.paymentMethod || 'UPI').toUpperCase(), mainY + 45)
  
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#64748B').text('ORDER STATUS', metaX, mainY + 90, { characterSpacing: 1 })
  drawBadge(doc, order.status, metaX, mainY + 104, order.status === 'confirmed' ? '#10B981' : '#6366F1')

  doc.y = mainY + 160

  // -- ITEMS TABLE --
  doc
    .moveTo(50, doc.y)
    .lineTo(545, doc.y)
    .lineWidth(2)
    .strokeColor('#F1F5F9')
    .stroke()

  doc.y += 20
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#1E293B').text('Order Summary', 50, doc.y)
  
  doc.y += 20
  const tableTop = doc.y
  doc.rect(50, tableTop - 10, 495, 30).fill('#F8FAFC')
  
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#475569')
  doc.text('ITEM', 60, tableTop)
  doc.text('QTY', 290, tableTop, { width: 40, align: 'center' })
  doc.text('PRICE', 350, tableTop, { width: 80, align: 'right' })
  doc.text('TOTAL', 450, tableTop, { width: 85, align: 'right' })

  doc.y = tableTop + 25

  for (const item of order.items || []) {
    ensurePageSpace(doc, 50)
    const rowTop = doc.y

    doc.font('Helvetica-Bold').fontSize(10).fillColor('#1E293B').text(sanitizePdfText(item.productTitle), 60, rowTop, { width: 220 })
    doc.font('Helvetica').fontSize(8).fillColor('#64748B').text(sanitizePdfText(item.categoryName || 'General'), 60, rowTop + 13)
    
    doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(String(item.quantity || 0), 290, rowTop + 5, { width: 40, align: 'center' })
    doc.text(formatCurrency(item.unitPrice), 350, rowTop + 5, { width: 80, align: 'right' })
    doc.text(formatCurrency(item.lineTotal), 450, rowTop + 5, { width: 85, align: 'right' })

    doc.moveTo(50, rowTop + 35).lineTo(545, rowTop + 35).lineWidth(0.5).strokeColor('#F1F5F9').stroke()
    doc.y = rowTop + 45
  }

  // -- FINANCIALS --
  ensurePageSpace(doc, 140)
  doc.y += 30
  
  const finishY = doc.y
  const amountX = 430
  const labelX = 330

  const drawFinLine = (label, val, y, isBig = false) => {
    doc.font(isBig ? 'Helvetica-Bold' : 'Helvetica').fontSize(isBig ? 14 : 10).fillColor(isBig ? '#1E293B' : '#64748B').text(label, labelX, y, { width: 100 })
    doc.font('Helvetica-Bold').fontSize(isBig ? 16 : 10).fillColor(isBig ? '#6366F1' : '#1E293B').text(formatCurrency(val), amountX, y, { width: 115, align: 'right' })
  }

  drawFinLine('Subtotal', order.subtotal, finishY)
  drawFinLine('Discount', -order.discountAmount, finishY + 22)
  drawFinLine('Shipping Fee', order.deliveryFee, finishY + 44)

  doc.moveTo(labelX, finishY + 68).lineTo(545, finishY + 68).lineWidth(2).strokeColor('#F8FAFC').stroke()
  drawFinLine('AMOUNT DUE', order.totalAmount, finishY + 80, true)

  // -- FOOTER --
  doc
    .rect(0, doc.page.height - 120, doc.page.width, 120)
    .fill('#F8FAFC')

  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#1E293B')
    .text(sanitizePdfText(`Have questions? Contact us at ${supportEmail}`), 50, doc.page.height - 80)
  
  doc
    .fontSize(9)
    .fillColor('#64748B')
    .text('Moody Mart - Your Personalized Mood Shop. Online: moodymart.com', 50, doc.page.height - 60)

  doc.end()
}
