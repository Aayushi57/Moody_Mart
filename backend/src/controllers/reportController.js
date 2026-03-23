import Order from '../models/Order.js'
import User from '../models/User.js'
import Product from '../models/Product.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import ExcelJS from 'exceljs'
import { Parser } from 'json2csv'
import PDFDocument from 'pdfkit'
import logger from '../utils/logger.js'

export const exportSalesReport = asyncHandler(async (req, res) => {
  const { format, startDate, endDate } = req.query
  
  const query = {
    createdAt: {
      $gte: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      $lte: endDate ? new Date(endDate) : new Date()
    },
    status: { $ne: 'cancelled' }
  }

  const orders = await Order.find(query).sort({ createdAt: -1 })

  const reportData = orders.map(order => ({
    OrderNumber: order.orderNumber,
    Date: order.createdAt.toLocaleDateString(),
    Customer: order.addressSnapshot?.fullName || 'Guest',
    Email: order.addressSnapshot?.email || '',
    Status: order.status,
    Items: order.items.length,
    Total: order.totalAmount,
    Payment: order.paymentMethod
  }))

  if (format === 'csv') {
    const json2csvParser = new Parser()
    const csv = json2csvParser.parse(reportData)
    res.header('Content-Type', 'text/csv')
    res.attachment(`sales-report-${Date.now()}.csv`)
    return res.send(csv)
  }

  if (format === 'excel') {
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet('Sales Report')

    worksheet.columns = [
      { header: 'Order #', key: 'OrderNumber', width: 20 },
      { header: 'Date', key: 'Date', width: 15 },
      { header: 'Customer', key: 'Customer', width: 25 },
      { header: 'Email', key: 'Email', width: 30 },
      { header: 'Status', key: 'Status', width: 15 },
      { header: 'Items', key: 'Items', width: 10 },
      { header: 'Total', key: 'Total', width: 15 },
      { header: 'Payment', key: 'Payment', width: 15 },
    ]

    worksheet.addRows(reportData)
    
    // Styling header
    worksheet.getRow(1).font = { bold: true }
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } }

    res.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.attachment(`sales-report-${Date.now()}.xlsx`)
    await workbook.xlsx.write(res)
    return res.end()
  }

  if (format === 'pdf') {
    const doc = new PDFDocument({ 
      size: 'A4', 
      margin: 40,
      info: { Title: 'Sales Report', Author: 'Moody Mart' }
    })
    
    res.header('Content-Type', 'application/pdf')
    res.attachment(`sales-report-${Date.now()}.pdf`)
    doc.pipe(res)

    // Header
    doc.rect(0, 0, doc.page.width, 100).fill('#4F46E5')
    doc.font('Helvetica-Bold').fontSize(24).fillColor('#FFFFFF').text('Sales Report', 40, 35)
    doc.font('Helvetica').fontSize(10).fillColor('#EDE9FE').text(`Period: ${startDate || 'Last 30 days'} to ${endDate || 'Today'}`, 40, 65)

    const tableTop = 130
    const colWidths = [140, 80, 100, 70, 50, 75]
    const headers = ['Order Number', 'Date', 'Customer', 'Status', 'Qty', 'Total']

    // Table Header Background
    doc.rect(40, tableTop - 5, 515, 25).fill('#F3F4F6')

    let x = 45
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#4B5563')
    headers.forEach((h, i) => {
      doc.text(h.toUpperCase(), x, tableTop, { width: colWidths[i], align: i > 3 ? 'right' : 'left' })
      x += colWidths[i]
    })

    doc.moveTo(40, tableTop + 18).lineTo(555, tableTop + 18).lineWidth(0.5).strokeColor('#E5E7EB').stroke()

    let y = tableTop + 25
    doc.font('Helvetica').fontSize(9).fillColor('#1F2937')
    
    orders.forEach((order, index) => {
      if (y > 750) {
        doc.addPage()
        y = 40
      }

      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(40, y - 5, 515, 20).fill('#F9FAFB').fillColor('#1F2937')
      }

      x = 45
      doc.text(order.orderNumber, x, y, { width: colWidths[0] })
      doc.text(order.createdAt.toLocaleDateString(), x + colWidths[0], y, { width: colWidths[1] })
      doc.text(order.addressSnapshot?.fullName?.substring(0, 20) || 'Guest', x + colWidths[0] + colWidths[1], y, { width: colWidths[2] })
      doc.text(order.status, x + colWidths[0] + colWidths[1] + colWidths[2], y, { width: colWidths[3] })
      doc.text(order.items.length.toString(), x + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3], y, { width: colWidths[4], align: 'right' })
      doc.text(`Rs ${order.totalAmount.toLocaleString()}`, x + colWidths[0] + colWidths[1] + colWidths[2] + colWidths[3] + colWidths[4], y, { width: colWidths[5], align: 'right' })
      
      y += 20
    })

    // Footer
    const totalRev = orders.reduce((sum, o) => sum + o.totalAmount, 0)
    doc.moveTo(40, y + 10).lineTo(555, y + 10).lineWidth(1).strokeColor('#4F46E5').stroke()
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#111827').text(`Total Orders: ${orders.length}`, 40, y + 20)
    doc.text(`Total Revenue: Rs ${totalRev.toLocaleString()}`, 350, y + 20, { align: 'right', width: 200 })

    doc.end()
    return
  }

  res.status(400).json({ message: 'Invalid format requested. Use csv, excel, or pdf.' })
})

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalRevenue, totalOrders, totalUsers, totalProducts] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' } } }
    ]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments()
  ])

  // Get daily sales for the last 30 days for the chart
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const dailySales = await Order.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo }, status: { $ne: 'cancelled' } } },
    { $group: { 
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, // Grouping by month for simplicity in chart as per frontend
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 }
      } 
    },
    { $sort: { _id: 1 } }
  ])

  // Format revenue data for the chart (months)
  const revenueData = dailySales.map(item => ({
    month: item._id,
    revenue: item.revenue,
    orders: item.orders
  }))

  // Get category distribution
  const categories = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.categoryName", count: { $sum: 1 } } }
  ])

  const totalItems = categories.reduce((sum, c) => sum + c.count, 0)
  const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EC4899', '#6366F1', '#8B5CF6']
  
  const categoryData = categories.map((cat, i) => ({
    name: cat._id || 'General',
    value: totalItems > 0 ? Math.round((cat.count / totalItems) * 100) : 0,
    color: colors[i % colors.length]
  })).sort((a, b) => b.value - a.value).slice(0, 6)

  res.json({
    stats: {
      totalProducts,
      totalUsers,
      totalOrders,
      revenue: totalRevenue[0]?.revenue || 0
    },
    revenueData,
    categoryData
  })
})
