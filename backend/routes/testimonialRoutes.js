const express = require("express")
const router = express.Router()
const Testimonial = require("../models/Testimonial")

console.log("✅ testimonialRoutes loaded")

// ADD
router.post("/", async (req, res) => {
  try {
    const { name, message } = req.body

    const testimonial = new Testimonial({ name, message })
    await testimonial.save()

    res.json({ success: true })
  } catch (err) {
    console.log(err)
    res.status(500).json({ success: false })
  }
})

// GET
router.get("/", async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort({ createdAt: -1 })
    res.json(testimonials)
  } catch (err) {
    res.status(500).json([])
  }
})

// 🔥 DELETE (FINAL FIX)
router.delete("/:id", async (req, res) => {
  try {

    console.log("DELETE HIT:", req.params.id) // 🔥 DEBUG

    const deleted = await Testimonial.findByIdAndDelete(req.params.id)

    if (!deleted) {
      return res.status(404).json({ message: "Not found" })
    }

    res.json({ message: "Deleted successfully" })

  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router