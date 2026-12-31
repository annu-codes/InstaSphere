import nodemailer from "nodemailer"
import dotenv from "dotenv"
dotenv.config()

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS,
  },
})

export const sendOtpMail = async (to, otp) => {
  await transporter.sendMail({
    from: `"InstaSphere" <${process.env.EMAIL}>`,
    to,
    subject: "Your InstaSphere password reset OTP",
    html: `<h2>Password Reset</h2><p>Your OTP is:</p><h1>${otp}</h1><p>Valid for 1 minutes.</p>`,
  })
}