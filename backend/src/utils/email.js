import 'dotenv/config'
import nodemailer from 'nodemailer'
import logger from './logger.js'

const transporter = nodemailer.createTransport({
  service: process.env.MAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.MAIL_USER || process.env.SMTP_USER,
    pass: process.env.MAIL_PASS || process.env.SMTP_PASS,
  },
})

export const sendEmail = async (options) => {
  const mailOptions = {
    from: `"Moody Mart" <${process.env.MAIL_FROM || process.env.SMTP_FROM || 'noreply@moodymart.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    logger.info(`Email sent: ${info.messageId}`)
    return info
  } catch (error) {
    logger.error('Email sending failed', { error: error.message })
    // In production, you might not want to throw here to avoid failing the whole request
    // but for OTP it's critical.
    throw error
  }
}

export const sendOTP = async (email, otp) => {
  const html = `
    <div style="font-family: sans-serif; padding: 20px; color: #333;">
      <h2 style="color: #4F46E5;">Moody Mart Verification</h2>
      <p>Your one-time password (OTP) is:</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4F46E5; margin: 20px 0;">
        ${otp}
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `

  return sendEmail({
    email,
    subject: `${otp} is your Moody Mart verification code`,
    message: `Your OTP is ${otp}. It expires in 10 minutes.`,
    html,
  })
}

export const sendOrderConfirmationEmail = async (email, order) => {
  const itemsHtml = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.productTitle}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">Rs ${item.lineTotal.toLocaleString()}</td>
      </tr>
    `,
    )
    .join('')

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; color: #333; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #4F46E5; text-align: center;">Order Confirmed!</h2>
      <p>Hi ${order.addressSnapshot?.fullName || 'there'},</p>
      <p>Thank you for your order. We are processing it now! Your order number is <strong>#${order.orderNumber}</strong>.</p>
      
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <thead>
          <tr style="background-color: #F9FAFB;">
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #eee;">Item</th>
            <th style="padding: 10px; text-align: center; border-bottom: 2px solid #eee;">Qty</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #eee;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Total</td>
            <td style="padding: 10px; text-align: right; font-weight: bold; color: #4F46E5;">Rs ${order.totalAmount.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>

      <div style="margin-top: 30px; padding: 15px; background: #F3F4F6; border-radius: 8px;">
        <h4 style="margin-top: 0;">Delivery Address</h4>
        <p style="margin-bottom: 0; font-size: 14px; color: #4B5563; line-height: 1.5;">
          ${order.addressSnapshot?.line1}<br>
          ${order.addressSnapshot?.city}, ${order.addressSnapshot?.state} ${order.addressSnapshot?.pincode}
        </p>
      </div>

      <p style="margin-top: 30px; font-size: 14px; text-align: center; color: #9CA3AF;">
        If you have any questions, reply to this email or contact support@moodymart.com.
      </p>
    </div>
  `

  return sendEmail({
    email,
    subject: `Order #${order.orderNumber} Confirmed - Moody Mart`,
    message: `Thank you for your order #${order.orderNumber}! Your total is Rs ${order.totalAmount}.`,
    html,
  })
}
