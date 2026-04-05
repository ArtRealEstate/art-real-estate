const express = require("express")
const router = express.Router()
const nodemailer = require("nodemailer")
const axios = require("axios")

router.post("/", async (req, res) => {
  try {
    const { name, email, phone, message } = req.body

    if (!name || !email || !phone || !message) {
      return res.status(400).json({ success: false })
    }

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })

    // ================= EMAIL =================
    await transporter.sendMail({
      from: `"ART Infra" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: "New Contact Inquiry",
      html: `
        <h2>New Contact Message</h2>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Message:</b> ${message}</p>
      `,
    })
    res.json({ success: true })

  } catch (err) {
    console.log("ERROR:", err)
    res.status(500).json({ success: false })
  }
})

module.exports = router